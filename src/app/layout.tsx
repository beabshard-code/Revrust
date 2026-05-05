import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import ParticlesBackground from "@/components/ParticlesBackground";
import { Toaster } from "react-hot-toast";
import CustomCursor from "@/components/CustomCursor";
import { MessageCircle, Zap } from "lucide-react";
import { PageTransition } from "@/components/Animations";
import TopUpModal from "@/components/TopUpModal";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "RevenantRust | Магазин",
  description: "Официальный магазин сервера RevenantRust",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#0f172a',
              color: '#fff',
              border: '1px solid rgba(6, 182, 212, 0.2)',
            },
            success: {
              iconTheme: {
                primary: '#06b6d4',
                secondary: '#fff',
              },
            },
          }}
        />
        <Providers>
          <CustomCursor />
          <ParticlesBackground />
          <TopUpModal />
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow overflow-x-hidden">
              <PageTransition>
                {children}
              </PageTransition>
            </main>
            <footer className="border-t border-surfaceBorder bg-surface py-12 mt-auto">
              <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                  <div className="flex flex-col items-center md:items-start">
                    <div className="flex items-center gap-4 mb-4">
                      <img src="https://s.fotora.ru/79043ab932fc5eb5.png" alt="Logo" className="w-12 h-12 grayscale opacity-50" />
                      <div>
                        <p className="text-white font-black uppercase tracking-widest text-lg">Revenant<span className="text-revenant-cyan">Rust</span></p>
                        <p className="text-ghost-dark text-xs uppercase font-bold tracking-[0.2em]">Survival evolved</p>
                      </div>
                    </div>
                    <p className="text-ghost-light/40 text-sm max-w-xs text-center md:text-left">
                      Лучший сервер для комфортного выживания. Присоединяйся к нашему сообществу!
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <p className="text-ghost-light text-xs uppercase font-black tracking-widest mb-2">Информация</p>
                    <nav className="flex flex-col items-center gap-3">
                      <a href="/privacy" className="text-sm text-ghost-light/60 hover:text-revenant-cyan transition-colors uppercase tracking-wider font-bold">Политика конфиденциальности</a>
                      <a href="/terms" className="text-sm text-ghost-light/60 hover:text-revenant-cyan transition-colors uppercase tracking-wider font-bold">Пользовательское соглашение</a>
                      <a href="/rules" className="text-sm text-ghost-light/60 hover:text-revenant-cyan transition-colors uppercase tracking-wider font-bold">Правила проекта</a>
                    </nav>
                  </div>

                  <div className="flex flex-col items-center md:items-end gap-4">
                    <p className="text-ghost-light text-xs uppercase font-black tracking-widest mb-2">Наши соцсети</p>
                    <div className="grid grid-cols-2 gap-3 w-full max-w-[300px]">
                      <a 
                        href="https://t.me/RevenantRust" 
                        target="_blank" 
                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-background border border-surfaceBorder rounded-lg text-white hover:border-revenant-cyan/50 hover:text-revenant-cyan transition-all group"
                      >
                        <Zap className="w-4 h-4 text-revenant-cyan" />
                        <span className="text-xs font-bold uppercase tracking-wider">Канал</span>
                      </a>
                      <a 
                        href="https://t.me/RevenantRustBot" 
                        target="_blank" 
                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-background border border-surfaceBorder rounded-lg text-white hover:border-revenant-cyan/50 hover:text-revenant-cyan transition-all group"
                      >
                        <MessageCircle className="w-4 h-4 text-revenant-cyan" />
                        <span className="text-xs font-bold uppercase tracking-wider">Бот</span>
                      </a>
                      <a 
                        href="https://t.me/revenantrustsupport" 
                        target="_blank" 
                        className="col-span-2 flex items-center justify-center gap-2 px-4 py-2.5 bg-background border border-surfaceBorder rounded-lg text-white hover:border-revenant-cyan/50 hover:text-revenant-cyan transition-all group"
                      >
                        <MessageCircle className="w-4 h-4 text-revenant-cyan" />
                        <span className="text-xs font-bold uppercase tracking-wider">Поддержка</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="mt-12 pt-8 border-t border-surfaceBorder/30 flex flex-col items-center text-center">
                  <p className="text-ghost-dark text-[10px] uppercase tracking-[0.3em] font-bold mb-2">&copy; 2026 REVENANT RUST. ALL RIGHTS RESERVED.</p>
                  <p className="text-ghost-dark/40 text-[9px] max-w-lg">
                    RevenantRust не является аффилированным лицом Facepunch Studios Ltd. Все торговые марки принадлежат их владельцам.
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
