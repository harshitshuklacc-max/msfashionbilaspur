/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, ShoppingBag, Heart, User, Star, MapPin, Phone, ArrowRight,
  ShieldCheck, Truck, Sparkles, Facebook, Instagram, ChevronRight,
  Menu, X, BadgePercent, ThumbsUp, ShoppingCart, MessageSquare, Info
} from 'lucide-react';

import { Product, CartItem, Order } from './types';
import { PRODUCTS, REVIEWS, COUPONS } from './data';
import ThreeDShowcase from './components/ThreeDShowcase';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import OrderTracker from './components/OrderTracker';
import ContactSection from './components/ContactSection';

export default function App() {
  // Navigation & Routing States
  const [activeTab, setActiveTab] = useState<'Home' | 'Shop' | 'Offers' | 'OrderTracking' | 'Contact'>('Home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // E-Commerce Core States
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('ms_fashion_cart');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem('ms_fashion_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [placedOrders, setPlacedOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ms_fashion_orders');
    return saved ? JSON.parse(saved) : [];
  });

  // Filtering & Sorting States for Shop View
  const [searchQuery, setSearchQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Men' | 'Women' | 'Kids'>('All');
  const [subcategoryFilter, setSubcategoryFilter] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<number>(15000); // Max Rupee price bounds
  const [sortKey, setSortKey] = useState<'default' | 'priceLowHigh' | 'priceHighLow' | 'rating'>('default');

  // UI Drawers Toggle States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  
  // Quick Visual Toast Message notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('ms_fashion_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ms_fashion_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('ms_fashion_orders', JSON.stringify(placedOrders));
  }, [placedOrders]);

  // Helper trigger to show custom ambient Toast feedbacks
  const triggerToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Cart operations
  const handleAddToCart = (product: Product, size: string) => {
    if (!product.inStock) {
      triggerToast('Item is temporarily out of stock.');
      return;
    }

    setCart(prev => {
      const existingIdx = prev.findIndex(item => item.product.id === product.id && item.selectedSize === size);
      if (existingIdx !== -1) {
        const copy = [...prev];
        copy[existingIdx].quantity += 1;
        return copy;
      }
      return [...prev, { product, quantity: 1, selectedSize: size }];
    });

    triggerToast(`Added ${product.name} (Size: ${size}) to Wardrobe Bag!`);
  };

  const handleUpdateCartQuantity = (productId: string, size: string, change: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId && item.selectedSize === size) {
          const newQty = item.quantity + change;
          return { ...item, quantity: Math.max(1, newQty) };
        }
        return item;
      });
    });
  };

  const handleRemoveCartItem = (productId: string, size: string) => {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.selectedSize === size)));
    triggerToast('Item removed from wardrobe bag.');
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handlePlaceOrder = (newOrder: Order) => {
    setPlacedOrders(prev => [newOrder, ...prev]);
  };

  // Wishlist operations
  const handleToggleWishlist = (product: Product) => {
    const isSaved = wishlist.some(p => p.id === product.id);
    if (isSaved) {
      setWishlist(prev => prev.filter(p => p.id !== product.id));
      triggerToast(`${product.name} removed from saved list.`);
    } else {
      setWishlist(prev => [...prev, product]);
      triggerToast(`${product.name} locked into Saved Styles !`);
    }
  };

  const handleBuyNow = (product: Product, size: string) => {
    if (!product.inStock) return;
    
    // Add to cart first
    setCart(prev => {
      const existingIdx = prev.findIndex(item => item.product.id === product.id && item.selectedSize === size);
      if (existingIdx !== -1) {
        return prev; // keep quantity
      }
      return [...prev, { product, quantity: 1, selectedSize: size }];
    });

    // Automatically open checkout cart drawer
    setIsCartOpen(true);
  };

  // Quickly configure filter categories based on tab selector clicked
  const handleGenderShortcut = (gender: 'Men' | 'Women' | 'Kids') => {
    setGenderFilter(gender);
    setSubcategoryFilter('All');
    setActiveTab('Shop');
    window.scrollTo({ top: 350, behavior: 'smooth' });
  };

  // Unified Filter logic
  const filteredProducts = PRODUCTS.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        p.subcategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchGender = genderFilter === 'All' ? true : p.category === genderFilter;
    
    const matchSubcat = subcategoryFilter === 'All' ? true : p.subcategory === subcategoryFilter;
    
    const matchPrice = p.price <= priceRange;

    return matchSearch && matchGender && matchSubcat && matchPrice;
  }).sort((a, b) => {
    if (sortKey === 'priceLowHigh') return a.price - b.price;
    if (sortKey === 'priceHighLow') return b.price - a.price;
    if (sortKey === 'rating') return b.rating - a.rating;
    return 0; // default order
  });

  // Extract actual unique subcategories for gender context filtering
  const currentCategoryOptions = ['All', ...Array.from(new Set(
    PRODUCTS.filter(p => genderFilter === 'All' ? true : p.category === genderFilter)
            .map(p => p.subcategory)
  ))];

  return (
    <div class="min-h-screen relative flex flex-col font-sans text-stone-100 selection:bg-amber-500/25 select-none selection:text-amber-100 overflow-hidden">
      
      {/* Absolute Ambient Background Lights & Watermarks */}
      <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-100px] left-[-50px] text-[180px] sm:text-[300px] font-display font-black opacity-[0.02] italic tracking-tighter pointer-events-none select-none">
          MS FASHION
        </div>
        <div class="absolute top-[10%] left-[5%] w-[450px] h-[450px] bg-gold-500/3 rounded-full blur-[140px] mix-blend-screen" />
        <div class="absolute bottom-[20%] right-[10%] w-[550px] h-[550px] bg-gold-600/3 rounded-full blur-[180px] mix-blend-screen" />
      </div>

      {/* Ambient Floating Global Toast message */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -45, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            class="fixed top-8 left-1/2 -translate-x-1/2 z-55 px-5 py-3 rounded-xl bg-black border border-amber-400 text-xs font-mono tracking-wider font-bold text-amber-200 shadow-2xl flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP ANNOUNCEMENT BAR */}
      <div class="w-full bg-gradient-to-r from-[#0d0a07] via-[#120f0b] to-[#0d0a07] py-2 border-b border-gold-500/10 text-center text-[10px] sm:text-xs font-mono text-zinc-400 tracking-[0.2em] uppercase z-40 relative flex items-center justify-center gap-1.5">
        <BadgePercent class="w-4 h-4 text-gold-400 animate-pulse" />
        <span>FESTIVAL CELEBRATION SALE: USE CARD CODE <strong class="text-gold-200 font-bold">MSLUXURY20</strong> TO CLAIM 20% OFF</span>
      </div>

      {/* MAIN PREMIUM NAVIGATION HEADER */}
      <header class="sticky top-0 z-40 w-full luxury-glass border-b border-white/5 transition-all">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Elite Shop Brand Wordmark Name */}
          <button 
            id="nav-logo"
            onClick={() => { setActiveTab('Home'); setGenderFilter('All'); }}
            class="flex flex-col text-left group cursor-pointer focus:outline-none"
          >
            <span class="text-2xl font-display font-black tracking-[0.25em] text-white group-hover:text-gold-300 transition-colors">
              MS FASHION
            </span>
            <span class="text-[8px] font-mono tracking-[0.45em] text-gold-400 uppercase">
              BILASPUR • EST. 2026
            </span>
          </button>

          {/* Desktop Central Navigation Menu list */}
          <nav class="hidden xl:flex items-center gap-7 text-xs font-mono uppercase tracking-widest text-zinc-300">
            {[
              { id: 'Home', label: 'Home' },
              { id: 'Shop', label: 'Shop Center' },
              { id: 'Offers', label: 'VIP Offers' },
              { id: 'OrderTracking', label: 'Order Tracker' },
              { id: 'Contact', label: 'Atelier Contact' }
            ].map((tab) => (
              <button
                key={tab.id}
                id={`nav-link-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  if (tab.id === 'Shop') { setGenderFilter('All'); setSubcategoryFilter('All'); }
                }}
                class={`hover:text-gold-300 transition-colors py-2 relative cursor-pointer ${
                  activeTab === tab.id ? 'text-gold-300 font-bold' : ''
                }`}
              >
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="navTabIndicator"
                    class="absolute bottom-0 inset-x-0 h-0.5 bg-gold-400"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Desktop Right Hand Utility Shortcuts Bar */}
          <div class="hidden md:flex items-center gap-4">
            
            {/* Search shortcut toggle panel in Nav */}
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                id="nav-search-input"
                placeholder="Search premium styles..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== 'Shop') setActiveTab('Shop');
                }}
                class="bg-black/50 border border-white/5 rounded-full pl-9 pr-4 py-1.5 text-xs text-white outline-none placeholder-zinc-600 focus:border-gold-500/40 w-44 focus:w-60 transition-all font-mono"
              />
            </div>

            {/* Wishlist Shortcut Button */}
            <button
              id="nav-wishlist-toggle"
              onClick={() => setIsWishlistOpen(true)}
              class="p-2.5 rounded-full hover:bg-white/5 text-zinc-300 hover:text-amber-400 transition-all relative cursor-pointer"
              title="Saved Styles"
            >
              <Heart class="w-4.5 h-4.5" />
              {wishlist.length > 0 && (
                <span class="absolute top-1 right-1 w-4 h-4 bg-amber-500 text-black text-[9px] font-mono font-bold rounded-full flex items-center justify-center animate-pulse">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Shopping Cart Bag Indicator shortcut */}
            <button
              id="nav-cart-toggle"
              onClick={() => setIsCartOpen(true)}
              class="p-2.5 rounded-full bg-gold-400/10 border border-gold-400/20 text-gold-300 hover:bg-gold-400 hover:text-black transition-all relative cursor-pointer"
              title="Attire Bag"
            >
              <ShoppingBag class="w-4.5 h-4.5" />
              {cart.reduce((sum, item) => sum + item.quantity, 0) > 0 && (
                <span class="absolute -top-1 -right-1 w-4.5 h-4.5 bg-white text-black text-[9px] font-mono font-black rounded-full flex items-center justify-center border border-gold-400">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            {/* User Account Portal Quick info */}
            <button
              id="nav-account-toggle"
              onClick={() => setIsAccountOpen(true)}
              class="p-2.5 rounded-full hover:bg-white/5 text-zinc-300 hover:text-white transition-all cursor-pointer"
              title="Customer Hub"
            >
              <User class="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Mobile Right layout buttons (Menu trigger handles) */}
          <div class="flex xl:hidden items-center gap-3">
            <button
              id="mobile-nav-cart-toggle"
              onClick={() => setIsCartOpen(true)}
              class="p-2 rounded-lg bg-gold-500/10 border border-gold-500/20 text-gold-300 relative"
            >
              <ShoppingBag class="w-5 h-5" />
              {cart.length > 0 && (
                <span class="absolute -top-1.5 -right-1.5 w-4 h-4 bg-white text-black text-[9px] font-mono font-bold rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>

            <button
              id="mobile-menu-trigger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              class="p-2 rounded-lg hover:bg-white/5 text-zinc-300 hover:text-white"
            >
              {mobileMenuOpen ? <X class="w-6 h-6" /> : <Menu class="w-6 h-6" />}
            </button>
          </div>

        </div>
      </header>

      {/* MOBILE CONTEXT DROPDOWN MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            class="xl:hidden bg-zinc-950 border-b border-zinc-900 z-30 absolute top-20 inset-x-0 overflow-hidden"
          >
            <div class="px-4 py-6 space-y-4 font-mono text-zinc-300 uppercase tracking-widest text-xs">
              <button
                id="mobile-nav-home"
                onClick={() => { setActiveTab('Home'); setMobileMenuOpen(false); }}
                class="w-full text-left py-2 hover:text-white"
              >
                &bull; Home Dashboard
              </button>
              <button
                id="mobile-nav-shop"
                onClick={() => { setActiveTab('Shop'); setGenderFilter('All'); setMobileMenuOpen(false); }}
                class="w-full text-left py-2 hover:text-white text-gold-400"
              >
                &bull; Premium Shop Catalogue
              </button>
              <button
                id="mobile-nav-offers"
                onClick={() => { setActiveTab('Offers'); setMobileMenuOpen(false); }}
                class="w-full text-left py-2 hover:text-white"
              >
                &bull; VIP Offers
              </button>
              <button
                id="mobile-nav-tracker"
                onClick={() => { setActiveTab('OrderTracking'); setMobileMenuOpen(false); }}
                class="w-full text-left py-2 hover:text-white"
              >
                &bull; Logistics Tracker
              </button>
              <button
                id="mobile-nav-contact"
                onClick={() => { setActiveTab('Contact'); setMobileMenuOpen(false); }}
                class="w-full text-left py-2 hover:text-white"
              >
                &bull; Boutique Contact
              </button>

              <div class="pt-4 border-t border-zinc-800 flex gap-2 justify-between">
                <button
                  id="mobile-nav-wishlist-toggle"
                  onClick={() => { setIsWishlistOpen(true); setMobileMenuOpen(false); }}
                  class="flex items-center gap-1 text-[11px] text-amber-400"
                >
                  <Heart class="w-4 h-4" />
                  <span>Saved ({wishlist.length})</span>
                </button>
                <button
                  id="mobile-nav-account-toggle"
                  onClick={() => { setIsAccountOpen(true); setMobileMenuOpen(false); }}
                  class="flex items-center gap-1 text-[11px] text-white"
                >
                  <User class="w-4 h-4" />
                  <span>Account Hub</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORE CONTENT LAYOUT */}
      <main class="flex-grow z-10">
        
        {/* VIEW A: HOME LANDING PAGE */}
        {activeTab === 'Home' && (
          <div class="space-y-16">
            
            {/* HER0 COUPLING SECTION */}
            <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left text description */}
              <div class="lg:col-span-7 space-y-6 text-left">
                <div class="flex items-center gap-4 mb-2">
                  <div class="h-[1px] w-12 bg-gold-500"></div>
                  <span class="text-[11px] uppercase tracking-[0.4em] text-gold-500 font-semibold">Boutique Excellence</span>
                </div>

                <h1 class="text-5xl sm:text-6xl lg:text-[76px] leading-[0.95] font-light tracking-tighter text-white uppercase font-display">
                  <span class="block">ELEVATE</span>
                  <span class="block font-serif italic ml-6 sm:ml-12 text-gold-500">Your Style</span>
                </h1>

                <p class="text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                  Discover premium high-fashion clothes, signature Varanasi silk sarees, modern tuxedos, and trendsetting accessories carefully selected to define your style code. High-end custom drapes built for every elite occasion.
                </p>

                {/* Statistics Row labels */}
                <div class="grid grid-cols-3 gap-4 py-4 border-y border-zinc-900 font-mono text-left">
                  <div>
                    <div class="text-2xl font-bold text-white">4.9+ ★</div>
                    <div class="text-[9px] text-zinc-500 uppercase tracking-widest">Google Rating</div>
                  </div>
                  <div>
                    <div class="text-2xl font-bold text-white">10K+</div>
                    <div class="text-[9px] text-zinc-500 uppercase tracking-widest">Happy Customers</div>
                  </div>
                  <div>
                    <div class="text-2xl font-bold text-white">100%</div>
                    <div class="text-[9px] text-zinc-500 uppercase tracking-widest">Authentic Heritage</div>
                  </div>
                </div>

                {/* Call to Actions buttons */}
                <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                  <button
                    id="hero-shop-now"
                    onClick={() => { setActiveTab('Shop'); setGenderFilter('All'); }}
                    class="px-8 py-4 bg-gradient-to-r from-gold-500 to-gold-600 text-black font-extrabold uppercase font-mono text-xs tracking-wider rounded-xl transition-all hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg gold-glow cursor-pointer"
                  >
                    <span>Shop Custom Collection</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    id="hero-explore"
                    onClick={() => { setActiveTab('Offers'); }}
                    class="px-8 py-4 bg-zinc-950 border border-zinc-800 hover:border-gold-500 text-zinc-300 hover:text-white font-mono text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                  >
                    Explore VIP Coupons
                  </button>
                </div>
              </div>

              {/* Right Interactive 3D Canvas Showcase card */}
              <div class="lg:col-span-5 h-full">
                <ThreeDShowcase />
              </div>
            </section>

            {/* SECTOR B: INTERACTIVE PRODUCT CATEGORY SHORTCUTS */}
            <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div class="text-center space-y-2 mb-10">
                <span class="text-[10px] font-mono text-gold-400 uppercase tracking-[0.25em]">PREMIUM FABRIC DEPARTMENTS</span>
                <h3 class="text-2xl sm:text-3xl font-display font-black tracking-widest text-white">CHOOSE YOUR IDENTITY</h3>
                <div class="w-12 h-0.5 bg-gold-400 mx-auto mt-2" />
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    id: 'Men' as const,
                    title: "MEN'S REPERTOIRE",
                    desc: "Handcrafted linen, classic Italian jackets, and heritage wedding ethnic wear.",
                    image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&q=80&w=600",
                    shortcutTags: ['Shirts', 'Ethnic Wear', 'Jackets']
                  },
                  {
                    id: 'Women' as const,
                    title: "WOMEN'S PARAGON",
                    desc: "Varanasi zari border sarees, chikankari kurtis, and modern high-fashion dresses.",
                    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600",
                    shortcutTags: ['Sarees', 'Kurtis', 'Traditional Wear']
                  },
                  {
                    id: 'Kids' as const,
                    title: "KIDS' CHRONICLE",
                    desc: "Velvet bandhgala suits, petite fairy tulle gowns, and school premium smartwear.",
                    image: "https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?auto=format&fit=crop&q=80&w=600",
                    shortcutTags: ['Boys Wear', 'Girls Wear', 'School Fashion']
                  }
                ].map((cat) => (
                  <div
                    key={cat.id}
                    id={`category-card-${cat.id}`}
                    onClick={() => handleGenderShortcut(cat.id)}
                    class="group relative h-[360px] rounded-2xl overflow-hidden border border-zinc-900 group cursor-pointer shadow-lg hover:border-gold-500/20"
                  >
                    {/* Background zooming image */}
                    <img
                      src={cat.image}
                      alt={cat.title}
                      referrerPolicy="no-referrer"
                      class="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Dark gradient vignette */}
                    <div class="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10 opacity-80" />

                    {/* Meta info bottom */}
                    <div class="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end h-full text-left">
                      <span class="text-[9px] font-mono text-gold-400 uppercase tracking-widest mb-1">BOUTIQUE SECTION</span>
                      <h4 class="text-xl font-display font-bold text-white tracking-wider mb-2">{cat.title}</h4>
                      <p class="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-4">{cat.desc}</p>
                      
                      <div class="flex flex-wrap gap-1.5 pt-1">
                        {cat.shortcutTags.map(tag => (
                          <span key={tag} class="text-[9px] font-mono px-2 py-0.5 bg-black/80 rounded-md border border-white/5 text-zinc-300">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTOR C: SEASONAL BEST-SELLERS GRID */}
            <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 beauty-grid">
              
              <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
                <div class="text-left space-y-1">
                  <span class="text-[10px] font-mono text-gold-400 uppercase tracking-[0.25em]">SEASONAL SELECTION</span>
                  <h3 class="text-2xl sm:text-3xl font-display font-black tracking-widest text-white">THE EXQUISITE BEST-SELLERS</h3>
                </div>
                <button
                  id="view-all-bestsellers-btn"
                  onClick={() => { setActiveTab('Shop'); setSortKey('rating'); }}
                  class="font-mono text-xs text-gold-300 hover:text-white transition-colors uppercase tracking-widest mt-2 sm:mt-0 flex items-center gap-1 cursor-pointer"
                >
                  <span>View Catalogue</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {PRODUCTS.filter(p => p.featured).slice(0, 4).map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onAddToWishlist={handleToggleWishlist}
                    onBuyNow={handleBuyNow}
                    isWishlisted={wishlist.some(w => w.id === product.id)}
                  />
                ))}
              </div>
            </section>

            {/* SECTOR D: WHY CHOOSE US CUSTOM STATISTICS */}
            <section class="w-full bg-[#050505] border-y border-zinc-900 py-12">
              <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="text-center space-y-2 mb-10">
                  <span class="text-[10px] font-mono text-gold-400 uppercase tracking-[0.25em]">CRAFT INTEGRITY METRICS</span>
                  <h3 class="text-2xl sm:text-3xl font-display font-black tracking-widest text-white">WHY CHOOSE MS FASHION SHOP</h3>
                  <div class="w-12 h-0.5 bg-gold-400 mx-auto mt-2" />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[
                    {
                      title: 'Premium Quality Fabrics',
                      desc: 'From pure heritage Varanasi zari-border silk sarees to custom-stitch Egyptian cotton shirts, we never compromise on textiles layout.',
                      icon: Sparkles
                    },
                    {
                      title: 'Latest Fashion Trends',
                      desc: 'Catalog elements refreshed weekly to match world trends seen across Zara, H&M, and Nykaa designs with local flavor.',
                      icon: ThumbsUp
                    },
                    {
                      title: 'Affordable Pricing Tag',
                      desc: 'Enjoy authentic premium drapes, bridal ethnic wear, and luxury clothing at honest prices directly sourced by MS team.',
                      icon: BadgePercent
                    },
                    {
                      title: 'Secure Payments Mode',
                      desc: 'Support UPI (GPay, PhonePe, Paytm), safe Credit/Debit checkout grids, and Cash on Delivery approved in Bilaspur.',
                      icon: ShieldCheck
                    },
                    {
                      title: 'Fast Courier Dispatch',
                      desc: 'Rapid deliveries to Bilaspur and Naya Raipur doorstep inside 24 hours, express postal dispatch across other Indian states.',
                      icon: Truck
                    },
                    {
                      title: 'Absolute Happy Trust',
                      desc: 'Our showroom has served thousands of families near Shanichari Bazar with premium fabrics design for generations.',
                      icon: User
                    }
                  ].map((feat, i) => {
                    const Icon = feat.icon;
                    return (
                      <div
                        key={i}
                        id={`why-us-card-${i}`}
                        class="p-5 rounded-2xl bg-zinc-950 border border-zinc-900 flex gap-4 transition-transform duration-300 hover:-translate-y-1 text-left"
                      >
                        <div class="p-3.5 rounded-xl bg-gold-500/10 text-gold-400 h-fit">
                          <Icon className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                          <h4 class="text-sm font-bold tracking-wider text-white uppercase mb-1.5">{feat.title}</h4>
                          <p class="text-xs text-zinc-400 leading-relaxed font-sans">{feat.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* SECTOR E: LOCAL GOOGLE REVIEWS SECTION */}
            <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div class="text-center space-y-2 mb-10">
                <span class="text-[10px] font-mono text-gold-400 uppercase tracking-[0.25em]">COMMUNITY REPUTATION REPORTS</span>
                <h3 class="text-2xl sm:text-3xl font-display font-black tracking-widest text-white">RATED BY HAPPY CUSTOMERS IN BILASPUR</h3>
                <div class="w-12 h-0.5 bg-gold-400 mx-auto mt-2" />
              </div>

              {/* Google ratings banner badge */}
              <div class="flex flex-col sm:flex-row items-center justify-center gap-4 py-6 bg-zinc-950 border border-zinc-900 rounded-2xl p-6 max-w-lg mx-auto mb-10">
                <div class="text-center sm:text-left">
                  <div class="text-4xl font-extrabold text-white font-mono flex items-center justify-center sm:justify-start gap-1">
                    <span>4.9</span>
                    <span class="text-xl text-zinc-400">/ 5.0</span>
                  </div>
                  <div class="text-[10px] font-mono tracking-widest text-[#9ca3af] uppercase mt-1">Verified Google Seller rating</div>
                </div>

                <div class="h-px sm:h-12 w-12 sm:w-px bg-zinc-800" />

                <div class="text-center sm:text-left">
                  <div class="flex justify-center sm:justify-start text-amber-400 gap-1">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} class="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <div class="text-[10px] text-zinc-500 font-mono uppercase mt-1">Based on 1,480+ local reviews near Jawli Pool</div>
                </div>
              </div>

              {/* Grid feedback items */}
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                {REVIEWS.map((rev) => (
                  <div
                    key={rev.id}
                    id={`review-box-${rev.id}`}
                    class="p-6 rounded-2xl bg-zinc-950 border border-zinc-900 flex flex-col justify-between"
                  >
                    <div>
                      <div class="flex justify-between items-start mb-3">
                        <div>
                          <h4 class="text-xs font-bold text-white tracking-wider font-sans">{rev.author}</h4>
                          <span class="text-[10px] text-zinc-500 font-mono block">{rev.location} &bull; {rev.date}</span>
                        </div>
                        <div class="flex text-amber-400 gap-0.5">
                          {[1, 2, 3, 4, 5].map((starIdx) => (
                            <Star key={starIdx} class="w-3 h-3 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      </div>
                      <p class="text-xs text-zinc-400 leading-relaxed font-sans">{rev.text}</p>
                    </div>

                    <div class="pt-4 border-t border-zinc-900/60 mt-4 flex items-center justify-between text-[10px] font-mono text-emerald-400">
                      <span>✓ VERIFIED BILASPUR CUSTOMER</span>
                      <span class="text-zinc-600">G-Review Token</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>
        )}

        {/* VIEW B: PREMIUM DIRECT CATALOG SHOP VIEW */}
        {activeTab === 'Shop' && (
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
            
            <div class="mb-8 space-y-1">
              <span class="text-[10px] font-mono text-gold-400 uppercase tracking-[0.2em]">BOUTIQUE DIRECTORY</span>
              <h2 class="text-3xl font-display font-black tracking-widest text-white uppercase">PREMIUM CLOTHES ARCHIVE</h2>
              <p class="text-xs text-zinc-500">Filter through our luxury catalog designed for elite tastes in Bilaspur.</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Product Filtering sidebar */}
              <div class="space-y-6 lg:border-r lg:border-zinc-900 lg:pr-8 h-fit">
                
                {/* Search in Side bar */}
                <div>
                  <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">Search Catalog</label>
                  <div class="relative">
                    <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      id="shop-search-bar"
                      placeholder="Type shirts, sarees..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      class="w-full bg-black border border-zinc-850 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white outline-none placeholder-zinc-700 focus:border-gold-500/40 font-mono"
                    />
                  </div>
                </div>

                {/* Gender Category Filter */}
                <div>
                  <label class="block text-[10px] font-mono uppercase tracking-widest text-[#9ca3af] mb-2.5">Gender Segment</label>
                  <div class="flex flex-col gap-1.5 font-mono text-xs">
                    {(['All', 'Men', 'Women', 'Kids'] as const).map((genderOption) => (
                      <button
                        key={genderOption}
                        id={`dept-filter-${genderOption}`}
                        onClick={() => {
                          setGenderFilter(genderOption);
                          setSubcategoryFilter('All');
                        }}
                        class={`w-full py-2 px-3 rounded-lg text-left border transition-all flex justify-between items-center ${
                          genderFilter === genderOption
                            ? 'bg-gold-500/10 border-gold-400/40 text-gold-300 font-bold'
                            : 'bg-black/30 border-transparent text-zinc-400 hover:text-white hover:bg-zinc-900/4'
                        }`}
                      >
                        <span>{genderOption === 'All' ? 'All Departments' : `${genderOption} Fashion`}</span>
                        <span class="text-[10px] text-zinc-600 bg-black px-2 py-0.5 rounded-full">
                          {genderOption === 'All' 
                            ? PRODUCTS.length 
                            : PRODUCTS.filter(p => p.category === genderOption).length}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sub-category Filter */}
                <div>
                  <label class="block text-[10px] font-mono uppercase tracking-widest text-[#9ca3af] mb-2.5">Style Element</label>
                  <div class="flex flex-wrap gap-2">
                    {currentCategoryOptions.map((subcatOption) => (
                      <button
                        key={subcatOption}
                        id={`sub-filter-${subcatOption}`}
                        onClick={() => setSubcategoryFilter(subcatOption)}
                        class={`py-1.5 px-3 rounded-lg text-xs font-mono border transition-all ${
                          subcategoryFilter === subcatOption
                            ? 'bg-white text-black font-extrabold border-white'
                            : 'bg-black/50 border-zinc-850 text-zinc-400 hover:text-white hover:border-zinc-700'
                        }`}
                      >
                        {subcatOption}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range Filter Slider */}
                <div>
                  <div class="flex justify-between items-center mb-1.5">
                    <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400">Price ceiling</label>
                    <span class="text-xs font-bold text-gold-300 font-mono">Under ₹{priceRange}</span>
                  </div>
                  <input
                    type="range"
                    id="shop-price-slider"
                    min="500"
                    max="15000"
                    step="500"
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    class="w-full accent-gold-400 bg-zinc-900 h-1.5 rounded-full cursor-pointer"
                  />
                  <div class="flex justify-between text-[9px] font-mono text-zinc-600 mt-1">
                    <span>₹500</span>
                    <span>₹15,000</span>
                  </div>
                </div>

                {/* Sort selector */}
                <div>
                  <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-2">Sorting Order</label>
                  <select
                    id="shop-sort-dropdown"
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as any)}
                    class="w-full bg-black border border-zinc-850 focus:border-gold-500/50 rounded-xl px-3 py-2.5 text-xs text-white font-mono outline-none"
                  >
                    <option value="default">Default curation</option>
                    <option value="priceLowHigh">Price: Low to High</option>
                    <option value="priceHighLow">Price: High to Low</option>
                    <option value="rating">Reviews Rating Rank</option>
                  </select>
                </div>

                {/* Active Filter Clear shortcut */}
                {(searchQuery || genderFilter !== 'All' || subcategoryFilter !== 'All' || priceRange < 15000) && (
                  <button
                    id="btn-clear-all-filters"
                    onClick={() => {
                      setSearchQuery('');
                      setGenderFilter('All');
                      setSubcategoryFilter('All');
                      setPriceRange(15000);
                      setSortKey('default');
                    }}
                    class="w-full py-2 rounded-xl text-center border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all font-mono text-[10px] uppercase tracking-wider cursor-pointer"
                  >
                    Clear active filters
                  </button>
                )}

              </div>

              {/* Product grid results */}
              <div class="lg:col-span-3">
                <div class="flex justify-between items-center pb-4 border-b border-zinc-900 mb-6 text-xs text-zinc-500 font-mono">
                  <span>FOUND {filteredProducts.length} PREMIUM WARDROBE ELEMENTS</span>
                  <div class="flex gap-2.5">
                    {genderFilter !== 'All' && <span class="text-gold-300">GEN: {genderFilter}</span>}
                    {subcategoryFilter !== 'All' && <span class="text-gold-300">STYLE: {subcategoryFilter}</span>}
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div class="py-20 text-center text-zinc-500">
                    <Search class="w-12 h-12 text-zinc-850 mx-auto mb-4 animate-pulse" />
                    <h4 class="text-base font-display font-medium text-zinc-400 mb-1">No matching clothes found</h4>
                    <p class="text-xs text-zinc-600 max-w-sm mx-auto">
                      Try relaxing your price filters slider or erasing your custom keyboard query values.
                    </p>
                  </div>
                ) : (
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={handleAddToCart}
                        onAddToWishlist={handleToggleWishlist}
                        onBuyNow={handleBuyNow}
                        isWishlisted={wishlist.some(w => w.id === product.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* VIEW C: ATTRACTIVE SPECIAL OFFER VIP COUPONS */}
        {activeTab === 'Offers' && (
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
            
            <div class="mb-8 space-y-1 text-center">
              <span class="text-[10px] font-mono text-gold-400 uppercase tracking-[0.2em]">LOYALTY BOUNTIES</span>
              <h2 class="text-3xl font-display font-black tracking-widest text-white uppercase sm:text-4xl text-center">ACTIVE ANNIVERSARY DEALS</h2>
              <p class="text-xs text-zinc-500 max-w-md mx-auto text-center">Redeem these pre-approved vouchers inside the wardrobe checkout drawer to score direct invoice markdowns.</p>
              <div class="w-12 h-0.5 bg-gold-400 mx-auto mt-2" />
            </div>

            {/* Coupons visual grid layout */}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto pb-8">
              {COUPONS.map((coupon, idx) => (
                <div
                  key={coupon.code}
                  id={`coupon-card-${idx}`}
                  class="luxury-glass p-6 rounded-2xl border border-zinc-900 relative overflow-hidden group hover:border-gold-400/40 transition-all text-left flex flex-col justify-between"
                >
                  {/* Decorative stamp punch lines on edges */}
                  <div class="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#030303] rounded-full border border-zinc-900" />
                  <div class="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#030303] rounded-full border border-zinc-900" />

                  <div>
                    <div class="flex justify-between items-start mb-4">
                      <span class="px-2.5 py-1 text-[8px] font-mono bg-gold-500/15 text-gold-300 font-extrabold rounded">
                        VIP PASS
                      </span>
                      <span class="text-xs text-zinc-500 font-mono">INDIAN REGION</span>
                    </div>

                    <h3 class="text-3xl font-mono font-black text-white tracking-wider mb-1">
                      {coupon.discountType === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`} <span class="text-base text-zinc-400">OFF</span>
                    </h3>
                    <p class="text-xs text-zinc-400 leading-relaxed font-sans mb-6">{coupon.description}</p>
                  </div>

                  {/* Coupon activation panel */}
                  <div class="pt-4 border-t border-zinc-900/60 mt-6 flex justify-between items-center">
                    <div>
                      <span class="text-[9px] text-zinc-500 font-mono block">VOUCHER CODE</span>
                      <span class="text-sm font-mono font-extrabold tracking-widest text-gold-300">{coupon.code}</span>
                    </div>

                    <button
                      id={`copy-coupon-${coupon.code}`}
                      onClick={() => {
                        navigator.clipboard.writeText(coupon.code);
                        triggerToast(`Code ${coupon.code} copied! Paste at checkout drawer.`);
                      }}
                      class="px-3.5 py-2 bg-white text-black hover:bg-gold-400 transition-all text-[10px] font-mono font-extrabold rounded-lg uppercase cursor-pointer"
                    >
                      Copy code
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Special Promo highlights box */}
            <div class="max-w-4xl mx-auto luxury-glass-gold p-8 rounded-2xl text-center relative overflow-hidden border border-gold-400/15">
              <span class="inline-block px-3 py-1 bg-gold-400 text-black text-[9px] font-mono font-black rounded-md uppercase mb-4 tracking-widest animate-pulse">
                LIMITED BOUTIQUE DEAL
              </span>
              <h3 class="text-2xl font-display font-medium text-white mb-2 uppercase">BUY 2 GET 1 EXQUISITE BONUS</h3>
              <p class="text-xs text-zinc-400 leading-relaxed max-w-xl mx-auto mb-6 font-sans">
                Elevate your family styling needs this weekend. Purchase any two premium catalog drapes or tuxedo items and claim a custom select casual wear element completely free! Checked out from our Shanichari Bazar counter room.
              </p>
              <button
                id="offers-shop-shortcut"
                onClick={() => { setActiveTab('Shop'); setGenderFilter('All'); }}
                class="px-6 py-3 rounded-lg bg-white text-black hover:bg-gold-400 transition-all font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-md"
              >
                <span>Browse qualifying apparel</span>
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
            </div>

          </div>
        )}

        {/* VIEW D: SECURE LOGISTICS ORDER TRACKER VIEW */}
        {activeTab === 'OrderTracking' && (
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <OrderTracker placedOrders={placedOrders} />
          </div>
        )}

        {/* VIEW E: CONTACT & GOOGLE MAP INFRASTRUCTURE VIEW */}
        {activeTab === 'Contact' && (
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <ContactSection />
          </div>
        )}

      </main>

      {/* FOOTER AREA */}
      <footer class="bg-zinc-950 border-t border-zinc-900 py-12 z-10 text-left relative mt-auto">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1 Brand Pitch */}
          <div class="space-y-4">
            <h4 class="text-lg font-display font-black tracking-widest text-white uppercase">MS FASHION</h4>
            <p class="text-xs text-[#9ca3af] leading-relaxed">
              Premium multi-crore apparel outlet located in Shanichari Bazar, Juna Bilaspur, Chhattisgarh. Redefining modern trends with rich heritage and elegant design.
            </p>
            <div class="flex items-center gap-2.5 pt-1 text-[#9ca3af]">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="p-2 bg-zinc-900 rounded-lg hover:text-white transition-colors" title="Instagram Link">
                <Instagram class="w-4 h-4" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="p-2 bg-zinc-900 rounded-lg hover:text-white transition-colors" title="Facebook Link">
                <Facebook class="w-4 h-4" />
              </a>
              <a href="https://wa.me/917067148674" target="_blank" rel="noopener noreferrer" class="p-2 bg-[#22c55e]/10 text-[#22c55e] rounded-lg hover:bg-[#22c55e]/20 transition-all" title="WhatsApp styled hotline">
                <MessageSquare class="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2 Explore Shortcuts */}
          <div class="space-y-4">
            <h5 class="text-xs font-mono font-bold uppercase tracking-widest text-white">SHOP CATALOGS</h5>
            <ul class="space-y-2 text-xs text-zinc-400">
              <li>
                <button id="footer-link-men" onClick={() => handleGenderShortcut('Men')} class="hover:text-gold-300 transition-colors cursor-pointer">
                  Men Wardrobe Repertoire
                </button>
              </li>
              <li>
                <button id="footer-link-women" onClick={() => handleGenderShortcut('Women')} class="hover:text-gold-300 transition-colors cursor-pointer">
                  Women Saree & Kurti Paragon
                </button>
              </li>
              <li>
                <button id="footer-link-kids" onClick={() => handleGenderShortcut('Kids')} class="hover:text-gold-300 transition-colors cursor-pointer">
                  Kids Celebration Suits
                </button>
              </li>
              <li>
                <button id="footer-link-new-arrival" onClick={() => { setActiveTab('Shop'); setSortKey('default'); }} class="hover:text-gold-300 transition-colors cursor-pointer">
                  Weekly New Arrivals
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3 Policies / Support */}
          <div class="space-y-4">
            <h5 class="text-xs font-mono font-bold uppercase tracking-widest text-white">CUSTOMER RIGHTS</h5>
            <ul class="space-y-2 text-xs text-zinc-400">
              <li>
                <button id="footer-help-tracker" onClick={() => setActiveTab('OrderTracking')} class="hover:text-gold-300 transition-colors cursor-pointer">
                  Logistics Tracking Portal
                </button>
              </li>
              <li>
                <a href="#about" class="hover:text-gold-300 transition-colors">Term &amp; Conditions</a>
              </li>
              <li>
                <a href="#about" class="hover:text-gold-300 transition-colors">Privacy Policy statement</a>
              </li>
              <li>
                <a href="#about" class="hover:text-gold-300 transition-colors">Exchange &amp; Refund Policy</a>
              </li>
            </ul>
          </div>

          {/* Col 4 Logistics Info */}
          <div class="space-y-4">
            <h5 class="text-xs font-mono font-bold uppercase tracking-widest text-white">ATELIER CORNER</h5>
            <div class="space-y-2.5 text-xs text-zinc-400">
              <div class="flex items-start gap-2">
                <MapPin class="w-4 h-4 text-gold-400 mt-0.5 flex-shrink-0" />
                <span class="leading-relaxed">Juna Rd, Shanichari Bazar, Juna, Bilaspur, CG 495001</span>
              </div>
              <div class="flex items-center gap-2">
                <Phone class="w-4 h-4 text-gold-400 flex-shrink-0" />
                <span class="font-mono text-gold-300">+91 70671 48674</span>
              </div>
              <div class="flex items-start gap-2 text-[10px] text-zinc-500 font-mono bg-black p-2.5 rounded-lg border border-zinc-900">
                <Info className="w-4 h-4 text-gold-500 flex-shrink-0 mt-0.5" />
                <span>Showroom Open: 10:30 AM to 09:30 PM (All Days)</span>
              </div>
            </div>
          </div>

        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-zinc-900 text-center text-[10px] font-mono text-zinc-600 uppercase tracking-widest">
          <span>&copy; {new Date().getFullYear()} MS Fashion Shop. All rights reserved. Craft premium luxury apparel showroom in Bilaspur, India.</span>
        </div>
      </footer>

      {/* CORE MODAL A: CUSTOMER PROFILE ACCORDION SCREEN */}
      <AnimatePresence>
        {isAccountOpen && (
          <div class="fixed inset-0 z-55 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAccountOpen(false)}
              class="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />

            {/* Profile modal box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              class="relative w-full max-w-md bg-zinc-950 border border-zinc-850 rounded-2xl p-6 text-white text-left z-10 shadow-2xl overflow-hidden"
            >
              <button
                id="close-account-modal-btn"
                onClick={() => setIsAccountOpen(false)}
                class="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white rounded-full bg-white/5"
                title="Close Profile"
              >
                <X class="w-5 h-5" />
              </button>

              <span class="text-[9px] font-mono text-gold-400 tracking-[0.25em] uppercase">MEMBER SPACE</span>
              <h3 class="text-xl font-display font-medium text-white mb-4 mt-0.5">YOUR BOUTIQUE PROFILE</h3>

              <div class="space-y-4">
                {/* Simulated profile card info */}
                <div class="flex items-center gap-3.5 p-4 bg-zinc-900 rounded-xl border border-zinc-850">
                  <div class="w-12 h-12 rounded-full bg-gradient-to-tr from-gold-500 to-amber-600 flex items-center justify-center text-black font-extrabold text-lg">
                    MS
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-white leading-tight">Guest Patron</h4>
                    <span class="text-[10px] font-mono text-zinc-500">BILASPUR ZONE ACTIVE</span>
                  </div>
                </div>

                {/* Placed orders tracking quick widget */}
                <div>
                  <h4 class="text-xs font-mono uppercase tracking-widest text-[#9ca3af] mb-2 font-bold">YOUR PLACED ORDERS ({placedOrders.length})</h4>
                  {placedOrders.length === 0 ? (
                    <div class="p-4 bg-black rounded-xl text-center text-zinc-600 text-xs border border-zinc-900">
                      No order found on current device memory. Place an order in your attire bag to trace history.
                    </div>
                  ) : (
                    <div class="space-y-2 max-h-[140px] overflow-y-auto custom-scrollbar">
                      {placedOrders.map((ord) => (
                        <div
                          key={ord.id}
                          id={`profile-order-row-${ord.id}`}
                          onClick={() => {
                            setActiveTab('OrderTracking');
                            setIsAccountOpen(false);
                          }}
                          class="p-2.5 bg-zinc-900 border border-zinc-800 hover:border-gold-500/40 rounded-lg flex justify-between items-center cursor-pointer transition-colors"
                        >
                          <div>
                            <span class="text-[10px] font-mono font-bold text-gold-300">ID: {ord.id}</span>
                            <span class="text-[9px] text-zinc-500 block">{ord.date}</span>
                          </div>

                          <div class="text-right">
                            <span class="text-xs font-mono font-bold text-white block">₹{ord.total}</span>
                            <span class="text-[9px] text-emerald-400 font-mono uppercase tracking-wider">{ord.orderStatus}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <p class="text-[10px] text-zinc-500 text-center font-mono py-1">
                  Customer account credentials managed via phone number during secure express checkouts.
                </p>

                <button
                  id="profile-close-btn-bottom"
                  onClick={() => setIsAccountOpen(false)}
                  class="w-full py-3 bg-white hover:bg-gold-400 text-black font-mono font-extrabold text-xs uppercase rounded-xl tracking-wider transition-colors cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CORE SYSTEM DRAWERS COUPLING (CART AND WISHLIST) */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        onRemoveFromWishlist={handleToggleWishlist}
        onMoveToCart={handleAddToCart}
      />

    </div>
  );
}
