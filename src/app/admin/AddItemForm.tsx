"use client";

import { useState, useEffect } from "react";
import { addItem } from "./actions";
import { ShoppingCart, Image as ImageIcon, FileText, Maximize2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function AddItemForm({ editItem, onCancel }: { editItem?: any, onCancel?: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      const result = await addItem(formData);
      if (result.success) {
        toast.success(editItem ? "Товар успешно обновлен!" : "Товар успешно добавлен!");
        if (!editItem) (e.target as HTMLFormElement).reset();
        router.refresh();
        if (onCancel) onCancel();
      } else {
        toast.error(result.error || "Не удалось сохранить товар");
      }
    } catch (error) {
      toast.error("Произошла ошибка при сохранении товара");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={"bg-revenant-accent/20 border border-revenant-accent/50 p-8 " + (editItem ? "border-revenant-highlight shadow-[0_0_30px_rgba(6,182,212,0.1)]" : "")}>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
          <ShoppingCart className={"w-6 h-6 " + (editItem ? "text-revenant-cyan" : "text-revenant-highlight")} />
          {editItem ? "Изменить Товар" : "Новый Товар"}
        </h2>
        {editItem && (
          <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded transition-colors">
            <X className="w-5 h-5 text-ghost" />
          </button>
        )}
      </div>
      
      <form className="space-y-4" onSubmit={handleSubmit}>
        {editItem && <input type="hidden" name="id" value={editItem.id} />}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] text-ghost-light/40 uppercase font-black tracking-widest block mb-2">Название</label>
            <input 
              name="name"
              type="text" 
              required
              defaultValue={editItem?.name || ""}
              placeholder="Название предмета"
              className="w-full bg-revenant-blue/50 border border-revenant-accent p-3 text-white text-sm outline-none focus:border-revenant-highlight transition-all" 
            />
          </div>
          <div>
            <label className="text-[10px] text-ghost-light/40 uppercase font-black tracking-widest block mb-2">Категория</label>
            <select 
              name="category"
              defaultValue={editItem?.category || "Ресурсы"}
              className="w-full bg-revenant-blue/50 border border-revenant-accent p-3 text-white text-sm outline-none focus:border-revenant-highlight transition-all"
            >
              <option value="Ресурсы">Ресурсы</option>
              <option value="Оружие">Оружие</option>
              <option value="VIP">VIP</option>
              <option value="Рейд">Рейд</option>
              <option value="Разное">Разное</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-[10px] text-ghost-light/40 uppercase font-black tracking-widest block mb-2 flex items-center gap-2">
            <FileText className="w-3 h-3" /> Описание
          </label>
          <textarea 
            name="description"
            rows={2}
            defaultValue={editItem?.description || ""}
            placeholder="Краткое описание товара..."
            className="w-full bg-revenant-blue/50 border border-revenant-accent p-3 text-white text-sm outline-none focus:border-revenant-highlight transition-all resize-none" 
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] text-ghost-light/40 uppercase font-black tracking-widest block mb-2">Цена (₽)</label>
            <input 
              name="price"
              type="number" 
              required
              defaultValue={editItem?.price || ""}
              placeholder="0"
              className="w-full bg-revenant-blue/50 border border-revenant-accent p-3 text-white text-sm outline-none focus:border-revenant-highlight transition-all" 
            />
          </div>
          <div>
            <label className="text-[10px] text-ghost-light/40 uppercase font-black tracking-widest block mb-2">Стиль текста</label>
            <select 
              name="textStyle"
              defaultValue={editItem?.textStyle || "default"}
              className="w-full bg-revenant-blue/50 border border-revenant-accent p-3 text-white text-sm outline-none focus:border-revenant-highlight transition-all"
            >
              <option value="default">Обычный (Белый)</option>
              <option value="magma">Магма (Анимированный)</option>
              <option value="gold">Золотой (Анимированный)</option>
              <option value="diamond">Алмазный (Анимированный)</option>
              <option value="white-grey">Бело-серый (Анимированный)</option>
              <option value="dark-green">Тёмно-зеленый (Анимированный)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-[10px] text-ghost-light/40 uppercase font-black tracking-widest block mb-2 flex items-center gap-2">
            <ImageIcon className="w-3 h-3" /> Ссылка на картинку
          </label>
          <input 
            name="image"
            type="text" 
            defaultValue={editItem?.image || ""}
            placeholder="https://..."
            className="w-full bg-revenant-blue/50 border border-revenant-accent p-3 text-white text-sm outline-none focus:border-revenant-highlight transition-all" 
          />
        </div>

        <div className="flex items-center gap-3 py-2">
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              name="fullImage" 
              className="sr-only peer"
              defaultChecked={editItem?.fullImage || false}
            />
            <div className="w-11 h-6 bg-revenant-blue/50 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-revenant-cyan"></div>
            <span className="ml-3 text-[10px] text-ghost-light/60 uppercase font-black tracking-widest flex items-center gap-2">
              <Maximize2 className="w-3 h-3" /> Растянуть фото на весь товар
            </span>
          </label>
        </div>

        <div>
          <label className="text-[10px] text-ghost-light/40 uppercase font-black tracking-widest block mb-2">Команда (RCON)</label>
          <input 
            name="command"
            type="text" 
            defaultValue={editItem?.command || ""}
            placeholder="inventory.give {{steamid}} apple 10" 
            className="w-full bg-revenant-blue/50 border border-revenant-accent p-3 text-white text-sm font-mono outline-none focus:border-revenant-highlight transition-all" 
          />
        </div>

        <div className="flex gap-4">
          {editItem && (
            <button 
              type="button"
              onClick={onCancel}
              className="flex-1 py-4 bg-white/5 text-white font-black uppercase text-xs border border-white/10 hover:bg-white/10 transition-all mt-4"
            >
              Отмена
            </button>
          )}
          <button 
            type="submit"
            disabled={loading}
            className={"py-4 font-black uppercase text-xs border transition-all mt-4 disabled:opacity-50 flex items-center justify-center gap-2 " + 
              (editItem 
                ? "flex-[2] bg-revenant-cyan/20 text-revenant-cyan border-revenant-cyan/50 hover:bg-revenant-cyan hover:text-revenant-dark" 
                : "w-full bg-revenant-highlight/10 text-revenant-highlight border-revenant-highlight/50 hover:bg-revenant-highlight hover:text-revenant-blue")}
          >
            {loading ? "Загрузка..." : (editItem ? "Сохранить изменения" : "Добавить в магазин")}
          </button>
        </div>
      </form>
    </div>
  );
}
