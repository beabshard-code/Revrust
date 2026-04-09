import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Wallet, Clock, History, LogOut, PackageOpen } from "lucide-react";
import SignOutButton from "./SignOutButton";
import PurchaseList from "./PurchaseList";

export default async function ProfilePage() {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { steamId: session.user.steamId },
    include: {
      purchases: {
        orderBy: { createdAt: "desc" },
        include: { item: true },
      }
    }
  });

  if (!user) {
    redirect("/");
  }

  return (
    <div className="container mx-auto px-4 py-12 animate-in fade-in duration-1000">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-12 flex items-center gap-4">
          <div className="w-16 h-16 bg-revenant-cyan/20 rounded-lg flex items-center justify-center border border-revenant-cyan/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <img src={user.avatar || session.user.image} alt="Avatar" className="w-14 h-14 rounded-md" />
          </div>
          Профиль <span className="text-revenant-cyan">Игрока</span>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-surface border border-surfaceBorder rounded-xl p-6 flex flex-col items-center justify-center text-center group hover:border-revenant-cyan/50 transition-all hover:shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0%,transparent_100%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Wallet className="w-10 h-10 text-revenant-cyan mb-4 group-hover:scale-110 transition-transform" />
            <p className="text-ghost uppercase text-xs font-bold tracking-widest mb-1">Баланс</p>
            <p className="text-3xl font-black text-white">{user.balance} ₽</p>
            <button className="mt-4 px-6 py-2 bg-revenant-cyan/10 text-revenant-cyan border border-revenant-cyan/30 rounded hover:bg-revenant-cyan hover:text-revenant-dark transition-all text-sm font-bold uppercase w-full">
              Пополнить
            </button>
          </div>

          <div className="bg-surface border border-surfaceBorder rounded-xl p-6 flex flex-col items-center justify-center text-center group hover:border-purple-500/50 transition-all hover:shadow-[0_0_30px_rgba(168,85,247,0.1)] relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.1)_0%,transparent_100%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <History className="w-10 h-10 text-purple-500 mb-4 group-hover:scale-110 transition-transform" />
            <p className="text-ghost uppercase text-xs font-bold tracking-widest mb-1">Покупок</p>
            <p className="text-3xl font-black text-white">{user.purchases.length}</p>
          </div>

          <div className="bg-surface border border-surfaceBorder rounded-xl p-6 flex flex-col items-center justify-center text-center group hover:border-red-500/50 transition-all hover:shadow-[0_0_30px_rgba(239,68,68,0.1)] relative overflow-hidden">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.1)_0%,transparent_100%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
             <LogOut className="w-10 h-10 text-red-500 mb-4 group-hover:scale-110 transition-transform" />
             <p className="text-ghost uppercase text-xs font-bold tracking-widest mb-1">Управление</p>
             <div className="mt-auto w-full">
                <SignOutButton />
             </div>
          </div>
        </div>

        <div className="bg-surface border border-surfaceBorder rounded-xl p-8">
          <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-6 flex items-center gap-3 border-b border-surfaceBorder pb-4">
            <PackageOpen className="w-6 h-6 text-revenant-cyan" />
            Инвентарь / История покупок
          </h2>
          
          <PurchaseList purchases={user.purchases} />
        </div>
      </div>
    </div>
  );
}