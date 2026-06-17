import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, ArrowRight, Star } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, size: string) => void;
  onAddToWishlist: (product: Product) => void;
  onBuyNow: (product: Product, size: string) => void;
  isWishlisted: boolean;
  key?: string;
}

export default function ProductCard({
  product,
  onAddToCart,
  onAddToWishlist,
  onBuyNow,
  isWishlisted,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'M');
  const cardRef = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTiltStyle] = useState({ transform: 'rotateX(0deg) rotateY(0deg)' });

  // Mouse Move Event for 3D Tilt Interaction
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x coordinate inside the element
    const y = e.clientY - rect.top;  // y coordinate inside the element

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Calculate rotation: maximum 12 degrees
    const rotateX = ((centerY - y) / centerY) * 10;
    const rotateY = ((x - centerX) / centerX) * 10;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    });
  };

  return (
    <div
      id={`product-${product.id}`}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tiltStyle}
      class="group relative block w-full bg-zinc-950 rounded-2xl border border-zinc-800/80 overflow-hidden transition-all duration-300 transform-style-3d ease-out"
    >
      {/* Golden/Silver Ambient Glow in Background on Hover */}
      <div class="absolute -inset-0.5 bg-gradient-to-tr from-gold-500/10 via-transparent to-white/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md pointer-events-none" />

      {/* Product Image Area */}
      <div class="relative w-full aspect-[4/5] bg-zinc-900 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          class="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Absolute Gradients & Glass overlays */}
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-60 transition-opacity duration-300" />

        {/* Badge: Discount or New Arrival */}
        <div class="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isNewArrival && (
            <span class="px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase bg-amber-500 text-black font-extrabold rounded-md shadow-lg shadow-amber-500/10">
              NEW
            </span>
          )}
          {product.discountPercentage > 0 && (
            <span class="px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase bg-red-600 text-white font-extrabold rounded-md shadow-lg shadow-red-500/10">
              -{product.discountPercentage}%
            </span>
          )}
        </div>

        {/* Wishlist Trigger */}
        <button
          id={`wishlist-btn-${product.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onAddToWishlist(product);
          }}
          class={`absolute top-3 right-3 p-2.5 rounded-full z-10 transition-all duration-300 backdrop-blur-md ${
            isWishlisted
              ? 'bg-amber-500/90 text-black shadow-amber-500/20 shadow-lg scale-110'
              : 'bg-black/60 border border-white/10 text-white hover:text-amber-400 hover:border-amber-400/40 hover:scale-105'
          }`}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart className="w-4 h-4 fill-current" style={{ fill: isWishlisted ? 'currentColor' : 'none' }} />
        </button>

        {/* Quick Size Overlays inside image wrapper (Fashion signature style) */}
        <div class="absolute bottom-3 inset-x-3 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          <div class="flex gap-1">
            {product.sizes.map((size) => (
              <button
                key={size}
                id={`size-select-${product.id}-${size}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(size);
                }}
                class={`w-7 h-7 text-[10px] font-mono font-medium rounded-full flex items-center justify-center transition-all ${
                  selectedSize === size
                    ? 'bg-gold-400 text-black font-bold'
                    : 'bg-black/65 text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          <div class="flex items-center gap-1 text-[11px] font-mono text-amber-200 bg-black/75 px-2 py-0.5 rounded-md">
            <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
            <span>{product.rating}</span>
          </div>
        </div>
      </div>

      {/* Meta details Area */}
      <div class="p-4 flex flex-col justify-between flex-grow">
        <div>
          {/* Subcategory & Stock Indication */}
          <div class="flex justify-between items-center mb-1">
            <span class="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400">
              {product.subcategory}
            </span>
            <span class={`text-[9px] font-mono tracking-wider ${product.inStock ? 'text-emerald-500' : 'text-rose-500'}`}>
              {product.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
            </span>
          </div>

          {/* Product Name */}
          <h4 class="text-sm font-display font-medium text-white group-hover:text-gold-200 transition-colors line-clamp-1 mb-2">
            {product.name}
          </h4>

          {/* Pricing Row */}
          <div class="flex items-baseline gap-2 mb-4">
            <span class="text-base font-bold text-white font-mono">₹{product.price}</span>
            {product.originalPrice > product.price && (
              <>
                <span class="text-xs line-through text-zinc-500 font-mono">₹{product.originalPrice}</span>
                <span class="text-[10px] text-green-500 font-bold font-mono">
                  Save ₹{product.originalPrice - product.price}
                </span>
              </>
            )}
          </div>
        </div>

        {/* E-Commerce Call To Action Buttons (Add to Cart vs. Buy Now) */}
        <div class="grid grid-cols-2 gap-2 mt-auto">
          <button
            id={`add-to-cart-btn-${product.id}`}
            onClick={() => onAddToCart(product, selectedSize)}
            disabled={!product.inStock}
            class="flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-zinc-700 hover:border-gold-400 text-zinc-300 hover:text-gold-300 bg-black/40 hover:bg-gold-500/5 transition-all text-xs font-medium uppercase font-mono disabled:opacity-50 disabled:cursor-not-allowed"
            title="Add to Cart"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Cart</span>
          </button>

          <button
            id={`buy-now-btn-${product.id}`}
            onClick={() => onBuyNow(product, selectedSize)}
            disabled={!product.inStock}
            class="flex items-center justify-center gap-1 py-2.5 rounded-lg bg-gradient-to-r from-gold-500 to-gold-600 text-black hover:from-gold-400 hover:to-gold-500 transition-all text-xs font-bold uppercase font-mono disabled:opacity-50 disabled:cursor-not-allowed group-hover:gold-glow-intense"
            title="Instant Checkout"
          >
            <span>Buy Now</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
