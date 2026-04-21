"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { ShoppingCart, Search, Filter, Loader2, X, PackageOpen, Info, Eye, Gift, Coins, Trophy } from "lucide-react";
import { purchaseItem } from "./actions";
import { openDailyCase, handleDropAction, RARITIES } from "./case-actions";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FadeIn, StaggerContainer } from "@/components/Animations";
import { motion, AnimatePresence } from "framer-motion";

const MAGMA_KIT_CONTENTS = {
  mainItems: [
    { name: "Штурмовая винтовка (ammo.rifle)", amount: 256, image: "https://files.facepunch.com/rust/item/ammo.rifle_512.png" },
    { name: "Штурмовая винтовка (ammo.rifle)", amount: 256, image: "https://files.facepunch.com/rust/item/ammo.rifle_512.png" },
    { name: "Чистый чай макс. здоровья", amount: 1, image: "https://files.facepunch.com/rust/item/maxhealthtea.pure_512.png" },
    { name: "Тыква", amount: 20, image: "https://files.facepunch.com/rust/item/pumpkin_512.png" },
    { name: "Ледоруб", amount: 1, image: "https://rustexplore.com/images/icepick.salvaged.webp" },
    { name: "Самодельный топор", amount: 1, image: "https://files.facepunch.com/rust/item/axe.salvaged_512.png" }
  ],
  wearItems: [
    { name: "Худи", amount: 1, image: "https://rustexplore.com/images/65/hoodie.webp" },
    { name: "Штаны", amount: 1, image: "https://rustexplore.com/images/65/pants.webp" },
    { name: "МВК Маска", amount: 1, image: "https://rustexplore.com/images/65/metal.facemask.webp" },
    { name: "Дорожные перчатки", amount: 1, image: "https://rustexplore.com/images/65/roadsign.gloves.webp" },
    { name: "Юбка из знаков", amount: 1, image: "https://rustexplore.com/images/65/roadsign.kilt.webp" },
    { name: "МВК Нагрудник", amount: 1, image: "https://rustexplore.com/images/65/metal.plate.torso.webp" },
    { name: "Ботинки", amount: 1, image: "https://rustexplore.com/images/65/shoes.boots.webp" },
    { name: "Рюкзак", amount: 1, image: "https://rustexplore.com/images/65/largebackpack.webp" }
  ],
  beltItems: [
    { name: "Assault Rifle", amount: 1, image: "https://rustexplore.com/images/rifle.ak.webp" },
    { name: "Медицинский шприц", amount: 5, image: "https://files.facepunch.com/rust/item/syringe.medical_512.png" },
    { name: "Медицинский шприц", amount: 5, image: "https://files.facepunch.com/rust/item/syringe.medical_512.png" },
    { name: "Большая аптечка", amount: 2, image: "https://files.facepunch.com/rust/item/largemedkit_512.png" },
    { name: "Медицинский шприц", amount: 5, image: "https://files.facepunch.com/rust/item/syringe.medical_512.png" },
    { name: "Снайперская винтовка L96", amount: 1, image: "https://rustexplore.com/images/rifle.l96.webp" }
  ]
};

interface ShopClientProps {
  initialItems: any[];
  recentDrops: any[];
  caseStatus: { canOpen: boolean; hoursLeft?: number };
}

