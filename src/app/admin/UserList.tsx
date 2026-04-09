"use client";

import { useState } from "react";
import { updateBalance } from "./actions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Search, Plus, Minus, Loader2 } from "lucide-react";

export default function UserList({ initialUsers }: { initialUsers: any[] }) {
  const router = useRouter();
  const [steamId, setSteamId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState<"add" | "sub" | null>(null);

  const handleUpdateBalance = async (type: "add" | "sub") => {
    if (!steamId.trim()) {
      toast.error("Введите Steam ID");
      return;
    }
    
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Введите корректную сумму");
      return;
    }

    const finalAmount = type === "add" ? parsedAmount : -parsedAmount;

    setLoading(type);
    try {
      const result = await updateBalance(steamId.trim(), finalAmount);
      if (result.success) {
        toast.success(`Баланс успешно ${type === "add" ? "пополнен" : "списан"} на ${parsedAmount} ₽`);
        setSteamId("");
        setAmount("");
        router.refresh();
      } else {
        toast.error(result.error || "Не удалось обновить баланс");
      }
    } catch (error) {
      toast.error("Произошла ошибка при обновлении баланса");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="bg-background border border-surfaceBorder rounded-xl p-6">
      <div className="mb-6">
        <p className="text-ghost text-sm mb-6">
          Введите Steam ID игрока и сумму для управления его балансом на сайте.
        </p>
      </div>

      <div className="space-y-6">
        {/* Steam ID Input */}
        <div>
          <label className="block text-xs font-bold text-ghost uppercase tracking-widest mb-2">Steam ID Игрока</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-ghost" />
            </div>
            <input
              type="text"
              value={steamId}
              onChange={(e) => setSteamId(e.target.value)}
              placeholder="7656119..."
              className="block w-full pl-11 pr-4 py-3 bg-surface border border-surfaceBorder rounded-lg text-white placeholder-ghost focus:ring-2 focus:ring-revenant-cyan focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-bold text-ghost uppercase tracking-widest mb-2">Сумма (₽)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-revenant-cyan font-bold text-lg">₽</span>
            </div>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="block w-full pl-11 pr-4 py-3 bg-surface border border-surfaceBorder rounded-lg text-white placeholder-ghost focus:ring-2 focus:ring-revenant-cyan focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            onClick={() => handleUpdateBalance("add")}
            disabled={!!loading}
            className="flex-1 flex items-center justify-center gap-2 bg-green-500/10 text-green-500 border border-green-500/30 hover:bg-green-500 hover:text-white py-3 rounded-lg font-bold uppercase tracking-wider transition-all disabled:opacity-50"
          >
            {loading === "add" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            Выдать
          </button>
          
          <button
            onClick={() => handleUpdateBalance("sub")}
            disabled={!!loading}
            className="flex-1 flex items-center justify-center gap-2 bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white py-3 rounded-lg font-bold uppercase tracking-wider transition-all disabled:opacity-50"
          >
            {loading === "sub" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Minus className="w-5 h-5" />}
            Забрать
          </button>
        </div>
      </div>
    </div>
  );
}
