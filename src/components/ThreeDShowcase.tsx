import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RefreshCw, Shirt, Anchor, Crown } from 'lucide-react';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

export default function ThreeDShowcase() {
  const [modelType, setModelType] = useState<'tuxedo' | 'saree' | 'crown'>('tuxedo');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const rotationRef = useRef({ x: 0.5, y: 0.5 });
  const [isRotating, setIsRotating] = useState(true);

  // Define 3D wireframe points for each model
  const models: Record<'tuxedo' | 'saree' | 'crown', { points: Point3D[]; connections: [number, number][] }> = {
    tuxedo: {
      // Tuxedo wireframe points
      points: [
        { x: -50, y: 90, z: 0 },   // L Shoulder - 0
        { x: 50, y: 90, z: 0 },    // R Shoulder - 1
        { x: -20, y: 40, z: 20 },  // L Collar lapel inner - 2
        { x: 20, y: 40, z: 20 },   // R Collar lapel inner - 3
        { x: 0, y: 10, z: 25 },    // Center button point - 4
        { x: -40, y: -90, z: 10 }, // L Hip base - 5
        { x: 40, y: -90, z: 10 },  // R Hip base - 6
        { x: -25, y: -90, z: -10 },// L Back hem - 7
        { x: 25, y: -90, z: -10 }, // R Back hem - 8
        { x: -60, y: 10, z: -10 }, // L Arm elbow - 9
        { x: 60, y: 10, z: -10 },  // R Arm elbow - 10
        { x: -55, y: -70, z: -5 }, // L Cuff - 11
        { x: 55, y: -70, z: -5 },  // R Cuff - 12
        { x: 0, y: 90, z: -10 },   // Neck Back center - 13
        { x: -15, y: 60, z: 15 },  // Pocket square point - 14
      ],
      connections: [
        [0, 1], [0, 9], [9, 11], [1, 10], [10, 12], // Arms
        [0, 13], [1, 13], // Neck back
        [0, 2], [1, 3], // Shoulders to lapel top
        [2, 4], [3, 4], // Lapels to button
        [4, 5], [4, 6], // Waist button to hip bases
        [5, 7], [6, 8], [7, 8], // Back hip structure
        [0, 7], [1, 8], // Back silhouette support
        [2, 14], [14, 4] // Pocket square accent path
      ]
    },
    saree: {
      // Saree drape wireframe points
      points: [
        { x: -40, y: 90, z: 10 },    // Neck point L - 0
        { x: 40, y: 90, z: -10 },    // Neck point R - 1
        { x: -55, y: 70, z: 35 },    // Shoulder pleat high - 2
        { x: -15, y: 50, z: 20 },    // Mid waist pleat front - 3
        { x: 45, y: 30, z: -15 },    // Hip wrapping curve - 4
        { x: -45, y: -10, z: -15 },  // Low wrapping back - 5
        { x: -50, y: -90, z: 30 },   // Front fall drape low L - 6
        { x: 0, y: -95, z: 45 },     // Front fall drape low C - 7
        { x: 50, y: -90, z: 30 },    // Front fall drape low R - 8
        { x: 60, y: 50, z: -40 },    // Pallu floating high edge - 9
        { x: 70, y: 0, z: -50 },     // Pallu floating mid edge - 10
        { x: -30, y: 15, z: 25 },    // Waist embroidery highlight - 11
        { x: 30, y: 15, z: 20 }      // Waist drape support - 12
      ],
      connections: [
        [0, 1], [0, 2], [1, 2], // Neck and shoulder pleats
        [2, 3], [3, 11], [11, 6], // Diagonal drape flow L
        [3, 12], [12, 4], [4, 5], [5, 6], // Rib wrapping loop
        [6, 7], [7, 8], [8, 4], // Traditional low pleats
        [2, 9], [9, 10], [10, 5], // Elegant flowing Pallu tails
        [11, 12], [12, 7] // Border lining
      ]
    },
    crown: {
      // Luxury Crown / Accessory wireframe points
      points: [
        { x: -60, y: -20, z: 0 },   // Base Outer L - 0
        { x: -40, y: -15, z: 40 },  // Base Front L - 1
        { x: 0, y: -10, z: 50 },    // Base Center peak front - 2
        { x: 40, y: -15, z: 40 },   // Base Front R - 3
        { x: 60, y: -20, z: 0 },    // Base Outer R - 4
        { x: -40, y: -25, z: -40 }, // Base Back L - 5
        { x: 40, y: -25, z: -40 },  // Base Back R - 6
        { x: -55, y: 20, z: 10 },   // Side Peak L - 7
        { x: -25, y: 45, z: 30 },   // Mid Peak L - 8
        { x: 0, y: 70, z: 40 },     // Tall Royal Center Peak - 9
        { x: 25, y: 45, z: 30 },    // Mid Peak R - 10
        { x: 55, y: 20, z: 10 },    // Side Peak R - 11
        { x: 0, y: -5, z: 10 },     // Central Diamond Accent - 12
      ],
      connections: [
        [0, 1], [1, 2], [2, 3], [3, 4], // Base Front band
        [4, 6], [6, 5], [5, 0], // Base Back band
        [0, 7], [1, 7], [1, 8], [2, 8], // L Arch connections
        [2, 9], [3, 10], [3, 11], [4, 11], // R Arch connections
        [7, 8], [8, 9], [9, 10], [10, 11], // Peaks link
        [12, 2], [12, 9], [12, 8], [12, 10] // Diamond support facets
      ]
    }
  };

  // Track cursor coordinates
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      // Normalize values
      mouseRef.current.targetX = x / (rect.width / 2);
      mouseRef.current.targetY = y / (rect.height / 2);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // 3D Canvas Projection loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let autoRotationAngle = 0;

    const render = () => {
      // Dynamically handle canvas scaling for Retina/HD displays
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
      }

      const width = rect.width;
      const height = rect.height;
      ctx.clearRect(0, 0, width, height);

      // Interpolate mouse coordinates for ultra-smooth movement
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      if (isRotating) {
        autoRotationAngle += 0.012;
      }

      // Final angles combining auto rotation and mouse tracking
      const angleY = autoRotationAngle + mouseRef.current.x * 0.5;
      const angleX = mouseRef.current.y * 0.3 + 0.1; // modest look down angle

      const activeModel = models[modelType];
      const projectedPoints: { x: number; y: number; z: number }[] = [];

      // Rotate and project each 3D point to 2D screen coordinate
      activeModel.points.forEach((pt) => {
        // Rotate in Y-axis
        let x1 = pt.x * Math.cos(angleY) - pt.z * Math.sin(angleY);
        let z1 = pt.x * Math.sin(angleY) + pt.z * Math.cos(angleY);

        // Rotate in X-axis
        let y2 = pt.y * Math.cos(angleX) - z1 * Math.sin(angleX);
        let z2 = pt.y * Math.sin(angleX) + z1 * Math.cos(angleX);

        // Perspective projection
        const focalLength = 350;
        const scale = focalLength / (focalLength + z2);
        
        // Translate to canvas center
        const screenX = width / 2 + x1 * scale * 1.3;
        const screenY = height / 2 - y2 * scale * 1.3; // Negative Y is up in standard math drapes

        projectedPoints.push({ x: screenX, y: screenY, z: z2 });
      });

      // Draw background ambient depth grid lines (luxury laser scan vibe)
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.03)';
      ctx.lineWidth = 1;
      for (let i = -100; i <= 100; i += 40) {
        ctx.beginPath();
        ctx.arc(width / 2, height / 2 + 80, Math.max(10, 180 + i), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw model wireframe connections
      ctx.lineWidth = 2.2;
      activeModel.connections.forEach(([p1Idx, p2Idx]) => {
        const p1 = projectedPoints[p1Idx];
        const p2 = projectedPoints[p2Idx];

        if (!p1 || !p2) return;

        // Gradient based on point depth (near is brighter gold, far is dark gold/faded)
        const avgZ = (p1.z + p2.z) / 2;
        const maxDepth = 150;
        const alpha = Math.max(0.18, 1 - (avgZ + 100) / maxDepth);

        // Luxury golden line color with varying alpha
        const gradient = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
        gradient.addColorStop(0, `rgba(212, 175, 55, ${alpha})`);
        gradient.addColorStop(0.5, `rgba(245, 228, 191, ${alpha + 0.15})`);
        gradient.addColorStop(1, `rgba(184, 145, 41, ${alpha * 0.7})`);

        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });

      // Draw luminous nodes on wireframe intersection points
      projectedPoints.forEach((p, idx) => {
        const isDiamond = modelType === 'crown' && idx === 12;
        const radius = isDiamond ? 6 : (p.z < 0 ? 4.5 : 3);
        const avgZ = p.z;
        const alpha = Math.max(0.3, 1 - (avgZ + 100) / 150);

        ctx.shadowBlur = isDiamond ? 15 : 6;
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';

        ctx.fillStyle = isDiamond ? '#ffffff' : `rgba(245, 228, 191, ${alpha})`;
        ctx.beginPath();
        if (isDiamond) {
          // Draw diamond shape
          ctx.moveTo(p.x, p.y - radius);
          ctx.lineTo(p.x + radius, p.y);
          ctx.lineTo(p.x, p.y + radius);
          ctx.lineTo(p.x - radius, p.y);
        } else {
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        }
        ctx.fill();

        ctx.shadowBlur = 0; // reset
      });

      // Floating dust particles (3D particle field)
      ctx.fillStyle = 'rgba(212, 175, 55, 0.25)';
      for (let i = 0; i < 20; i++) {
        const px = (Math.sin(autoRotationAngle * 0.5 + i) * width * 0.35) + width / 2;
        const py = (Math.cos(autoRotationAngle * 0.3 + i * 2) * height * 0.3) + height / 2;
        const size = Math.abs(Math.sin(autoRotationAngle * 1.2 + i)) * 2 + 1;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [modelType, isRotating]);

  return (
    <div id="three-d-panel" class="relative w-full h-[460px] md:h-[550px] flex flex-col justify-between items-center luxury-glass rounded-3xl p-6 overflow-hidden border-orange-500/10 gold-glow">
      {/* Absolute high-tech scanner effects */}
      <div class="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-gold-400 to-transparent opacity-20 animate-pulse" />
      <div class="absolute inset-y-0 left-0 w-0.5 bg-gradient-to-b from-transparent via-gold-500/10 to-transparent" />
      <div class="absolute inset-y-0 right-0 w-0.5 bg-gradient-to-b from-transparent via-gold-500/10 to-transparent" />

      {/* Hologram top indicators */}
      <div class="w-full flex justify-between items-start z-10">
        <div>
          <div class="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.25em] text-gold-400">
            <span class="inline-block w-2 h-2 rounded-full bg-gold-400 animate-ping" />
            Interactive 3D Engine v4.8
          </div>
          <h3 class="text-xl font-display font-bold tracking-wider mt-1 text-white">
            {modelType === 'tuxedo' && 'ROYAL TUXEDO'}
            {modelType === 'saree' && 'KOSA SILK DRAPE'}
            {modelType === 'crown' && 'EMPEROR TIARA'}
          </h3>
        </div>
        <button 
          id="btn-rotate-toggle"
          onClick={() => setIsRotating(!isRotating)}
          title="Toggle Auto Rotation"
          class={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border transition-all ${
            isRotating 
              ? 'bg-gold-500/10 border-gold-400/40 text-gold-300' 
              : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
          }`}
        >
          <RefreshCw className={`w-3 h-3 ${isRotating ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
          <span>{isRotating ? 'SWIVEL: ON' : 'SWIVEL: OFF'}</span>
        </button>
      </div>

      {/* Interactive Canvas Rendering Area */}
      <div class="relative w-full flex-grow flex items-center justify-center">
        <canvas 
          ref={canvasRef} 
          class="w-full h-full max-w-[440px] max-h-[440px] cursor-grab active:cursor-grabbing" 
          title="Drag mouse over canvas for manual 3D orbit rotation"
        />
        
        {/* Futuristic layout overlays */}
        <div class="absolute bottom-6 left-6 flex flex-col gap-1.5 font-mono text-[9px] text-zinc-500 border-l border-zinc-800 pl-3">
          <div>LAT: 22.0790° N (BILASPUR)</div>
          <div>LON: 82.1399° E</div>
          <div>MESH: QUAD-WIRE STRETCH</div>
          <div>LIGHT: CHAMOIS RADIUS</div>
        </div>

        <div class="absolute bottom-6 right-6 flex flex-col gap-1 text-[10px] font-mono text-zinc-400 items-end">
          <span class="text-gold-400 font-bold">100% CAD RENDER</span>
          <span class="text-zinc-500">SWIPE TO ROTATE</span>
        </div>
      </div>

      {/* Interactive Controls to change the model Type */}
      <div class="w-full grid grid-cols-3 gap-2.5 z-10">
        <button
          id="btn-model-tuxedo"
          onClick={() => setModelType('tuxedo')}
          class={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 rounded-xl border text-center transition-all duration-300 ${
            modelType === 'tuxedo'
              ? 'bg-gradient-to-b from-gold-500/20 to-gold-700/5 border-gold-400/50 text-gold-300 font-medium gold-glow'
              : 'bg-black/40 border-white/5 text-zinc-400 hover:text-zinc-200 hover:border-white/10'
          }`}
        >
          <Shirt className="w-4 h-4" />
          <span class="text-xs uppercase tracking-wider font-mono">Tuxedo 3D</span>
        </button>

        <button
          id="btn-model-saree"
          onClick={() => setModelType('saree')}
          class={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 rounded-xl border text-center transition-all duration-300 ${
            modelType === 'saree'
              ? 'bg-gradient-to-b from-gold-500/20 to-gold-700/5 border-gold-400/50 text-gold-300 font-medium gold-glow'
              : 'bg-black/40 border-white/5 text-zinc-400 hover:text-zinc-200 hover:border-white/10'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span class="text-xs uppercase tracking-wider font-mono">Saree 3D</span>
        </button>

        <button
          id="btn-model-crown"
          onClick={() => setModelType('crown')}
          class={`flex flex-col sm:flex-row items-center justify-center gap-2 py-3 px-2 rounded-xl border text-center transition-all duration-300 ${
            modelType === 'crown'
              ? 'bg-gradient-to-b from-gold-500/20 to-gold-700/5 border-gold-400/50 text-gold-300 font-medium gold-glow'
              : 'bg-black/40 border-white/5 text-zinc-400 hover:text-zinc-200 hover:border-white/10'
          }`}
        >
          <Crown className="w-4 h-4" />
          <span class="text-xs uppercase tracking-wider font-mono">Crown 3D</span>
        </button>
      </div>
    </div>
  );
}
