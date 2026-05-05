"use client";

import Link from "next/link";
import { ChevronRight, Server, Shield, Zap } from "lucide-react";
import { FadeIn, ScaleIn, StaggerContainer } from "@/components/Animations";
import toast from "react-hot-toast";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-20">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-background/50 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/50 to-background" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-revenant-cyan/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="container mx-auto px-4 relative z-10 flex flex-col items-center text-center">
          <ScaleIn>
            <div className="relative w-48 h-48 md:w-64 md:h-64 mb-8">
              <div className="absolute inset-0 bg-revenant-cyan blur-3xl opacity-20 animate-pulse" />
              <img 
                src="https://s.fotora.ru/79043ab932fc5eb5.png" 
                alt="Revenant Logo" 
                className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
              />
            </div>
          </ScaleIn>
          
          <FadeIn delay={0.2}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface border border-surfaceBorder mb-6">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs font-bold text-ghost-light uppercase tracking-widest">Сервер онлайн • WipeBlock активен</span>
            </div>
          </FadeIn>

          <FadeIn delay={0.3}>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 uppercase tracking-tighter drop-shadow-lg">
              Revenant <span className="text-transparent bg-clip-text bg-gradient-to-r from-revenant-cyan to-blue-500">Rust</span>
            </h1>
          </FadeIn>
          
          <FadeIn delay={0.4}>
            <p className="text-lg md:text-xl text-ghost-light max-w-2xl mb-12 font-medium leading-relaxed text-balance">
              Погрузись во мрачную атмосферу выживания. Честная игра, мощное железо и уникальные плагины для комфортного геймплея.
            </p>
          </FadeIn>
          
          <FadeIn delay={0.5} direction="down">
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <Link 
                href="/shop" 
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-revenant-cyan text-revenant-dark font-black uppercase tracking-widest rounded-md hover:bg-white transition-all shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.4)]"
              >
                Перейти в магазин <ChevronRight className="w-5 h-5" />
              </Link>
              <div className="w-full sm:w-auto flex items-center justify-between gap-4 px-6 py-4 bg-surface border border-surfaceBorder rounded-md group">
                <span className="text-sm font-mono text-ghost-light group-hover:text-white transition-colors">connect 212.22.93.27:28024</span>
                <button 
                  className="text-revenant-cyan hover:text-white transition-colors"
                  title="Копировать"
                  onClick={() => {
                    navigator.clipboard.writeText("connect 212.22.93.27:28024");
                    toast.success("IP скопирован!");
                  }}
                >
                  <Zap className="w-4 h-4" />
                </button>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FadeIn delay={0.1} direction="up">
              <div className="bg-surface border border-surfaceBorder p-8 rounded-xl hover:border-revenant-cyan/50 transition-colors group h-full">
                <div className="w-14 h-14 bg-background rounded-lg border border-surfaceBorder flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Shield className="w-7 h-7 text-revenant-cyan" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wider">Честный WipeBlock</h3>
                <p className="text-ghost leading-relaxed text-sm">
                  Блокировка топового оружия и взрывчатки в первые дни вайпа. У всех есть шанс развиться и построить базу без страха мгновенного рейда.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.2} direction="up">
              <div className="bg-surface border border-surfaceBorder p-8 rounded-xl hover:border-revenant-cyan/50 transition-colors group h-full">
                <div className="w-14 h-14 bg-background rounded-lg border border-surfaceBorder flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Server className="w-7 h-7 text-revenant-cyan" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wider">Мощное Железо</h3>
                <p className="text-ghost leading-relaxed text-sm">
                  Сервер расположен на высокопроизводительном хостинге. Никаких лагов, высокий FPS и минимальный пинг для комфортной игры.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.3} direction="up">
              <div className="bg-surface border border-surfaceBorder p-8 rounded-xl hover:border-revenant-cyan/50 transition-colors group h-full">
                <div className="w-14 h-14 bg-background rounded-lg border border-surfaceBorder flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Zap className="w-7 h-7 text-revenant-cyan" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wider">Авто-Донат</h3>
                <p className="text-ghost leading-relaxed text-sm">
                  Мгновенная выдача привилегий и ресурсов после оплаты. Полная интеграция с сервером через защищенный RCON протокол.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  );
}
