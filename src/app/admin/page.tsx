import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Terminal, Users, ShoppingCart, Activity, ShieldCheck, Database, Zap, Settings, Package } from "lucide-react";
import UserList from "./UserList";
import AddItemForm from "./AddItemForm";
import ItemList from "./ItemList";
import { toggleAdminInfiniteCases } from "./actions";

export default async function AdminPage() {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user?.isAdmin) {
    redirect("/");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  const items = await prisma.item.findMany({
    where: {
      category: {
        not: "Drops"
      }
    },
    orderBy: { createdAt: "desc" },
  });

  const recentPurchases = await prisma.purchase.findMany({
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { user: true, item: true },
  });

  const siteSetting = await prisma.siteSetting.findUnique({
    where: { id: "global" },
  });

  return (
    <div className="container mx-auto px-4 py-12 animate-in fade-in duration-1000">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6 border-b border-revenant-accent/50 pb-8">
        <div>
          <h1 className="text-5xl font-black text-white uppercase tracking-tighter flex items-center gap-4">
            <ShieldCheck className="w-12 h-12 text-revenant-highlight" />
            Админ <span className="text-revenant-highlight">Панель</span>
          </h1>
          <p className="text-ghost-light/50 mt-2 uppercase tracking-[0.2em] text-xs font-bold italic">
            "Высшая власть над призраками"
          </p>
        </div>
        <div className="flex items-center gap-6 bg-revenant-accent/30 p-5 border border-revenant-highlight/20 hover:border-revenant-highlight/50 transition-all group">
          <div className="text-right">
            <p className="text-white font-black uppercase tracking-wider">{session.user.name}</p>
            <p className="text-[10px] text-revenant-highlight uppercase tracking-[0.3em] font-black">
              System Administrator
            </p>
          </div>
          <img 
            src={session.user.image} 
            alt="Admin" 
            className="w-14 h-14 rounded-sm border-2 border-revenant-highlight/30 group-hover:border-revenant-highlight transition-all" 
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-revenant-accent/10 border border-revenant-accent/50 p-6 flex items-center gap-5 hover:bg-revenant-accent/20 transition-all hover:border-revenant-highlight/30 group">
          <div className="p-4 bg-revenant-highlight/10 text-revenant-highlight rounded-sm group-hover:bg-revenant-highlight/20 transition-colors">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-ghost-light/50 text-xs uppercase font-bold tracking-widest">Игроков</p>
            <p className="text-2xl font-black text-white">{users.length}</p>
          </div>
        </div>
        <div className="bg-revenant-accent/10 border border-revenant-accent/50 p-6 flex items-center gap-5 hover:bg-revenant-accent/20 transition-all hover:border-purple-500/30 group">
          <div className="p-4 bg-purple-500/10 text-purple-500 rounded-sm group-hover:bg-purple-500/20 transition-colors">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-ghost-light/50 text-xs uppercase font-bold tracking-widest">Товаров</p>
            <p className="text-2xl font-black text-white">{items.length}</p>
          </div>
        </div>
        <div className="bg-revenant-accent/10 border border-revenant-accent/50 p-6 flex items-center gap-5 hover:bg-revenant-accent/20 transition-all hover:border-green-500/30 group">
          <div className="p-4 bg-green-500/10 text-green-500 rounded-sm group-hover:bg-green-500/20 transition-colors">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <p className="text-ghost-light/50 text-xs uppercase font-bold tracking-widest">Оборот</p>
            <p className="text-2xl font-black text-white">0 ₽</p>
          </div>
        </div>
        <div className="bg-revenant-accent/10 border border-revenant-accent/50 p-6 flex items-center gap-5 hover:bg-revenant-accent/20 transition-all hover:border-orange-500/30 group">
          <div className="p-4 bg-orange-500/10 text-orange-500 rounded-sm group-hover:bg-orange-500/20 transition-colors">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-ghost-light/50 text-xs uppercase font-bold tracking-widest">Сервер</p>
            <p className="text-2xl font-black text-white">Online</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column - Main Management */}
        <section className="lg:col-span-8 space-y-12">
          {/* User Management */}
          <div className="bg-revenant-accent/20 border border-revenant-accent/50 p-8 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-revenant-highlight/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-revenant-highlight/10 transition-all" />
            <h2 className="text-2xl font-black text-white mb-8 uppercase tracking-[0.2em] flex items-center gap-3">
              <Users className="w-6 h-6 text-revenant-highlight" />
              Баланс Игроков
            </h2>
            <UserList initialUsers={users} />
          </div>

          {/* Item Management Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AddItemForm />
            <ItemList initialItems={items} />
          </div>

          {/* Recent Activity */}
          <div className="bg-revenant-accent/20 border border-revenant-accent/50 p-8">
            <h2 className="text-2xl font-black text-white mb-8 uppercase tracking-[0.2em] flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-500" />
              Последние Покупки
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentPurchases.length > 0 ? recentPurchases.map((purchase) => (
                <div key={purchase.id} className="flex items-center justify-between p-4 border-l-2 border-revenant-highlight bg-revenant-blue/20 hover:bg-revenant-blue/30 transition-all">
                  <div className="flex items-center gap-4">
                    <span className="text-ghost-light/40 text-[10px] font-mono italic">{new Date(purchase.createdAt).toLocaleTimeString()}</span>
                    <p className="text-white text-sm">
                      <span className="text-revenant-highlight font-bold">{purchase.user.username}</span> купил <span className="text-white underline">{purchase.item.name}</span>
                    </p>
                  </div>
                  <p className="text-white font-black text-sm">{purchase.amount} ₽</p>
                </div>
              )) : (
                <div className="col-span-2 text-center py-12 border-2 border-dashed border-revenant-accent/50 text-ghost-light/30 uppercase tracking-widest text-xs font-bold">
                  Покупок пока нет... Ожидание душ...
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Column - Sidebar tools */}
        <aside className="lg:col-span-4 space-y-12">
          <div className="bg-revenant-accent/20 border border-revenant-accent/50 p-8">
            <h2 className="text-2xl font-black text-white mb-6 uppercase tracking-[0.2em] flex items-center gap-3">
              <Settings className="w-6 h-6 text-revenant-highlight" />
              Кейсы
            </h2>
            <div className="border border-revenant-accent/50 bg-black/20 p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-white font-black uppercase tracking-wider">Бесконечные кейсы</p>
                  <p className="text-ghost-light/60 text-xs mt-2 leading-relaxed">
                    Снимает кулдаун только для администраторов. Обычные игроки открывают кейс как и раньше.
                  </p>
                </div>
                <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-[0.25em] border ${siteSetting?.adminInfiniteCases ? "border-green-500/40 text-green-400" : "border-red-500/40 text-red-400"}`}>
                  {siteSetting?.adminInfiniteCases ? "Вкл" : "Выкл"}
                </span>
              </div>
              <form action={toggleAdminInfiniteCases}>
                <button className={`w-full px-5 py-4 font-black text-xs uppercase tracking-[0.25em] transition-all ${siteSetting?.adminInfiniteCases ? "bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/20" : "bg-revenant-highlight text-revenant-blue hover:bg-white"}`}>
                  {siteSetting?.adminInfiniteCases ? "Выключить Безлимит" : "Включить Безлимит"}
                </button>
              </form>
            </div>
          </div>

          {/* RCON Console */}
          <div className="bg-revenant-accent/20 border border-revenant-accent/50 p-8 flex flex-col h-full">
            <h2 className="text-2xl font-black text-white mb-8 uppercase tracking-[0.2em] flex items-center gap-3">
              <Terminal className="w-6 h-6 text-green-500" />
              Консоль
            </h2>
            <div className="bg-black/90 p-6 rounded-sm border border-revenant-accent/50 font-mono text-[11px] text-green-400 mb-6 flex-grow min-h-[400px] shadow-inner overflow-y-auto max-h-[500px] custom-scrollbar">
              <p className="text-green-400/50 mb-2">[SYSTEM] Auth protocol initialized...</p>
              <p className="text-green-400/50 mb-2">[SYSTEM] Connecting to 212.22.93.27:28026...</p>
              <p className="text-green-400 mb-2">[SUCCESS] Linked with RevenantRust Core.</p>
              <p className="text-white/70 mb-2">--- Server Info ---</p>
              <p className="text-white/70 mb-2">Host: REVENANT RUST | MAX 3 | WIPEBLOCK</p>
              <p className="text-white/70 mb-2">Uptime: 14h 22m</p>
              <p className="text-white/70 mb-6">Players: 42/100</p>
              <div className="space-y-1">
                <p className="text-blue-400"># status</p>
                <p className="text-ghost-light/50 ml-4">Processing status request...</p>
                <p className="text-blue-400 mt-4"># server.seed</p>
                <p className="text-ghost-light/50 ml-4">1337420</p>
              </div>
              <p className="mt-4 animate-pulse">_</p>
            </div>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="RCON Command..." 
                className="flex-grow bg-black/50 border border-revenant-accent p-4 text-white text-xs font-mono outline-none focus:border-revenant-highlight transition-all"
              />
              <button className="px-6 py-4 bg-revenant-highlight text-revenant-blue font-black text-xs uppercase hover:bg-white transition-all">
                Run
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

