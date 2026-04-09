"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function SignOutButton() {
  return (
    <button 
      onClick={() => signOut({ callbackUrl: "/" })}
      className="w-full px-6 py-2 bg-red-500/10 text-red-500 border border-red-500/30 rounded hover:bg-red-500 hover:text-white transition-all text-sm font-bold uppercase flex items-center justify-center gap-2"
    >
      <LogOut className="w-4 h-4" />
      Выйти
    </button>
  );
}