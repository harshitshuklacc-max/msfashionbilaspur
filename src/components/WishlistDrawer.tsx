import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { Product } from '../types';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlist: Product[];
  onRemoveFromWishlist: (product: Product) => void;
  onMoveToCart: (product: Product, size: string) => void;
}

export default function WishlistDrawer({
  isOpen,
  onClose,
  wishlist,
  onRemoveFromWishlist,
  onMoveToCart,
}: WishlistDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div class="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            class="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Sliding panel drawer */}
          <div class="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              class="w-screen max-w-md bg-zinc-950 border-l border-zinc-850 text-white flex flex-col h-full shadow-2xl relative"
            >
              {/* Outer decorative vertical gold strip */}
              <div class="absolute inset-y-0 left-0 w-0.5 bg-gradient-to-b from-amber-500/10 via-transparent to-amber-500/10" />

              {/* Header */}
              <div class="px-6 py-5 border-b border-zinc-900 flex justify-between items-center bg-black/40">
                <div class="flex items-center gap-2">
                  <Heart class="w-5 h-5 text-amber-400 fill-amber-400" />
                  <h2 class="text-lg font-display font-medium tracking-wide">
                    SAVED STYLES ({wishlist.length})
                  </h2>
                </div>
                <button
                  id="close-wishlist-btn"
                  onClick={onClose}
                  class="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                  title="Close"
                >
                  <X class="w-6 h-6" />
                </button>
              </div>

              {/* Items Area */}
              <div class="flex-grow overflow-y-auto custom-scrollbar p-6">
                {wishlist.length === 0 ? (
                  <div class="h-full flex flex-col justify-center items-center text-center text-zinc-500 py-10">
                    <Heart class="w-16 h-16 text-zinc-800 mb-4 animate-pulse" />
                    <h3 class="text-base font-medium text-zinc-400 mb-1">Your saved styles list is empty</h3>
                    <p class="text-xs text-zinc-600 max-w-xs mb-6">
                      Tap the heart icon on any premium item while searching our custom categories.
                    </p>
                    <button
                      id="wishlist-empty-btn"
                      onClick={onClose}
                      class="px-5 py-2.5 rounded-full border border-zinc-800 text-xs font-mono tracking-wider hover:border-gold-400 hover:text-gold-400 transition-all uppercase"
                    >
                      Browse Boutique
                    </button>
                  </div>
                ) : (
                  <div class="space-y-4">
                    {wishlist.map((product) => (
                      <div
                        key={product.id}
                        id={`wishlist-item-${product.id}`}
                        class="flex gap-4 p-3 bg-zinc-900/40 border border-zinc-850/80 rounded-xl hover:border-zinc-800 transition-all"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          class="w-16 h-20 object-cover object-top rounded-lg bg-zinc-805 flex-shrink-0"
                        />
                        <div class="flex-grow flex flex-col justify-between">
                          <div>
                            <div class="flex justify-between items-start">
                              <h4 class="text-xs font-medium text-white line-clamp-1 pr-2">
                                {product.name}
                              </h4>
                              <button
                                id={`remove-wishlist-item-${product.id}`}
                                onClick={() => onRemoveFromWishlist(product)}
                                class="text-zinc-500 hover:text-red-400 transition-all"
                                title="Remove item"
                              >
                                <Trash2 class="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div class="flex gap-2 items-center text-[10px] text-zinc-500 font-mono mt-0.5 animate-pulse">
                              <span>CATEGORY: <strong class="text-zinc-400">{product.subcategory}</strong></span>
                              <span>•</span>
                              <span>₹{product.price}</span>
                            </div>
                          </div>

                          <div class="flex justify-between items-center mt-3">
                            <span class="text-xs font-bold text-white font-mono">
                              ₹{product.price}
                            </span>

                            <button
                              id={`wishlist-move-cart-${product.id}`}
                              onClick={() => {
                                onMoveToCart(product, 'M');
                                onRemoveFromWishlist(product);
                              }}
                              class="px-3 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-extrabold uppercase font-mono text-[9px] tracking-wider transition-all flex items-center gap-1"
                            >
                              <ShoppingCart class="w-3 h-3" />
                              <span>Attire Bag</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Back to catalog CTA */}
              <div class="p-6 bg-[#070707] border-t border-zinc-900/60 text-center">
                <p class="text-[10px] text-zinc-500 font-mono mb-3">
                  STOCKS MAY RUN OUT FAST—REPLACE SOON FOR SECURE DELIVERIES
                </p>
                <button
                  id="wishlist-drawer-close-bottom"
                  onClick={onClose}
                  class="w-full py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-gold-500 hover:bg-gold-500/5 text-zinc-300 hover:text-gold-200 transition-all font-mono text-xs uppercase"
                >
                  Return to Boutique
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
