"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { LogIn, LogOut, ShieldAlert, User, Wallet, Plus } from "lucide-react";

export function Header() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-surfaceBorder bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-4 group">
          <div className="relative w-16 h-16 md:w-20 md:h-20">
            <div className="absolute inset-0 bg-revenant-cyan blur-xl opacity-20 group-hover:opacity-50 transition-opacity" />
            <img src="https://s.fotora.ru/79043ab932fc5eb5.png" alt="Revenant Logo" className="w-full h-full object-contain relative z-10 scale-125" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl md:text-3xl font-black text-white uppercase tracking-widest leading-none">
              Revenant<span className="text-revenant-cyan">Rust</span>
            </span>
            <span className="text-xs text-ghost uppercase tracking-[0.2em] font-bold mt-1">Official Store</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-bold uppercase tracking-wider text-ghost-light hover:text-revenant-cyan transition-colors">Главная</Link>
          <Link href="/shop" className="text-sm font-bold uppercase tracking-wider text-ghost-light hover:text-revenant-cyan transition-colors">Магазин</Link>
          <Link href="/rules" className="text-sm font-bold uppercase tracking-wider text-ghost-light hover:text-revenant-cyan transition-colors">Правила</Link>
        </nav>

        <div className="flex items-center gap-4">
          {status === "loading" ? (
            <div className="w-32 h-10 bg-surface animate-pulse rounded-md" />
          ) : session?.user ? (
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-white">{session.user.name}</span>
                <button 
                  onClick={() => window.dispatchEvent(new CustomEvent('open-topup-modal'))}
                  className="text-xs text-revenant-cyan font-mono flex items-center gap-1 hover:text-white transition-colors group/balance"
                >
                  <Wallet className="w-3 h-3" /> {(session.user as any).balance || 0} ₽
                  <div className="ml-1 p-0.5 bg-revenant-cyan/10 rounded group-hover/balance:bg-revenant-cyan/20 transition-colors">
                    <Plus className="w-2.5 h-2.5" />
                  </div>
                </button>
              </div>
              <div className="relative group">
                <img src={session.user.image || ""} alt="Avatar" className="w-10 h-10 rounded-md border border-surfaceBorder cursor-pointer" />
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-surfaceBorder rounded-md shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-surfaceBorder md:hidden">
                    <span className="block text-sm font-bold text-white">{session.user.name}</span>
                    <span className="block text-xs text-revenant-cyan font-mono">Баланс: {(session.user as any).balance || 0} ₽</span>
                  </div>
                  {(session.user as any).isAdmin && (
                    <Link href="/admin" className="px-4 py-3 text-sm text-ghost-light hover:text-white hover:bg-surfaceBorder flex items-center gap-2 transition-colors">
                      <ShieldAlert className="w-4 h-4 text-revenant-cyan" />
                      Админ Панель
                    </Link>
                  )}
                  <Link href="/profile" className="px-4 py-3 text-sm text-ghost-light hover:text-white hover:bg-surfaceBorder flex items-center gap-2 transition-colors">
                    <User className="w-4 h-4" />
                    Профиль
                  </Link>
                  <button onClick={() => signOut()} className="px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 flex items-center gap-2 transition-colors text-left w-full">
                    <LogOut className="w-4 h-4" />
                    Выйти
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => signIn("steam")}
              className="flex items-center gap-2 bg-surface hover:bg-surfaceBorder border border-surfaceBorder px-5 py-2.5 rounded-md transition-all group"
            >
              <svg className="w-5 h-5 fill-current text-white group-hover:text-revenant-cyan transition-colors" viewBox="0 0 24 24">
                <path d="M11.979 0C5.363 0 0 5.363 0 11.979c0 4.675 2.68 8.718 6.582 10.741l1.83-5.326a4.29 4.29 0 0 1-1.396-3.218c0-2.378 1.928-4.306 4.306-4.306.495 0 .97.086 1.409.24L15.9 6.452A7.852 7.852 0 0 0 11.98 5.2a7.86 7.86 0 0 0-7.85 7.85 7.858 7.858 0 0 0 2.215 5.56l-1.925 5.603A11.942 11.942 0 0 1 0 11.979 11.98 11.98 0 0 1 11.98 0c6.615 0 11.979 5.364 11.979 11.98 0 6.615-5.364 11.979-11.979 11.979-1.286 0-2.522-.206-3.69-.585l1.62-4.717c.594.225 1.238.351 1.905.351 2.378 0 4.306-1.928 4.306-4.306 0-2.378-1.928-4.306-4.306-4.306zm-5.46 15.023a2.153 2.153 0 1 0 0-4.306 2.153 2.153 0 0 0 0 4.306zm10.785-5.836a2.153 2.153 0 1 0 0-4.306 2.153 2.153 0 0 0 0 4.306z"/>
              </svg>
              <span className="text-sm font-bold text-white uppercase tracking-wider">Войти</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