export default function ShopClient({ initialItems, recentDrops, caseStatus }: ShopClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Все");
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  
  // States for modals
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showKitViewer, setShowKitViewer] = useState(false);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);

  // Case States
  const [isOpeningCase, setIsOpeningCase] = useState(false);
  const [caseDrop, setCaseDrop] = useState<any>(null);
  const [showCaseResult, setShowCaseResult] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [winningItem, setWinningItem] = useState<any>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  const handleOpenDailyCase = async () => {
    if (isOpeningCase) return;
    setIsOpeningCase(true);
    
    try {
      const result = await openDailyCase();
      if (result.success) {
        setWinningItem(result.item);
        setCaseDrop(result.drop);
        setSpinning(true);
        // Spin animation is handled in JSX via framer-motion or CSS
        setTimeout(() => {
          setSpinning(false);
          setShowCaseResult(true);
          router.refresh();
        }, 5000); // 5s spin
      } else {
        toast.error(result.error || "Не удалось открыть кейс");
        setIsOpeningCase(false);
      }
    } catch (error) {
      toast.error("Ошибка при открытии кейса");
      setIsOpeningCase(false);
    }
  };

  const handleDropDecision = async (action: "claim" | "recycle") => {
    if (!caseDrop) return;
    try {
      const result = await handleDropAction(caseDrop.id, action);
      if (result.success) {
        toast.success(action === "claim" ? "Предмет добавлен в инвентарь!" : "Предмет распылен, баланс пополнен!");
        setShowCaseResult(false);
        setIsOpeningCase(false);
        setCaseDrop(null);
        router.refresh();
      } else {
        toast.error(result.error || "Ошибка действия");
      }
    } catch (error) {
      toast.error("Произошла ошибка");
    }
  };

  const handleOpenItem = (item: any) => {
    setSelectedItem(item);
    setQuantity(1);
    setSelectedVariantIndex(0);
  };

  const handlePurchase = async (itemId: string, qty: number = 1, e?: React.MouseEvent, variantIdx?: number) => {
    if (e) e.stopPropagation(); // Prevent opening item details modal
    setPurchasing(itemId);
    try {
      const result = await purchaseItem(itemId, qty, variantIdx);
      if (result.success) {
        setSelectedItem(null);
        setShowSuccessModal(true);
        router.refresh();
      } else {
        toast.error(result.error || "Не удалось совершить покупку");
      }
    } catch (error) {
      toast.error("Произошла ошибка при совершении покупки");
    } finally {
      setPurchasing(null);
    }
  };

  // Dynamically generate categories based on items
  const categories = useMemo(() => {
    const cats = Array.from(new Set(initialItems.map(item => item.category).filter(Boolean)));
    // Sort categories: VIP first, then Услуги, then alphabetical
    cats.sort((a, b) => {
      const order: Record<string, number> = { "VIP": 1, "Услуги": 2 };
      const aOrder = order[a as string] || 99;
      const bOrder = order[b as string] || 99;
      
      if (aOrder !== bOrder) return aOrder - bOrder;
      return (a as string).localeCompare(b as string);
    });
    return ["Все", ...cats];
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    const filtered = initialItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === "Все" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    // Sort: VIP first, then everything else, but Skin and Building Skin last
    return [...filtered].sort((a, b) => {
      const isAVip = a.category === "VIP";
      const isBVip = b.category === "VIP";
      if (isAVip && !isBVip) return -1;
      if (!isAVip && isBVip) return 1;

      const isALast = a.name === "Skin" || a.name === "Building Skin";
      const isBLast = b.name === "Skin" || b.name === "Building Skin";
      if (isALast && !isBLast) return 1;
      if (!isALast && isBLast) return -1;

      return 0; // Maintain relative order for others
    });
  }, [initialItems, searchQuery, selectedCategory]);

  return (
    <div className="shop-client-wrapper">
      {/* Header */}
      <div className="flex flex-col gap-8">
      {/* Daily Case Section */}
      <FadeIn>
        <div className="bg-surface border border-surfaceBorder rounded-2xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-revenant-cyan to-transparent opacity-50" />
          
          <div className="p-8 flex flex-col md:flex-row items-center gap-8 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.05)_0%,rgba(5,9,20,1)_100%)]">
            <div className="relative shrink-0 group">
              <div className="absolute inset-0 bg-revenant-cyan/20 blur-3xl rounded-full group-hover:bg-revenant-cyan/40 transition-all duration-500" />
              <img 
                src="https://i.ibb.co/GQPHtRHr/deleteus-image-14.png" 
                alt="Daily Case" 
                className={`w-48 h-48 object-contain relative z-10 drop-shadow-[0_0_20px_rgba(6,182,212,0.3)] group-hover:scale-105 transition-transform duration-500 ${isOpeningCase ? 'animate-pulse' : ''}`}
              />
            </div>
            
            <div className="flex-grow text-center md:text-left">
              <div className="flex items-center gap-3 mb-2 justify-center md:justify-start">
                <Gift className="w-5 h-5 text-revenant-cyan" />
                <span className="text-xs font-black text-revenant-cyan uppercase tracking-[0.2em]">Бесплатная награда</span>
              </div>
              <h2 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter italic">Ежедневный кейс</h2>
              <p className="text-ghost-light max-w-lg mb-6 leading-relaxed">
                Заходи каждый день и забирай случайный предмет! <br/>
                <span className="text-white font-bold italic">Building Skin, Skin, MAGMA KIT</span> и ресурсы ждут тебя.
              </p>
              
              <div className="flex flex-wrap items-center gap-4 justify-center md:justify-start">
                <button 
                  onClick={handleOpenDailyCase}
                  disabled={!caseStatus.canOpen || isOpeningCase}
                  className={`px-8 py-4 rounded-xl font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-3 ${
                    caseStatus.canOpen 
                      ? "bg-revenant-cyan text-revenant-dark hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]" 
                      : "bg-surface border border-surfaceBorder text-ghost cursor-not-allowed"
                  }`}
                >
                  {isOpeningCase ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : caseStatus.canOpen ? (
                    <>Открыть сейчас <Trophy className="w-5 h-5" /></>
                  ) : (
                    <>Доступно через {caseStatus.hoursLeft}ч.</>
                  )}
                </button>
                
                {!caseStatus.canOpen && !isOpeningCase && (
                  <div className="text-xs font-bold text-ghost italic bg-background/50 px-4 py-2 rounded-lg border border-surfaceBorder">
                    Ты уже открывал кейс сегодня. Приходи завтра!
                  </div>
                )}
              </div>
            </div>

            {/* Recent Drops List */}
            <div className="w-full md:w-64 bg-background/50 border border-surfaceBorder rounded-xl p-4 self-stretch flex flex-col">
              <h3 className="text-[10px] font-black text-ghost uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Последние выпадения
              </h3>
              <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2 max-h-[160px]">
                {recentDrops.length > 0 ? recentDrops.map((drop, idx) => (
                  <div key={idx} className="flex items-center gap-3 group">
                    <img src={drop.user.avatar || ""} className="w-8 h-8 rounded-full border border-white/10" alt="Avatar" />
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-bold text-white truncate">{drop.user.username}</span>
                      <span className="text-[9px] font-black uppercase truncate" style={{ color: (RARITIES as any)[drop.rarity]?.color || '#fff' }}>
                        {drop.itemName}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="text-[10px] text-ghost italic text-center py-4">Список пуст</div>
                )}
              </div>
            </div>
          </div>

          {/* Spin Overlay */}
          <AnimatePresence>
            {isOpeningCase && spinning && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-8 overflow-hidden"
              >
                <div className="relative w-full max-w-4xl h-48 bg-surface/50 border-y border-revenant-cyan/20 flex items-center overflow-hidden">
                  <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-revenant-cyan z-20 shadow-[0_0_15px_rgba(6,182,212,0.8)]" />
                  
                  <motion.div 
                    initial={{ x: "0%" }}
                    animate={{ x: "-80%" }}
                    transition={{ duration: 5, ease: [0.12, 0, 0.39, 0] }}
                    className="flex gap-4 px-4 h-full items-center"
                  >
                    {[...Array(50)].map((_, i) => {
                      // Generate random items for the reel
                      const keys = Object.keys(RARITIES);
                      const randRarity = keys[Math.floor(Math.random() * keys.length)];
                      return (
                        <div key={i} className="w-32 h-32 shrink-0 bg-background border border-surfaceBorder rounded-2xl flex items-center justify-center p-4 relative group">
                          <div className="absolute inset-0 opacity-10 blur-xl" style={{ backgroundColor: (RARITIES as any)[randRarity].color }} />
                          <img src="https://files.facepunch.com/rust/item/rifle.ak_512.png" className="w-full h-full object-contain grayscale opacity-50" alt="Reel" />
                        </div>
                      );
                    })}
                    {/* The winner item at the end (roughly) */}
                    <div className="w-40 h-40 shrink-0 bg-surface border-2 border-revenant-cyan rounded-2xl flex items-center justify-center p-6 relative z-10 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                      <div className="absolute inset-0 opacity-30 blur-2xl" style={{ backgroundColor: (RARITIES as any)[winningItem?.rarity]?.color || '#06b6d4' }} />
                      <img src={winningItem?.image} className="w-full h-full object-contain relative z-10" alt="Winner" />
                    </div>
                    {[...Array(10)].map((_, i) => (
                       <div key={i+100} className="w-32 h-32 shrink-0 bg-background border border-surfaceBorder rounded-2xl flex items-center justify-center p-4 opacity-30">
                        <img src="https://files.facepunch.com/rust/item/rifle.ak_512.png" className="w-full h-full object-contain grayscale" alt="Reel" />
                       </div>
                    ))}
                  </motion.div>
                </div>
                <div className="mt-8 text-revenant-cyan font-black uppercase tracking-[0.4em] animate-pulse">Удача улыбается тебе...</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </FadeIn>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-2 flex items-center gap-3">
            <ShoppingCart className="w-10 h-10 text-revenant-cyan drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
            Магазин
          </h1>
          <p className="text-ghost-light/60 text-sm uppercase tracking-widest font-medium">Экипируйся перед вайпом</p>
        </div>
        
        <div className="flex items-center gap-4 bg-surface p-2 rounded-lg border border-surfaceBorder w-full md:w-auto shadow-lg">
          <div className="relative flex-grow md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ghost" />
            <input 
              type="text" 
              placeholder="Поиск предметов..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-background border border-surfaceBorder rounded-md py-2 pl-10 pr-4 text-sm text-white placeholder:text-ghost focus:outline-none focus:border-revenant-cyan focus:shadow-[0_0_10px_rgba(6,182,212,0.2)] transition-all"
            />
          </div>
          <button className="p-2 bg-background border border-surfaceBorder rounded-md hover:text-revenant-cyan hover:border-revenant-cyan transition-colors group">
            <Filter className="w-5 h-5 text-ghost group-hover:text-revenant-cyan transition-colors" />
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex overflow-x-auto pb-4 mb-8 gap-3 custom-scrollbar animate-in fade-in duration-1000">
        {categories.map((cat) => (
          <button 
            key={cat} 
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap px-6 py-2.5 rounded-md text-sm font-bold uppercase tracking-wider transition-all ${
              selectedCategory === cat 
                ? "bg-revenant-cyan text-revenant-dark shadow-[0_0_15px_rgba(6,182,212,0.4)] scale-105" 
                : "bg-surface border border-surfaceBorder text-ghost-light hover:border-revenant-cyan/50 hover:text-white hover:scale-105"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filteredItems.length > 0 ? (
        <StaggerContainer staggerChildren={0.05}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item: any, index: number) => (
              <FadeIn key={item.id} direction="up" distance={10}>
                <div 
                  onClick={() => handleOpenItem(item)}
                  className="bg-surface border border-surfaceBorder rounded-xl overflow-hidden group hover:border-revenant-cyan/50 transition-all flex flex-col hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] cursor-pointer h-full"
                >
                  <div className="relative h-48 bg-background flex items-center justify-center overflow-hidden">
                    {/* Radial gradient background for item */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(30,41,59,0.8)_0%,rgba(5,9,20,1)_100%)] group-hover:bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.15)_0%,rgba(5,9,20,1)_100%)] transition-colors duration-500" />
                    
                    {/* Blurred background if fullImage is true to fill the sides elegantly */}
                    {item.fullImage && (
                      <div 
                        className="absolute inset-0 opacity-30 blur-md scale-110 group-hover:opacity-50 transition-opacity duration-500"
                        style={{
                          backgroundImage: `url(${item.image || "https://files.facepunch.com/rust/item/box.wooden.large_512.png"})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      />
                    )}
                    
                    <img 
                      src={item.image || "https://files.facepunch.com/rust/item/box.wooden.large_512.png"} 
                      alt={item.name} 
                      className={
                        "relative z-10 transition-all duration-500 " + 
                        (item.fullImage 
                          ? "w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]" 
                          : "w-4/5 h-4/5 object-contain drop-shadow-[0_10px_15px_rgba(0,0,0,0.5)] group-hover:scale-110 group-hover:rotate-2")
                      } 
                    />
                    
                    <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
                      <span className="px-2.5 py-1 bg-surface/80 backdrop-blur-sm border border-surfaceBorder rounded text-[10px] font-bold text-revenant-cyan uppercase tracking-widest shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                        {item.category || "Без категории"}
                      </span>
                      {item.amount > 1 && (
                        <span className="px-2.5 py-1 bg-revenant-highlight/20 backdrop-blur-sm border border-revenant-highlight/30 rounded text-[10px] font-black text-white uppercase tracking-widest shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                          x{item.amount}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-5 flex-grow flex flex-col relative z-20 bg-surface">
                    <h3 className={`text-lg font-black mb-2 line-clamp-1 group-hover:scale-105 origin-left transition-all duration-300 text-style-${item.textStyle || 'default'}`}>{item.name}</h3>
                    <p className="text-ghost text-xs mb-6 flex-grow line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                    
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-surfaceBorder">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-ghost uppercase font-bold tracking-widest">Цена</span>
                        <span className="text-xl font-black text-white">{item.price} <span className="text-revenant-cyan text-sm">₽</span></span>
                      </div>
                      <button 
                        onClick={(e) => handlePurchase(item.id, 1, e)}
                        disabled={!!purchasing}
                        className="flex items-center gap-2 px-4 py-2 bg-revenant-cyan/10 text-revenant-cyan border border-revenant-cyan/20 rounded-md hover:bg-revenant-cyan hover:text-revenant-dark transition-all font-bold text-sm uppercase tracking-wider group-hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:scale-105 active:scale-95 disabled:opacity-50"
                      >
                        {purchasing === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ShoppingCart className="w-4 h-4" />
                        )}
                        {purchasing === item.id ? "Покупка..." : "Купить"}
                      </button>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </StaggerContainer>
      ) : (
        <div className="py-20 text-center flex flex-col items-center justify-center animate-in fade-in duration-500">
          <div className="w-24 h-24 bg-surface border-2 border-dashed border-surfaceBorder rounded-full flex items-center justify-center mb-6">
            <Search className="w-10 h-10 text-ghost/50" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Ничего не найдено</h3>
          <p className="text-ghost">По вашему запросу нет подходящих предметов.</p>
          <button 
            onClick={() => { setSearchQuery(""); setSelectedCategory("Все"); }}
            className="mt-6 px-6 py-2 border border-revenant-cyan text-revenant-cyan rounded-md hover:bg-revenant-cyan hover:text-revenant-dark transition-colors font-bold uppercase tracking-widest text-sm"
          >
            Сбросить фильтры
          </button>
        </div>
      )}

      {/* Item Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedItem(null)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3, ease: [0.21, 0.47, 0.32, 0.98] }}
              className="bg-surface border border-surfaceBorder rounded-2xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-64 bg-background flex items-center justify-center overflow-hidden border-b border-surfaceBorder">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.2)_0%,rgba(5,9,20,1)_100%)]" />
                
                {selectedItem.fullImage && (
                  <div 
                    className="absolute inset-0 opacity-40 blur-lg scale-110"
                    style={{
                      backgroundImage: `url(${selectedItem.image || "https://files.facepunch.com/rust/item/box.wooden.large_512.png"})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                )}
                
                <img 
                  src={selectedItem.image || "https://files.facepunch.com/rust/item/box.wooden.large_512.png"} 
                  alt={selectedItem.name} 
                  className={
                    "relative z-10 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)] " + 
                    (selectedItem.fullImage ? "w-full h-full object-contain" : "w-64 h-64 object-contain hover:scale-110 transition-transform duration-500")
                  } 
                />
                
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-4 right-4 z-20 p-2 bg-surface/50 hover:bg-surface border border-surfaceBorder rounded-full text-ghost hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="absolute top-4 left-4 z-20">
                  <span className="px-3 py-1.5 bg-surface/80 backdrop-blur-sm border border-surfaceBorder rounded text-xs font-bold text-revenant-cyan uppercase tracking-widest shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                    {selectedItem.category || "Без категории"}
                  </span>
                </div>
              </div>
              
              <div className="p-8">
                <h2 className={`text-3xl font-black mb-4 text-style-${selectedItem.textStyle || 'default'}`}>{selectedItem.name}</h2>
                <div className="prose prose-invert max-w-none mb-8">
                  <p className="text-ghost-light leading-relaxed whitespace-pre-wrap">{selectedItem.description || "Описание отсутствует."}</p>
                </div>

                {selectedItem.name === "MAGMA KIT" && (
                  <button 
                    onClick={() => setShowKitViewer(true)}
                    className="w-full py-3 mb-8 bg-surface border border-revenant-cyan/50 text-revenant-cyan font-bold uppercase tracking-widest rounded-xl hover:bg-revenant-cyan/10 transition-all flex items-center justify-center gap-3"
                  >
                    <Eye className="w-5 h-5" />
                    Посмотреть содержимое кита
                  </button>
                )}
                
                <div className="bg-background/30 rounded-lg p-4 border border-surfaceBorder mb-8">
                  {selectedItem.metadata?.variants ? (
                    <div className="mb-4">
                      <span className="text-xs font-bold text-ghost uppercase tracking-wider mb-3 block text-center">Выберите срок</span>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedItem.metadata.variants.map((variant: any, idx: number) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedVariantIndex(idx)}
                            className={`py-2.5 px-3 rounded-lg border font-bold text-xs transition-all uppercase tracking-wider ${
                              selectedVariantIndex === idx
                                ? "bg-revenant-cyan/20 border-revenant-cyan text-revenant-cyan shadow-[0_0_15px_rgba(6,182,212,0.3)] scale-105"
                                : "bg-background/50 border-surfaceBorder text-ghost hover:border-ghost/50 hover:text-white"
                            }`}
                          >
                            {variant.label} — {variant.price}₽
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold text-ghost uppercase tracking-wider">Количество</span>
                      <div className="flex items-center gap-3 bg-background border border-surfaceBorder rounded-md p-1">
                        <button 
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="w-8 h-8 flex items-center justify-center rounded bg-surface border border-surfaceBorder hover:border-revenant-cyan text-white transition-all active:scale-90"
                        >-</button>
                        <span className="w-8 text-center font-black text-white">{quantity}</span>
                        <button 
                          onClick={() => setQuantity(Math.min(100, quantity + 1))}
                          className="w-8 h-8 flex items-center justify-center rounded bg-surface border border-surfaceBorder hover:border-revenant-cyan text-white transition-all active:scale-90"
                        >+</button>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-ghost uppercase font-bold tracking-widest">Итого к выдаче</span>
                      <span className="text-sm font-black text-white">
                        {selectedItem.metadata?.variants 
                          ? selectedItem.metadata.variants[selectedVariantIndex].label 
                          : `${quantity * (selectedItem.amount || 1)} шт.`}
                      </span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] text-ghost uppercase font-bold tracking-widest">К оплате</span>
                      <span className="text-2xl font-black text-revenant-cyan">
                        {(selectedItem.metadata?.variants 
                          ? selectedItem.metadata.variants[selectedVariantIndex].price 
                          : selectedItem.price * quantity)} ₽
                      </span>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => handlePurchase(selectedItem.id, quantity, undefined, selectedItem.metadata?.variants ? selectedVariantIndex : undefined)}
                  disabled={!!purchasing}
                  className="w-full py-4 bg-revenant-cyan text-revenant-dark font-black uppercase tracking-[0.2em] rounded-xl hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {purchasing === selectedItem.id ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <ShoppingCart className="w-6 h-6" />
                  )}
                  {purchasing === selectedItem.id ? "Обработка..." : "Подтвердить покупку"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Notification Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-surface border border-green-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-[0_0_50px_rgba(34,197,94,0.2)] relative text-center p-8"
            >
              <div className="w-20 h-20 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                <ShoppingCart className="w-10 h-10 text-green-400" />
              </div>
              
              <h3 className="text-2xl font-black text-white mb-2">Покупка успешна!</h3>
              <p className="text-ghost-light mb-8 leading-relaxed">
                Товар добавлен в ваш <span className="text-revenant-cyan font-bold">инвентарь</span> на сайте.
              </p>
              
              <div className="bg-background border border-surfaceBorder rounded-lg p-4 mb-8 text-left">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-revenant-cyan shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-white font-bold text-sm mb-1 uppercase tracking-wider">Как получить товар?</h4>
                    <p className="text-ghost text-sm leading-relaxed">
                      1. Зайдите на сервер Rust.<br/>
                      2. Перейдите в свой <a href="/profile" className="text-revenant-cyan hover:underline">Профиль</a> на сайте.<br/>
                      3. В разделе "Инвентарь" нажмите кнопку <span className="text-white font-bold">ЗАБРАТЬ</span>.<br/>
                      4. Предмет появится у вас в инвентаре в игре!
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowSuccessModal(false)}
                  className="flex-1 px-4 py-3 bg-surface border border-surfaceBorder text-white rounded-lg hover:border-ghost transition-colors font-bold text-sm uppercase tracking-wider"
                >
                  Закрыть
                </button>
                <button 
                  onClick={() => {
                    setShowSuccessModal(false);
                    router.push("/profile");
                  }}
                  className="flex-1 px-4 py-3 bg-revenant-cyan text-revenant-dark rounded-lg hover:bg-white transition-colors font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <PackageOpen className="w-4 h-4" />
                  В инвентарь
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Kit Viewer Modal */}
      <AnimatePresence>
        {showKitViewer && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md" onClick={() => setShowKitViewer(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-surface border border-surfaceBorder rounded-2xl w-full max-w-4xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-surfaceBorder flex justify-between items-center bg-background/50">
                <div className="flex items-center gap-3">
                  <PackageOpen className="w-6 h-6 text-revenant-cyan" />
                  <h3 className="text-2xl font-black text-white uppercase tracking-widest text-style-magma">Содержимое MAGMA KIT</h3>
                </div>
                <button 
                  onClick={() => setShowKitViewer(false)}
                  className="p-2 bg-surface hover:bg-white/10 border border-surfaceBorder rounded-full text-ghost hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto custom-scrollbar flex-grow bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.05)_0%,rgba(5,9,20,1)_100%)]">
                
                {/* Main Items */}
                <div className="mb-8">
                  <h4 className="text-ghost text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-surfaceBorder pb-2">
                    <div className="w-2 h-2 rounded-full bg-revenant-cyan" /> Основной инвентарь
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {MAGMA_KIT_CONTENTS.mainItems.map((item, idx) => (
                      <div key={idx} className="bg-background/80 border border-surfaceBorder rounded-lg p-3 flex flex-col items-center justify-center relative group hover:border-revenant-cyan/50 transition-colors h-28">
                        <img src={item.image} alt={item.name} className="w-16 h-16 object-contain drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform" />
                        <span className="absolute bottom-2 right-2 text-xs font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">x{item.amount}</span>
                        <div className="absolute opacity-0 group-hover:opacity-100 bottom-full mb-2 bg-surface border border-surfaceBorder px-2 py-1 rounded text-[10px] whitespace-nowrap text-white pointer-events-none transition-opacity z-10 shadow-lg">
                          {item.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Wear Items */}
                <div className="mb-8">
                  <h4 className="text-ghost text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-surfaceBorder pb-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500" /> Одежда
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {MAGMA_KIT_CONTENTS.wearItems.map((item, idx) => (
                      <div key={idx} className="bg-background/80 border border-surfaceBorder rounded-lg p-3 flex flex-col items-center justify-center relative group hover:border-purple-500/50 transition-colors h-28">
                        <img src={item.image} alt={item.name} className="w-16 h-16 object-contain drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform" />
                        <span className="absolute bottom-2 right-2 text-xs font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">x{item.amount}</span>
                        <div className="absolute opacity-0 group-hover:opacity-100 bottom-full mb-2 bg-surface border border-surfaceBorder px-2 py-1 rounded text-[10px] whitespace-nowrap text-white pointer-events-none transition-opacity z-10 shadow-lg">
                          {item.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Belt Items */}
                <div>
                  <h4 className="text-ghost text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-surfaceBorder pb-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" /> Быстрые слоты
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {MAGMA_KIT_CONTENTS.beltItems.map((item, idx) => (
                      <div key={idx} className="bg-background/80 border border-surfaceBorder rounded-lg p-3 flex flex-col items-center justify-center relative group hover:border-green-500/50 transition-colors h-28">
                        <img src={item.image} alt={item.name} className="w-16 h-16 object-contain drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform" />
                        <span className="absolute bottom-2 right-2 text-xs font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">x{item.amount}</span>
                        <div className="absolute opacity-0 group-hover:opacity-100 bottom-full mb-2 bg-surface border border-surfaceBorder px-2 py-1 rounded text-[10px] whitespace-nowrap text-white pointer-events-none transition-opacity z-10 shadow-lg">
                          {item.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Daily Case Result Modal */}
      <AnimatePresence>
        {showCaseResult && winningItem && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-surface border border-surfaceBorder rounded-3xl w-full max-w-lg overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] relative"
            >
              <div className="absolute top-0 left-0 w-full h-2" style={{ backgroundColor: (RARITIES as any)[winningItem.rarity].color }} />
              
              <div className="p-8 text-center">
                <div className="mb-2">
                  <span className="px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border" style={{ color: (RARITIES as any)[winningItem.rarity].color, borderColor: (RARITIES as any)[winningItem.rarity].color + '40' }}>
                    {(RARITIES as any)[winningItem.rarity].label}
                  </span>
                </div>
                
                <h3 className="text-3xl font-black text-white mb-8 uppercase italic tracking-tighter">Твой выигрыш!</h3>
                
                <div className="relative w-48 h-48 mx-auto mb-8 group">
                  <div className="absolute inset-0 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity" style={{ backgroundColor: (RARITIES as any)[winningItem.rarity].color }} />
                  <img src={winningItem.image} alt={winningItem.name} className="w-full h-full object-contain relative z-10 drop-shadow-2xl scale-110" />
                </div>
                
                <h4 className="text-2xl font-black text-white mb-2">{winningItem.name}</h4>
                <p className="text-ghost-light mb-8 text-sm leading-relaxed">
                  Что ты хочешь сделать с этим предметом?
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => handleDropDecision("recycle")}
                    className="flex flex-col items-center gap-2 p-4 bg-background/50 border border-surfaceBorder rounded-2xl hover:border-revenant-cyan/50 hover:bg-revenant-cyan/5 transition-all group"
                  >
                    <Coins className="w-6 h-6 text-revenant-cyan group-hover:scale-110 transition-transform" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-ghost uppercase tracking-widest">Распылить</span>
                      <span className="text-lg font-black text-white">+{winningItem.recycleValue}₽</span>
                    </div>
                  </button>
                  
                  <button 
                    onClick={() => handleDropDecision("claim")}
                    className="flex flex-col items-center gap-2 p-4 bg-revenant-cyan border border-revenant-cyan rounded-2xl hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all group"
                  >
                    <PackageOpen className="w-6 h-6 text-revenant-dark group-hover:scale-110 transition-transform" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-revenant-dark/60 uppercase tracking-widest">Забрать</span>
                      <span className="text-lg font-black text-revenant-dark">В инвентарь</span>
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}