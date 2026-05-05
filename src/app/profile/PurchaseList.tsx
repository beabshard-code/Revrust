"use client";

import React, { useState } from "react";
import { claimItem } from "@/app/shop/actions";
import toast from "react-hot-toast";
import { Loader2, PackageOpen } from "lucide-react";

export default function PurchaseList({ purchases }: { purchases: any[] }) {
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);

  const handleClaim = async (purchaseId: string) => {
    setClaimingId(purchaseId);
    try {
      const result = await claimItem(purchaseId);
      if (result.success) {
        toast.success("Предмет успешно выдан на сервере!");
      } else {
        toast.error(result.error || "Не удалось выдать предмет");
      }
    } catch (error) {
      toast.error("Произошла ошибка при выдаче");
    } finally {
      setClaimingId(null);
    }
  };

  if (!isClient) return null;

  if (purchases.length === 0) {
    return (
      <div className="text-center py-12 text-ghost border-2 border-dashed border-surfaceBorder rounded-lg">
        <p className="font-bold uppercase tracking-widest">История пуста</p>
        <p className="text-sm mt-2">Вы еще ничего не купили.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
      {purchases.map((purchase) => (
        <div key={purchase.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-background border border-surfaceBorder rounded-lg hover:border-revenant-cyan/30 transition-all group">
          <div className="flex items-center gap-4 mb-4 sm:mb-0">
            <div className="w-12 h-12 bg-surface rounded flex items-center justify-center border border-surfaceBorder group-hover:border-revenant-cyan/50 transition-colors p-2">
              <img src={purchase.item.image || ""} alt={purchase.item.name} className="w-full h-full object-contain" />
            </div>
            <div>
              <p className="text-white font-bold text-lg">{purchase.item.name}</p>
              <p className="text-ghost text-xs font-mono">{new Date(purchase.createdAt).toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {purchase.status === 'PENDING' ? (
              <button
                onClick={() => handleClaim(purchase.id)}
                disabled={claimingId === purchase.id}
                className="flex items-center gap-2 px-4 py-2 bg-revenant-cyan/10 text-revenant-cyan border border-revenant-cyan/20 rounded hover:bg-revenant-cyan hover:text-revenant-dark transition-all text-xs font-bold uppercase tracking-wider disabled:opacity-50"
              >
                {claimingId === purchase.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackageOpen className="w-4 h-4" />}
                Забрать
              </button>
            ) : (
              <span className={
                "px-3 py-1 rounded text-xs font-bold uppercase tracking-wider " +
                (purchase.status === 'COMPLETED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                 'bg-red-500/10 text-red-500 border border-red-500/20')
              }>
                {purchase.status === 'COMPLETED' ? 'Получено' : purchase.status}
              </span>
            )}
            <span className="text-xl font-black text-white min-w-[80px] text-right">
              {purchase.amount} <span className="text-revenant-cyan text-sm">₽</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}