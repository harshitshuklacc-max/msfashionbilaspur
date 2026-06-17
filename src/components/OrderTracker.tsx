import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Package, Search, Truck, ShieldCheck, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { Order } from '../types';

interface OrderTrackerProps {
  placedOrders: Order[];
}

export default function OrderTracker({ placedOrders }: OrderTrackerProps) {
  const [searchId, setSearchId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Built-in high-quality demo order for exemplary preview representation
  const demoOrder: Order = {
    id: 'MS-7491',
    customerName: 'Ananya Mishra',
    phone: '+91 70671 48674',
    address: 'Near Juna School, Shanichari Bazar, Bilaspur, Chhattisgarh - 495001',
    items: [
      {
        product: {
          id: 'w1',
          name: 'Varanasi Zari-Border Kosa Silk Saree',
          price: 8999,
          originalPrice: 11999,
          rating: 5.0,
          reviewsCount: 74,
          category: 'Women',
          subcategory: 'Sarees',
          image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600',
          description: 'Pure Chhattisgarh heritage handspun silk with detailed golden tilla border work.',
          isNewArrival: true,
          isBestSeller: true,
          discountPercentage: 25,
          sizes: ['Free Size'],
          inStock: true,
          featured: true
        },
        quantity: 1,
        selectedSize: 'Free Size'
      }
    ],
    subtotal: 8999,
    discount: 500,
    total: 8499,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    orderStatus: 'Shipped', // Middle state for beautiful timeline showcasing
    date: 'June 16, 2026, 02:44 PM'
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    const cleanId = searchId.trim().toUpperCase();

    if (!cleanId) {
      setErrorMessage('Please type a Tracking ID.');
      return;
    }

    // First search custom placed orders in states
    const found = placedOrders.find(o => o.id.toUpperCase() === cleanId);
    
    if (found) {
      setTrackedOrder(found);
    } else if (cleanId === 'MS-7491' || cleanId === '7491' || cleanId === 'DEMO') {
      setTrackedOrder(demoOrder);
    } else {
      setErrorMessage('Tracking ID not found in database. Try MS-7491 for demo preview.');
      setTrackedOrder(null);
    }
  };

  // Define steps for logistics flow
  const steps = [
    { title: 'Order Placed', desc: 'Secure checkout approved', status: 'Placed', icon: Clock },
    { title: 'Processing', desc: 'MS Fashion Shop quality checks', status: 'Processing', icon: Package },
    { title: 'Shipped', desc: 'Handed to express logistics', status: 'Shipped', icon: Truck },
    { title: 'Out for Delivery', desc: 'Arrived at Bilaspur hub', status: 'Out for Delivery', icon: MapPin },
    { title: 'Delivered', desc: 'Bespoke delivery package received', status: 'Delivered', icon: ShieldCheck }
  ];

  const getStepIndex = (status: string) => {
    const idx = steps.findIndex(s => s.status === status);
    return idx !== -1 ? idx : 0;
  };

  const activeStepIdx = trackedOrder ? getStepIndex(trackedOrder.orderStatus) : -1;

  return (
    <div id="order-tracking-viewer" class="w-full max-w-4xl mx-auto py-8">
      {/* Search Input Box */}
      <div class="luxury-glass p-8 rounded-2xl border border-zinc-900 mb-8 gold-glow relative overflow-hidden">
        <div class="absolute -right-20 -bottom-20 w-80 h-80 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

        <div class="max-w-xl mx-auto text-center">
          <span class="inline-block px-3 py-1 text-[9px] font-mono tracking-widest uppercase bg-gold-500/10 text-gold-400 rounded-full mb-3">
            Realtime Courier Logistics System
          </span>
          <h3 class="text-2xl font-display font-bold tracking-wider mb-2 text-white">
            SECURE ORDER TRACKER
          </h3>
          <p class="text-xs text-zinc-400 mb-6 font-mono">
            Enter the 7-digit tracking code (e.g. <strong class="text-gold-300">MS-7491</strong>) dispatched via invoice SMS.
          </p>

          <form onSubmit={handleTrackSubmit} class="relative flex min-w-full items-stretch gap-2.5">
            <div class="relative flex-grow">
              <Search class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                id="tracking-search-bar"
                placeholder="MS-XXXX"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                class="w-full bg-black border border-zinc-800 focus:border-gold-500/60 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none placeholder-zinc-700 transition-all font-mono uppercase"
              />
            </div>
            <button
              type="submit"
              id="tracking-lookup-btn"
              class="px-6 py-3 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 text-black hover:from-gold-400 hover:to-gold-500 transition-all text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5"
            >
              <span>Track</span>
            </button>
          </form>

          {errorMessage && (
            <p class="text-xs text-red-400 font-mono mt-3 text-left bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
              {errorMessage}
            </p>
          )}
        </div>
      </div>

      {/* Tracked Order Details Layout */}
      {trackedOrder ? (
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Timeline Stepper */}
          <div class="md:col-span-2 luxury-glass p-6 md:p-8 rounded-2xl border border-zinc-900/80">
            <div class="flex justify-between items-center pb-4 border-b border-zinc-900 mb-6">
              <div class="flex items-center gap-2">
                <CheckCircle2 class="w-5 h-5 text-gold-400" />
                <h4 class="text-xs font-mono uppercase tracking-widest text-zinc-400">
                  SHIPPING STAGES
                </h4>
              </div>
              <span class="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md font-mono">
                {trackedOrder.orderStatus}
              </span>
            </div>

            {/* Stepper Timeline Graphics */}
            <div class="relative pl-6 border-l-2 border-zinc-900 space-y-8 py-3">
              {steps.map((step, idx) => {
                const isCompleted = idx <= activeStepIdx;
                const isCurrent = idx === activeStepIdx;
                const StepIcon = step.icon;

                return (
                  <div key={step.status} id={`track-step-${idx}`} class="relative">
                    {/* Stepper Absolute Indicator Node */}
                    <div class={`absolute -left-[35px] top-0 w-6 h-6 rounded-full border flex items-center justify-center transition-all ${
                      isCompleted 
                        ? 'bg-zinc-950 border-gold-400 text-gold-400 shadow-md shadow-gold-500/20' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-600'
                    }`}>
                      <StepIcon className="w-3 h-3" />
                    </div>

                    <div class="pl-2">
                      <div class="flex items-baseline gap-2">
                        <h5 class={`text-sm font-semibold tracking-wider ${
                          isCompleted ? 'text-white font-bold' : 'text-zinc-500'
                        }`}>
                          {step.title}
                        </h5>
                        {isCurrent && (
                          <span class="inline-block w-2.5 h-2.5 rounded-full bg-gold-400 animate-ping" />
                        )}
                      </div>
                      <p class={`text-xs mt-0.5 ${isCompleted ? 'text-zinc-400' : 'text-zinc-600'}`}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Order Slip summary */}
          <div class="luxury-glass p-6 rounded-2xl border border-zinc-900/60 flex flex-col justify-between">
            <div>
              <span class="text-[9px] font-mono tracking-widest text-zinc-500 uppercase">
                SECURE RECEIPT SLIP
              </span>
              <h4 class="text-lg font-display font-medium text-white mb-4 mt-1 border-b border-zinc-900 pb-2">
                Order #{trackedOrder.id}
              </h4>

              <div class="space-y-4 text-xs">
                <div>
                  <span class="text-zinc-500 font-mono block">DATE PLACED</span>
                  <span class="text-zinc-300 font-mono">{trackedOrder.date}</span>
                </div>

                <div>
                  <span class="text-zinc-500 font-mono block">RECIPIENT BRAND</span>
                  <span class="text-zinc-300 font-sans font-bold">{trackedOrder.customerName}</span>
                </div>

                <div>
                  <span class="text-zinc-500 font-mono block">SHIPPING ADDRESS</span>
                  <span class="text-zinc-300 font-sans line-clamp-2 leading-relaxed">{trackedOrder.address}</span>
                </div>

                <div>
                  <span class="text-zinc-500 font-mono block">ITEMS INWARD</span>
                  <div class="space-y-1 mt-1 font-mono text-[11px] text-zinc-300">
                    {trackedOrder.items.map((item, id) => (
                      <div key={id} class="flex justify-between">
                        <span class="truncate pr-2 max-w-[120px]">{item.product.name}</span>
                        <span class="text-zinc-500">x{item.quantity} ({item.selectedSize})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-zinc-900 mt-6">
              <div class="flex justify-between text-xs font-mono mb-1 text-zinc-500">
                <span>Payment Mode:</span>
                <span class="text-white">{trackedOrder.paymentMethod}</span>
              </div>
              <div class="flex justify-between text-xs font-mono text-zinc-500">
                <span>Logistics Link:</span>
                <span class="text-emerald-400 font-bold">EXPRESS ROUTING</span>
              </div>

              <div class="flex justify-between text-base font-bold font-mono text-gold-300 mt-3 pt-2 border-t border-zinc-900">
                <span>Paid Invoice:</span>
                <span>₹{trackedOrder.total}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty Prompt State */
        <div class="luxury-glass p-12 rounded-2xl border border-zinc-900/60 text-center text-zinc-600 max-w-lg mx-auto">
          <Truck class="w-12 h-12 text-zinc-800 mx-auto mb-4 animate-bounce" />
          <h4 class="text-base font-display font-medium text-zinc-400 mb-1">LOGISTICS PREVIEW SYSTEM</h4>
          <p class="text-xs text-zinc-500 leading-relaxed max-w-sm mx-auto mb-5">
            Type <strong class="text-gold-400">MS-7491</strong> in the tracker input above to explore how parcel dispatch routes display in real-time.
          </p>
          <button
            id="track-demo-quick-btn"
            onClick={() => {
              setSearchId('MS-7491');
              setTrackedOrder(demoOrder);
            }}
            class="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-gold-300 transition-all text-xs font-mono rounded-lg border border-zinc-850"
          >
            Load Demo Track Code
          </button>
        </div>
      )}
    </div>
  );
}
