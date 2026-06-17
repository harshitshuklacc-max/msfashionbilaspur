import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Phone, MessageSquare, Send, Sparkles, CheckCircle, Navigation } from 'lucide-react';

export default function ContactSection() {
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [isSubmitSuccess, setIsSubmitSuccess] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formMessage) return;

    // Simulate elite submission success
    setIsSubmitSuccess(true);
    setTimeout(() => {
      setIsSubmitSuccess(false);
      // Reset
      setFormName('');
      setFormEmail('');
      setFormPhone('');
      setFormMessage('');
    }, 4000);
  };

  return (
    <div id="contact-boutique-node" class="relative w-full">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Left Side: Contact details, call links, and high-style interactive map */}
        <div class="space-y-6 flex flex-col justify-between">
          <div class="space-y-4">
            <span class="inline-block px-3 py-1 text-[10px] font-mono tracking-widest uppercase bg-gold-500/10 text-gold-400 rounded-full">
              BILASPUR ATELIER & STORE
            </span>
            <h3 class="text-3xl font-display font-bold text-white tracking-wide">
              VISIT MS FASHION SHOP
            </h3>
            <p class="text-xs text-zinc-400 leading-relaxed font-sans max-w-lg">
              Experience the masterwork collections in person. Visit our luxury boutique lounge located in Shanichari Bazar, Juna Bilaspur.
            </p>

            {/* Quick Links cards */}
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Click to Call Card */}
              <a
                href="tel:+917067148674"
                id="contact-call-card"
                class="flex items-start gap-4 p-4 rounded-xl bg-zinc-950 border border-zinc-900 hover:border-gold-500/40 transition-all group"
              >
                <div class="p-3 rounded-lg bg-gold-500/10 text-gold-400 group-hover:bg-gold-500/20 transition-all">
                  <Phone class="w-4 h-4" />
                </div>
                <div>
                  <span class="text-[9px] font-mono text-zinc-500 block">CALL DIRECTLY</span>
                  <span class="text-xs font-semibold text-white tracking-wider font-mono">+91 70671 48674</span>
                  <span class="text-[9px] text-zinc-400 block mt-0.5">Click to make a call</span>
                </div>
              </a>

              {/* Click to WhatsApp Card */}
              <a
                href="https://wa.me/917067148674?text=Hello%20MS%20Fashion%20Shop%20Bilaspur!%20I%20am%20interested%20in%20your%20luxury%20collections."
                target="_blank"
                rel="noopener noreferrer"
                id="contact-whatsapp-card"
                class="flex items-start gap-4 p-4 rounded-xl bg-zinc-950 border border-zinc-900 hover:border-emerald-500/40 transition-all group"
              >
                <div class="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20 transition-all">
                  <MessageSquare class="w-4 h-4" />
                </div>
                <div>
                  <span class="text-[9px] font-mono text-zinc-500 block">WHATSAPP CHAT</span>
                  <span class="text-xs font-semibold text-white tracking-wider font-mono">Boutique Bridge</span>
                  <span class="text-[9px] text-emerald-400 block mt-0.5">Click to chat live</span>
                </div>
              </a>
            </div>

            {/* Structured Address Block */}
            <div class="p-4 bg-zinc-900/40 border border-zinc-850/80 rounded-xl space-y-2.5">
              <div class="flex gap-2.5 items-start text-xs text-zinc-300">
                <MapPin class="w-4 h-4 text-gold-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span class="font-bold text-white block">MS Fashion Shop</span>
                  <span class="leading-relaxed">Jawli Pool, 03, Juna Bilaspur Rd, Shanichari Bazar, Juna, Bilaspur, Chhattisgarh - 495001</span>
                </div>
              </div>
            </div>
          </div>

          {/* Luxury High-Stile Vector Map of Bilaspur, Chhattisgarh Location */}
          <div class="relative w-full h-[220px] bg-[#040404] rounded-2xl border border-zinc-900 overflow-hidden group">
            {/* Ambient radar grid design */}
            <div class="absolute inset-0 bg-radial-gradient from-transparent via-zinc-950 to-zinc-950 opacity-90 pointer-events-none" />
            
            {/* Custom stylized map vector drawing */}
            <svg class="absolute inset-0 w-full h-full opacity-20 pointer-events-none" viewBox="0 0 400 200">
              {/* Rivers / highways decoration */}
              <path d="M 0,100 Q 150,120 200,80 T 400,140" fill="none" stroke="#D09C42" strokeWidth="1" strokeDasharray="5" />
              <path d="M 50,0 Q 80,100 250,110 T 350,200" fill="none" stroke="#333" strokeWidth="2" />
              <path d="M 0,40 Q 200,60 400,20" fill="none" stroke="#222" strokeWidth="1.5" />
              {/* Grid matrix overlay */}
              <line x1="100" y1="0" x2="100" y2="200" stroke="#111" strokeWidth="1" />
              <line x1="200" y1="0" x2="200" y2="200" stroke="#111" strokeWidth="1" />
              <line x1="300" y1="0" x2="300" y2="200" stroke="#111" strokeWidth="1" />
              <line x1="0" y1="100" x2="400" y2="100" stroke="#111" strokeWidth="1" />
            </svg>

            {/* Glowing Map Hotspot Marker pins */}
            <div class="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              {/* Ripple ping rings */}
              <span class="absolute inline-flex h-8 w-8 rounded-full bg-gold-500/20 animate-ping" />
              <span class="absolute inline-flex h-16 w-16 rounded-full bg-gold-400/10 animate-ping [animation-delay:1s]" />
              
              {/* Real pin */}
              <div class="w-4.5 h-4.5 rounded-full bg-gold-400 border border-black flex items-center justify-center shadow-lg shadow-gold-500/50 z-10">
                <div class="w-1.5 h-1.5 rounded-full bg-black" />
              </div>

              {/* Tag bubble */}
              <div class="mt-2.5 px-3 py-1.5 rounded-lg bg-black border border-gold-400/40 text-[10px] text-zinc-100 font-mono tracking-wider shadow-xl backdrop-blur-md whitespace-nowrap z-10 group-hover:scale-105 transition-transform duration-300">
                📌 MS FASHION (JAWLI POOL)
              </div>
            </div>

            {/* Map sidebar status overlay */}
            <div class="absolute bottom-3 left-3 px-2.5 py-1.5 bg-black/85 border border-zinc-850 rounded-lg text-[9px] font-mono text-zinc-400 flex items-center gap-1.5 backdrop-blur-sm z-10">
              <Navigation className="w-2.5 h-2.5 text-gold-400 animate-pulse" />
              <span>LAT: 22.0790° N | JUNA ROAD</span>
            </div>

            {/* Clicking to open actual Google Maps for convenient direct user navigation */}
            <a
              href="https://maps.google.com/?q=Jawli+Pool,+Juna+Bilaspur+Rd,+Shanichari+Bazar,+Juna,+Bilaspur,+Chhattisgarh+495001"
              target="_blank"
              rel="noopener noreferrer"
              class="absolute top-3 right-3 text-[10px] font-mono px-3 py-1.5 bg-gold-500 hover:bg-gold-400 text-black font-bold uppercase rounded-lg transition-all shadow-md tracking-wider flex items-center gap-1 z-10"
            >
              <span>Launch Maps</span>
            </a>
          </div>
        </div>

        {/* Right Side: High-End Contact Form with Glass feedback */}
        <div class="luxury-glass p-6 md:p-8 rounded-2xl border border-zinc-900/60 relative overflow-hidden">
          <div class="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Sparkles class="w-32 h-32 text-gold-400" />
          </div>

          <h4 class="text-xl font-display font-medium text-white mb-2 tracking-wide">
            MESSAGE OUR BOUTIQUE ASSISTANTS
          </h4>
          <p class="text-xs text-zinc-400 font-mono mb-6 leading-relaxed">
            Have a custom premium order sizing requirements or festival queries? Write directly to our boutique stylists in Bilaspur.
          </p>

          <AnimatePresence mode="wait">
            {isSubmitSuccess ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                class="h-[300px] flex flex-col justify-center items-center text-center"
              >
                <div class="w-14 h-14 rounded-full bg-gold-500/10 border border-gold-400/40 flex items-center justify-center text-gold-400 mb-4 animate-bounce">
                  <CheckCircle className="w-7 h-7" />
                </div>
                <h5 class="text-base font-display font-bold text-white mb-2">MESSAGE DISPATCHED</h5>
                <p class="text-xs text-zinc-400 max-w-xs leading-relaxed font-mono">
                  Your styled inquiry sheet has been secured. Our assistants will phone or WhatsApp you within the hour.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleFormSubmit} class="space-y-4">
                <div>
                  <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-505 mb-1.5" htmlFor="contact-name">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="contact-name"
                    required
                    placeholder="E.g. Shashi Dewangan"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    class="w-full bg-black/60 border border-zinc-800 focus:border-gold-500/60 rounded-xl px-4 py-3 text-xs text-white outline-none placeholder-zinc-700 transition-all font-sans"
                  />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-505 mb-1.5" htmlFor="contact-email">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      id="contact-email"
                      placeholder="name@gmail.com"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      class="w-full bg-black/60 border border-zinc-800 focus:border-gold-500/60 rounded-xl px-4 py-3 text-xs text-white outline-none placeholder-zinc-700 transition-all font-sans"
                    />
                  </div>
                  <div>
                    <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-505 mb-1.5" htmlFor="contact-phone">
                      WhatsApp / Phone No *
                    </label>
                    <input
                      type="tel"
                      id="contact-phone"
                      required
                      placeholder="+91 70000 00000"
                      value={formPhone}
                      onChange={(e) => setFormPhone(e.target.value)}
                      class="w-full bg-black/60 border border-zinc-800 focus:border-gold-500/60 rounded-xl px-4 py-3 text-xs text-white outline-none placeholder-zinc-700 transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-[10px] font-mono uppercase tracking-widest text-zinc-505 mb-1.5" htmlFor="contact-message">
                    Describe Your Styling / Custom Request *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder="I want to check matching sizes for the Varanasi Silk Saree, please WhatsApp the pictures of details..."
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    class="w-full bg-black/60 border border-zinc-800 focus:border-gold-500/60 rounded-xl px-4 py-3 text-xs text-white outline-none placeholder-zinc-700 transition-all h-28 max-h-36 font-sans leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  id="submit-contact-form-btn"
                  class="w-full py-3.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-black font-extrabold uppercase font-mono text-xs tracking-widest transition-all gap-1.5 flex items-center justify-center shadow-md shadow-gold-500/5 group"
                >
                  <Send className="w-3.5 h-3.5 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                  <span>Send Stylist inquiry</span>
                </button>
              </form>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
