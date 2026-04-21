"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wallet, CreditCard, Bitcoin, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";

export default function TopUpModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState<string>("");
  const [method, setMethod] = useState<"SBP" | "CRYPTO">("SBP");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-topup-modal', handleOpen);
    return () => window.removeEventListener('open-topup-modal', handleOpen);
  }, []);

  const handleTopUp = async () => {
    const numAmount = parseFloat(amount);
    if (!amount || isNaN(numAmount) || numAmount < 10) {
      toast.error("Минимальная сумма пополнения 10 ₽");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: numAmount, method }),
      });

      const data = await res.json();
      if (data.url) {
        toast.success("Перенаправление на оплату...");
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Ошибка при создании платежа");
      }
    } catch (error) {
      toast.error("Произошла ошибка");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={() => setIsOpen(false)}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-surface border border-surfaceBorder rounded-2xl w-full max-w-md overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative p-6 border-b border-surfaceBorder bg-background/50">
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-ghost" />
            </button>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-revenant-cyan/10 rounded-xl flex items-center justify-center border border-revenant-cyan/20">
                <Wallet className="w-6 h-6 text-revenant-cyan" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-tight">Пополнение баланса</h2>
                <p className="text-xs text-ghost uppercase tracking-widest font-bold">Мгновенное зачисление</p>
              </div>
            </div>
          </div>

          <div className="p-8 space-y-6">
            {/* Amount Input */}
            <div>
              <label className="text-[10px] text-ghost uppercase font-black tracking-widest block mb-3">Сумма пополнения (₽)</label>
              <div className="relative">
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Введите сумму..."
                  className="w-full bg-background border border-surfaceBorder rounded-xl py-4 pl-6 pr-12 text-xl font-black text-white focus:outline-none focus:border-revenant-cyan transition-all placeholder:text-ghost/30"
                />
                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-revenant-cyan font-black text-xl">₽</span>
              </div>
              <div className="flex gap-2 mt-3">
                {["100", "500", "1000", "5000"].map((val) => (
                  <button 
                    key={val}
                    onClick={() => setAmount(val)}
                    className="flex-1 py-2 bg-surfaceBorder/30 border border-surfaceBorder rounded-lg text-xs font-bold text-ghost hover:text-white hover:border-revenant-cyan transition-all"
                  >
                    +{val}
                  </button>
                ))}
              </div>
            </div>

            {/* Method Selection */}
            <div>
              <label className="text-[10px] text-ghost uppercase font-black tracking-widest block mb-3">Способ оплаты</label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setMethod("SBP")}
                  className={`relative p-4 rounded-xl border transition-all flex flex-col items-center gap-2 group ${
                    method === "SBP" 
                      ? "bg-revenant-cyan/10 border-revenant-cyan shadow-[0_0_20px_rgba(6,182,212,0.1)]" 
                      : "bg-background border-surfaceBorder hover:border-ghost/30"
                  }`}
                >
                  <CreditCard className={`w-6 h-6 ${method === "SBP" ? "text-revenant-cyan" : "text-ghost group-hover:text-white"}`} />
                  <span className={`text-xs font-black uppercase tracking-wider ${method === "SBP" ? "text-white" : "text-ghost"}`}>СБП / Карты</span>
                  {method === "SBP" && <motion.div layoutId="activeMethod" className="absolute -top-1 -right-1 w-3 h-3 bg-revenant-cyan rounded-full" />}
                </button>

                <button 
                  onClick={() => setMethod("CRYPTO")}
                  className={`relative p-4 rounded-xl border transition-all flex flex-col items-center gap-2 group ${
                    method === "CRYPTO" 
                      ? "bg-revenant-cyan/10 border-revenant-cyan shadow-[0_0_20px_rgba(6,182,212,0.1)]" 
                      : "bg-background border-surfaceBorder hover:border-ghost/30"
                  }`}
                >
                  <Bitcoin className={`w-6 h-6 ${method === "CRYPTO" ? "text-revenant-cyan" : "text-ghost group-hover:text-white"}`} />
                  <span className={`text-xs font-black uppercase tracking-wider ${method === "CRYPTO" ? "text-white" : "text-ghost"}`}>Криптовалюта</span>
                  {method === "CRYPTO" && <motion.div layoutId="activeMethod" className="absolute -top-1 -right-1 w-3 h-3 bg-revenant-cyan rounded-full" />}
                </button>
              </div>
            </div>

            {/* Security Info */}
            <div className="flex items-center gap-3 p-4 bg-background/50 border border-surfaceBorder rounded-xl">
              <ShieldCheck className="w-5 h-5 text-revenant-cyan shrink-0" />
              <p className="text-[10px] text-ghost leading-tight uppercase font-bold tracking-wider">
                Все платежи защищены SSL шифрованием и обрабатываются через сертифицированный шлюз.
              </p>
            </div>

            {/* Action Button */}
            <button 
              onClick={handleTopUp}
              disabled={loading || !amount}
              className="w-full py-5 bg-revenant-cyan text-revenant-dark font-black uppercase tracking-[0.2em] rounded-xl hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 group"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  Перейти к оплате
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
