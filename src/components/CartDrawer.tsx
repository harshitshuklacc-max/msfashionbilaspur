import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, Tag, ShoppingBag, CreditCard, ChevronRight, CheckCircle2, Ticket } from 'lucide-react';
import { CartItem, Coupon, Order } from '../types';
import { COUPONS } from '../data';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, size: string, change: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: Order) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
}: CartDrawerProps) {
  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  
  // Checkout Details form state
  const [isCheckoutMode, setIsCheckoutMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // UPI, Cards, COD
  const [isOrderSuccess, setIsOrderSuccess] = useState(false);
  const [generatedOrder, setGeneratedOrder] = useState<Order | null>(null);

  // Financial calculations
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * appliedCoupon.value) / 100);
    } else {
      discountAmount = appliedCoupon.value;
    }
  }

  const deliveryCharge = subtotal > 1500 ? 0 : 99;
  const finalTotal = subtotal > 0 ? (subtotal - discountAmount + deliveryCharge) : 0;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const matched = COUPONS.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());

    if (!matched) {
      setCouponError('Invalid coupon code. Try MSLUXURY20 or BILASPUR10');
      setAppliedCoupon(null);
      return;
    }

    if (matched.minSpend && subtotal < matched.minSpend) {
      setCouponError(`This code requires a minimum purchase of ₹${matched.minSpend}`);
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(matched);
    setCouponError('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !phone.trim() || !address.trim()) {
      alert('Please fill out all billing and delivery information.');
      return;
    }

    // Create unique tracking number
    const uniqueId = `MS-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: uniqueId,
      customerName: name,
      phone: phone,
      address: address,
      items: [...cartItems],
      subtotal: subtotal,
      discount: discountAmount,
      total: finalTotal,
      paymentMethod: paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
      orderStatus: 'Placed',
      date: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    setGeneratedOrder(newOrder);
    setIsOrderSuccess(true);
    onPlaceOrder(newOrder);
  };

  const handleOrderFinish = () => {
    setIsOrderSuccess(false);
    setIsCheckoutMode(false);
    setGeneratedOrder(null);
    // Reset states
    setName('');
    setPhone('');
    setAddress('');
    onClearCart();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div class="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop blur effect */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            class="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />

          {/* Drawer container slanting from right */}
          <div class="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              class="w-screen max-w-md bg-zinc-950 border-l border-zinc-800 text-white flex flex-col h-full shadow-2xl relative"
            >
              {/* Outer absolute visual laser mesh lines */}
              <div class="absolute inset-y-0 left-0 w-0.5 bg-gradient-to-b from-gold-500/10 via-transparent to-gold-500/10" />

              {/* STAGE A: Order Success state */}
              {isOrderSuccess && generatedOrder ? (
                <div class="flex-grow flex flex-col justify-center items-center text-center p-8 bg-[#040404]">
                  <CheckCircle2 class="w-20 h-20 text-gold-400 mb-6 animate-bounce" />
                  <div class="text-[11px] font-mono uppercase tracking-[0.2em] text-gold-400 mb-2">
                    Payment Gateway Verified
                  </div>
                  <h2 class="text-3xl font-display font-medium tracking-wider mb-2 text-white">
                    ORDER SECURED
                  </h2>
                  <p class="text-sm text-zinc-400 mb-6 leading-relaxed max-w-xs">
                    Thank you for shopping with MS Fashion Shop, Bilaspur. Your elite wardrobe elements are being prepared.
                  </p>

                  {/* Summary slip paper glass box */}
                  <div class="w-full bg-zinc-900 border border-gold-500/20 rounded-xl p-5 mb-8 text-left luxury-glass">
                    <div class="flex justify-between items-center pb-3 border-b border-zinc-800 text-xs text-zinc-400">
                      <span>TRACKING ID:</span>
                      <span class="font-mono text-gold-300 font-bold tracking-wider">{generatedOrder.id}</span>
                    </div>

                    <div class="py-3 border-b border-zinc-800 space-y-1.5 text-xs">
                      <div class="flex justify-between text-zinc-300">
                        <span>Customer Name:</span>
                        <span class="text-white font-medium">{generatedOrder.customerName}</span>
                      </div>
                      <div class="flex justify-between text-zinc-300">
                        <span>Phone No:</span>
                        <span class="font-mono text-white">{generatedOrder.phone}</span>
                      </div>
                      <div class="flex justify-between text-zinc-300">
                        <span>Payment Mode:</span>
                        <span class="text-white font-bold text-gold-400 font-mono">{generatedOrder.paymentMethod}</span>
                      </div>
                      <div class="flex justify-between text-zinc-300">
                        <span>Status:</span>
                        <span class="text-emerald-400 font-bold">Approved</span>
                      </div>
                    </div>

                    <div class="pt-3 flex justify-between font-bold text-sm text-white font-mono">
                      <span>Amount Paid:</span>
                      <span class="text-gold-300">₹{generatedOrder.total}</span>
                    </div>
                  </div>

                  <p class="text-xs text-zinc-500 font-mono mb-6">
                    Write down your tracking ID to monitor logistics step updates.
                  </p>

                  <button
                    id="order-success-continue-btn"
                    onClick={handleOrderFinish}
                    class="w-full py-4 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-black font-extrabold uppercase font-mono tracking-wider transition-all shadow-lg gold-glow"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div class="px-6 py-5 border-b border-zinc-800/80 flex justify-between items-center bg-black/40">
                    <div class="flex items-center gap-2">
                      <ShoppingBag class="w-5 h-5 text-gold-400" />
                      <h2 class="text-lg font-display font-medium tracking-wide">
                        {isCheckoutMode ? 'SECURE CHECKOUT' : `YOUR ATTIRE BAG (${cartItems.length})`}
                      </h2>
                    </div>
                    <button
                      id="close-cart-btn"
                      onClick={onClose}
                      class="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                      title="Close"
                    >
                      <X class="w-6 h-6" />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div class="flex-grow overflow-y-auto custom-scrollbar p-6">
                    {cartItems.length === 0 ? (
                      <div class="h-full flex flex-col justify-center items-center text-center text-zinc-500 py-10">
                        <ShoppingBag class="w-16 h-16 text-zinc-800 mb-4 animate-pulse" />
                        <h3 class="text-base font-medium text-zinc-400 mb-1">Your wardrobe bag is empty</h3>
                        <p class="text-xs text-zinc-600 max-w-xs mb-6">
                          Browse our boutique catalogs or seasonal items to discover your style accents.
                        </p>
                        <button
                          id="btn-empty-cart-back"
                          onClick={onClose}
                          class="px-5 py-2.5 rounded-full border border-zinc-800 text-xs font-mono tracking-wider hover:border-gold-400 hover:text-gold-400 transition-all uppercase"
                        >
                          Explore Boutique
                        </button>
                      </div>
                    ) : !isCheckoutMode ? (
                      /* Cart List Mode */
                      <div class="space-y-4">
                        {cartItems.map((item) => (
                          <div
                            key={`${item.product.id}-${item.selectedSize}`}
                            id={`cart-item-${item.product.id}-${item.selectedSize}`}
                            class="flex gap-4 p-3 bg-zinc-900/60 border border-zinc-800/70 hover:border-zinc-800 rounded-xl transition-all"
                          >
                            <img
                              src={item.product.image}
                              alt={item.product.name}
                              referrerPolicy="no-referrer"
                              class="w-16 h-20 object-cover object-top rounded-lg bg-zinc-800 flex-shrink-0"
                            />
                            <div class="flex-grow flex flex-col justify-between">
                              <div>
                                <div class="flex justify-between items-start">
                                  <h4 class="text-xs font-medium text-white line-clamp-1 pr-2">
                                    {item.product.name}
                                  </h4>
                                  <button
                                    id={`remove-item-${item.product.id}-${item.selectedSize}`}
                                    onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                                    class="text-zinc-500 hover:text-red-400 transition-all"
                                    title="Remove item"
                                  >
                                    <Trash2 class="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <div class="flex gap-2 items-center text-[10px] text-zinc-500 font-mono mt-0.5">
                                  <span>SIZE: <strong class="text-gold-300">{item.selectedSize}</strong></span>
                                  <span>•</span>
                                  <span>₹{item.product.price} each</span>
                                </div>
                              </div>

                              <div class="flex justify-between items-center mt-2">
                                {/* Quantity Toggles */}
                                <div class="flex items-center gap-1.5 bg-black/50 border border-zinc-800 px-2 py-1 rounded-md">
                                  <button
                                    id={`qty-decrease-${item.product.id}-${item.selectedSize}`}
                                    onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, -1)}
                                    class="text-zinc-400 hover:text-white px-1 disabled:opacity-40"
                                    disabled={item.quantity <= 1}
                                  >
                                    -
                                  </button>
                                  <span class="text-xs font-mono w-5 text-center font-bold text-white">{item.quantity}</span>
                                  <button
                                    id={`qty-increase-${item.product.id}-${item.selectedSize}`}
                                    onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, 1)}
                                    class="text-zinc-400 hover:text-white px-1"
                                  >
                                    +
                                  </button>
                                </div>

                                <span class="text-xs font-bold text-white font-mono">
                                  ₹{item.product.price * item.quantity}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Quick Promos & Vouchers panel */}
                        <div class="pt-2 border-t border-zinc-900 mt-6">
                          <h4 class="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2 flex items-center gap-1.5">
                            <Ticket className="w-3 h-3 text-gold-400" />
                            Premium Loyalty Coupon
                          </h4>

                          <form onSubmit={handleApplyCoupon} class="flex gap-2">
                            <input
                              type="text"
                              id="coupon-input"
                              placeholder="CODE (e.g. MSLUXURY20)"
                              value={couponCode}
                              onChange={(e) => setCouponCode(e.target.value)}
                              class="flex-grow bg-black border border-zinc-800 focus:border-gold-500/50 rounded-lg px-3 py-2 text-xs font-mono text-white outline-none placeholder-zinc-600 transition-all uppercase"
                            />
                            <button
                              type="submit"
                              id="apply-coupon-btn"
                              class="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-gold-500 hover:text-black transition-all text-xs font-bold font-mono uppercase"
                            >
                              Apply
                            </button>
                          </form>

                          {couponError && (
                            <p class="text-[10px] text-red-400 font-mono mt-1.5">{couponError}</p>
                          )}

                          {appliedCoupon && (
                            <div class="mt-2.5 p-2 bg-gold-500/10 border border-gold-400/35 rounded-lg flex justify-between items-center">
                              <div>
                                <span class="text-[10px] font-mono text-zinc-400">Coupon applied:</span>
                                <div class="text-xs text-gold-300 font-bold font-mono tracking-wider">
                                  {appliedCoupon.code} (-{appliedCoupon.discountType === 'percentage' ? `${appliedCoupon.value}%` : `₹${appliedCoupon.value}`})
                                </div>
                              </div>
                              <button
                                type="button"
                                id="remove-coupon-btn"
                                onClick={handleRemoveCoupon}
                                class="text-xs text-red-400 hover:text-red-300 underline font-mono cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* Checkout Form Mode */
                      <form onSubmit={handleCheckoutSubmit} class="space-y-5">
                        <div class="flex items-center gap-2 mb-2">
                          <button
                            type="button"
                            id="back-to-cart-btn"
                            onClick={() => setIsCheckoutMode(false)}
                            class="text-xs font-mono text-gold-300 hover:underline flex items-center gap-1"
                          >
                            &larr; Back to Wardrobe Bag
                          </button>
                        </div>

                        <div class="space-y-4">
                          <div>
                            <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1.5" htmlFor="full-name">
                              Full Name *
                            </label>
                            <input
                              type="text"
                              id="full-name"
                              required
                              placeholder="Ananya Mishra"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              class="w-full bg-black border border-zinc-800 focus:border-gold-500/60 rounded-xl px-4 py-3 text-sm text-white outline-none placeholder-zinc-700 transition-all font-sans"
                            />
                          </div>

                          <div>
                            <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1.5" htmlFor="phone-number">
                              Contact Phone Number *
                            </label>
                            <input
                              type="tel"
                              id="phone-number"
                              required
                              placeholder="+91 90000 00000"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              class="w-full bg-black border border-zinc-800 focus:border-gold-500/60 rounded-xl px-4 py-3 text-sm text-white outline-none placeholder-zinc-700 transition-all font-mono"
                            />
                          </div>

                          <div>
                            <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1.5" htmlFor="delivery-address">
                              Delivery Address (Bilaspur / Chhattisgarh Area) *
                            </label>
                            <textarea
                              id="delivery-address"
                              required
                              rows={3}
                              placeholder="Juna Bilaspur, Near Shanichari Bazar, Bilaspur, Chattisgarh 495001"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              class="w-full bg-black border border-zinc-800 focus:border-gold-500/60 rounded-xl px-4 py-3 text-sm text-white outline-none placeholder-zinc-700 transition-all h-24 max-h-32"
                            />
                          </div>

                          {/* PAYMENT GATEWAY OPTIONS */}
                          <div>
                            <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-3">
                              Select Payment Mode
                            </label>
                            <div class="grid grid-cols-2 gap-2.5">
                              {[
                                { id: 'UPI', label: 'UPI / InstaPay', desc: 'GPay, PhonePe, Paytm' },
                                { id: 'CARD', label: 'Credit / Debit Cards', desc: 'Secure Netbanking' },
                                { id: 'COD', label: 'Cash on Delivery', desc: 'Approved for Bilaspur' }
                              ].map((option) => (
                                <div
                                  key={option.id}
                                  id={`pay-option-${option.id}`}
                                  onClick={() => setPaymentMethod(option.id)}
                                  class={`p-3 rounded-xl border cursor-pointer flex flex-col justify-between transition-all ${
                                    paymentMethod === option.id
                                      ? 'bg-gold-500/10 border-gold-400 shadow-md shadow-gold-500/5'
                                      : 'bg-black border-zinc-800/60 hover:bg-zinc-900/40 hover:border-zinc-800'
                                  }`}
                                >
                                  <div class="flex justify-between items-center">
                                    <span class="text-xs font-bold text-white font-mono">{option.label}</span>
                                    <div class={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                      paymentMethod === option.id ? 'border-gold-400 bg-gold-400' : 'border-zinc-600'
                                    }`}>
                                      {paymentMethod === option.id && <div class="w-1.5 h-1.5 rounded-full bg-black" />}
                                    </div>
                                  </div>
                                  <span class="text-[9px] text-zinc-500 mt-1">{option.desc}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Footer Invoice & Action Area */}
                  <div class="p-6 bg-[#070707] border-t border-zinc-900">
                    <div class="space-y-2 mb-4 text-xs font-mono text-zinc-400">
                      <div class="flex justify-between">
                        <span>Attire Subtotal:</span>
                        <span class="text-white">₹{subtotal}</span>
                      </div>
                      
                      {appliedCoupon && (
                        <div class="flex justify-between text-gold-400">
                          <span>Loyalty Discount ({appliedCoupon.code}):</span>
                          <span>-₹{discountAmount}</span>
                        </div>
                      )}

                      <div class="flex justify-between">
                        <span>Courier Express Link:</span>
                        <span class="text-white">
                          {deliveryCharge === 0 ? <strong class="text-emerald-400 tracking-wider">FREE</strong> : `₹${deliveryCharge}`}
                        </span>
                      </div>

                      <div class="pt-2 border-t border-zinc-900 flex justify-between text-sm font-bold text-white">
                        <span>Total Invoice:</span>
                        <span class="text-gold-300 font-mono text-base">₹{finalTotal}</span>
                      </div>
                    </div>

                    {!isCheckoutMode ? (
                      <button
                        id="proceed-checkout-btn"
                        onClick={() => setIsCheckoutMode(true)}
                        class="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-black font-extrabold uppercase font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-2 group shadow-xl hover:gold-glow-intense"
                      >
                        <span>Secure Order Checkout</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    ) : (
                      <button
                        id="place-order-final-btn"
                        onClick={handleCheckoutSubmit}
                        class="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-extrabold uppercase font-mono text-xs tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Place Verified Order - ₹{finalTotal}</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
