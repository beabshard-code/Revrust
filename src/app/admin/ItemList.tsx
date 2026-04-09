"use client";

import { useState } from "react";
import { deleteItem } from "./actions";
import { ShoppingCart, Trash2, Package, Edit3 } from "lucide-react";
import { useRouter } from "next/navigation";
import AddItemForm from "./AddItemForm";
import toast from "react-hot-toast";

export default function ItemList({ initialItems }: { initialItems: any[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Вы уверены, что хотите удалить этот товар? Все связанные с ним записи о покупках также будут удалены!")) return;
    
    setLoading(id);
    try {
      const result = await deleteItem(id);
      if (result.success) {
        toast.success("Товар успешно удален");
        router.refresh();
      } else {
        toast.error(result.error || "Не удалось удалить товар");
      }
    } catch (error) {
      toast.error("Произошла ошибка при удалении товара");
    } finally {
      setLoading(null);
    }
  };

  if (editingItem) {
    return (
      <AddItemForm 
        editItem={editingItem} 
        onCancel={() => setEditingItem(null)} 
      />
    );
  }

  return (
    <div className="bg-revenant-accent/20 border border-revenant-accent/50 p-8">
      <h2 className="text-2xl font-black text-white mb-8 uppercase tracking-[0.2em] flex items-center gap-3">
        <Package className="w-6 h-6 text-revenant-highlight" />
        Управление Товарами
      </h2>
      
      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
        {initialItems.length > 0 ? initialItems.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-4 bg-revenant-blue/40 border border-white/5 hover:border-revenant-highlight/30 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-black/40 rounded border border-white/10 p-2 flex items-center justify-center overflow-hidden">
                <img src={item.image || "https://files.facepunch.com/rust/item/box.wooden.large_512.png"} alt="" className="w-full h-full object-contain" />
              </div>
              <div>
                <p className={`font-bold text-sm leading-tight text-style-${item.textStyle || 'default'}`}>{item.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] bg-revenant-highlight/10 text-revenant-highlight px-1.5 py-0.5 rounded border border-revenant-highlight/20 uppercase font-bold tracking-wider">
                    {item.category}
                  </span>
                  <span className="text-[10px] text-white/50 font-black">{item.price} ₽</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setEditingItem(item)}
                className="p-3 bg-revenant-cyan/10 text-revenant-cyan border border-revenant-cyan/20 hover:bg-revenant-cyan hover:text-revenant-dark transition-all rounded"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleDelete(item.id)}
                disabled={loading === item.id}
                className="p-3 bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all rounded disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )) : (
          <div className="text-center py-12 border-2 border-dashed border-revenant-accent/50 text-ghost-light/30 uppercase tracking-widest text-xs font-bold">
            Товаров пока нет...
          </div>
        )}
      </div>
    </div>
  );
}
