"use client";

import React, { useState, useMemo, useEffect } from "react";
import { ShoppingCart, Search, Filter, Loader2, X, PackageOpen, Info, Eye, Gift, Coins, Trophy, Sparkles, Clock3, ShieldCheck } from "lucide-react";
import { purchaseItem } from "./actions";
import { openDailyCase, handleDropAction } from "./case-actions";
import { RARITIES, CASE_ITEMS } from "./constants";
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

const REEL_CARD_WIDTH = 200;
const REEL_CARD_GAP = 16;
const REEL_SPIN_DURATION_MS = 7500;
const RARITY_ORDER = ["LEGENDARY", "MYTHIC", "EPIC", "RARE", "COMMON", "EMPTY"];

const shuffleItems = <T,>(items: T[]) => {
  const cloned = [...items];

  for (let index = cloned.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [cloned[index], cloned[randomIndex]] = [cloned[randomIndex], cloned[index]];
  }

  return cloned;
};

const buildCaseReel = (winner: any) => {
  const pool = shuffleItems(
    CASE_ITEMS.filter((item) => item.name !== winner.name || item.rarity !== winner.rarity)
  );

  const leadItems = Array.from({ length: 28 }, (_, index) => {
    const item = pool[index % pool.length];
    return {
      ...item,
      reelId: `lead-${index}-${item.name}-${item.rarity}`,
    };
  });

  const winnerCard = {
    ...winner,
    reelId: `winner-${winner.name}-${winner.rarity}-${Date.now()}`,
    isWinner: true,
  };

  const tailPool = shuffleItems(pool);
  const tailItems = Array.from({ length: 10 }, (_, index) => {
    const item = tailPool[index % tailPool.length];
    return {
      ...item,
      reelId: `tail-${index}-${item.name}-${item.rarity}`,
    };
  });

  return [...leadItems, winnerCard, ...tailItems];
};

const formatChance = (value: number) => `${value >= 10 ? value.toFixed(0) : value.toFixed(1)}%`;

interface ShopClientProps {
  initialItems: any[];
  recentDrops: any[];
  caseStatus: { canOpen: boolean; hoursLeft?: number; isUnlimited?: boolean };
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
  const [showCasePreview, setShowCasePreview] = useState(false);
  const [isOpeningCase, setIsOpeningCase] = useState(false);
  const [caseDrop, setCaseDrop] = useState<any>(null);
  const [showCaseResult, setShowCaseResult] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [winningItem, setWinningItem] = useState<any>(null);
  const [reelItems, setReelItems] = useState<any[]>([]);
  const [reelTranslateX, setReelTranslateX] = useState(0);
  const [dropActionLoading, setDropActionLoading] = useState<"claim" | "recycle" | null>(null);

  // Lock body scroll when any modal is open
  useEffect(() => {
    const isAnyModalOpen = selectedItem || showSuccessModal || showKitViewer || showCasePreview || showCaseResult;
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedItem, showSuccessModal, showKitViewer, showCasePreview, showCaseResult]);

  const caseDropItems = useMemo(
    () =>
      [...CASE_ITEMS].sort(
        (a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity)
      ),
    []
  );

  const rarityChances = useMemo(() => {
    const totalWeight = Object.values(RARITIES).reduce((sum, rarity) => sum + rarity.weight, 0);
    return RARITY_ORDER.map((rarityKey) => {
      const rarity = (RARITIES as any)[rarityKey];
      const itemCount = CASE_ITEMS.filter((item) => item.rarity === rarityKey).length;

      return {
        key: rarityKey,
        label: rarity.label,
        color: rarity.color,
        chance: (rarity.weight / totalWeight) * 100,
        itemCount,
      };
    });
  }, []);

  const handleOpenDailyCase = async () => {
    if (isOpeningCase) return;
    setIsOpeningCase(true);
    
    try {
      const result = await openDailyCase();
      if (result.success) {
        const preparedReel = buildCaseReel(result.item);
        const winnerIndex = preparedReel.findIndex((item) => item.isWinner);
        
        // Correct math for centering an item in a reel with px-[50vw]
        const cardFullWidth = REEL_CARD_WIDTH + REEL_CARD_GAP;
        
        // Random offset within the card (avoiding edges for visual safety)
        const safeZone = REEL_CARD_WIDTH * 0.4; // 40% of card width for random landing
        const randomOffset = (Math.random() - 0.5) * safeZone;
        
        // The formula: (index * width) + (width / 2) + randomOffset
        const nextTranslateX = (winnerIndex * cardFullWidth) + (REEL_CARD_WIDTH / 2) + randomOffset;

        setWinningItem(result.item);
        setCaseDrop(result.drop);
        setShowCasePreview(false);
        setShowCaseResult(false);
        setReelItems(preparedReel);
        setReelTranslateX(nextTranslateX);
        setSpinning(true);
        // We will now use onAnimationComplete for the result modal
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
    setDropActionLoading(action);

    try {
      const result = await handleDropAction(caseDrop.id, action);
      if (result.success) {
        toast.success(action === "claim" ? "Предмет добавлен в инвентарь!" : "Предмет распылен, баланс пополнен!");
        setShowCaseResult(false);
        setIsOpeningCase(false);
        setCaseDrop(null);
        setWinningItem(null);
        setReelItems([]);
        router.refresh();
      } else {
        toast.error(result.error || "Ошибка действия");
      }
    } catch (error) {
      toast.error("Произошла ошибка");
    } finally {
      setDropActionLoading(null);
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
    <>
    <div className="shop-client-wrapper">
      <div className="flex flex-col gap-8">
        {/* Daily Case Section */}
      <FadeIn>
        <div className="bg-surface border border-surfaceBorder rounded-2xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-revenant-cyan to-transparent opacity-50" />
          
          <div className="p-8 flex flex-col md:flex-row items-center gap-8 bg-[radial-gradient(ellipse_at_top,rgba(6,182,212,0.05)_0%,rgba(5,9,20,1)_100%)]">
            <div className="relative shrink-0 group">
              <div className="absolute inset-0 bg-revenant-cyan/20 blur-3xl rounded-[2rem] group-hover:bg-revenant-cyan/40 transition-all duration-500" />
              <div className="absolute inset-0 rounded-[2rem] border border-white/10 bg-white/5 shadow-[inset_0_0_40px_rgba(255,255,255,0.04)]" />
              <img 
                src="https://i.ibb.co/GQPHtRHr/deleteus-image-14.png" 
                alt="Daily Case" 
                className={`w-48 h-48 object-cover rounded-[2rem] relative z-10 border border-white/10 drop-shadow-[0_0_20px_rgba(6,182,212,0.3)] group-hover:scale-[1.03] transition-transform duration-500 ${isOpeningCase ? 'animate-pulse' : ''}`}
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

              <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start mb-6">
                <div className="px-4 py-2 rounded-xl border border-white/10 bg-background/50 text-xs font-bold text-ghost-light">
                  {caseStatus.isUnlimited ? (
                    <span className="inline-flex items-center gap-2 text-yellow-300">
                      <ShieldCheck className="w-4 h-4" />
                      Админ-режим: безлимитные открытия
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <Clock3 className="w-4 h-4 text-revenant-cyan" />
                      Кулдаун: 24 часа
                    </span>
                  )}
                </div>
                <div className="px-4 py-2 rounded-xl border border-white/10 bg-background/50 text-xs font-bold text-ghost-light">
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-revenant-cyan" />
                    21 предмет с разной редкостью
                  </span>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 justify-center md:justify-start">
                <button 
                  onClick={() => setShowCasePreview(true)}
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
                    <>Открыть кейс <Trophy className="w-5 h-5" /></>
                  ) : (
                    <>Доступно через {caseStatus.hoursLeft}ч.</>
                  )}
                </button>

                <button
                  onClick={() => setShowCasePreview(true)}
                  className="px-6 py-4 rounded-xl font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-3 border border-white/10 bg-background/60 text-white hover:border-revenant-cyan/40 hover:text-revenant-cyan"
                >
                  <Eye className="w-5 h-5" />
                  Возможный дроп
                </button>
                
                {!caseStatus.canOpen && !isOpeningCase && (
                  <div className="text-xs font-bold text-ghost italic bg-background/50 px-4 py-2 rounded-lg border border-surfaceBorder">
                    Ты уже открывал кейс сегодня. Приходи завтра!
                  </div>
                )}
              </div>
            </div>

            {/* Recent Drops List */}
            <div className="w-full md:w-72 bg-background/50 border border-surfaceBorder rounded-2xl p-4 self-stretch flex flex-col shadow-[0_12px_30px_rgba(0,0,0,0.25)]">
              <h3 className="text-[10px] font-black text-ghost uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Последние выпадения
              </h3>
              <div className="flex flex-col gap-3 overflow-y-auto custom-scrollbar pr-2 max-h-[160px]">
                {recentDrops.length > 0 ? recentDrops.map((drop, idx) => (
                  <div key={idx} className="flex items-center gap-3 group rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
                    <img src={drop.user.avatar || ""} className="w-9 h-9 rounded-full border border-white/10" alt="Avatar" />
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
                className="fixed inset-0 z-[100] bg-[#050914] flex flex-col items-center justify-center overflow-hidden"
              >
                {/* Clean background with subtle glow */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.08)_0%,transparent 70%)]" />
                
                {/* Header Section - Isolated from the reel */}
                <div className="relative z-10 mb-12 text-center px-4">
                  <motion.div 
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="inline-flex items-center gap-2 rounded-full border border-revenant-cyan/20 bg-revenant-cyan/10 px-6 py-2.5 text-[11px] font-black uppercase tracking-[0.4em] text-revenant-cyan mb-6"
                  >
                    <Sparkles className="h-4 w-4" />
                    Система открытия
                  </motion.div>
                  <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white mb-4 italic">
                    Лента замедляется до дропа
                  </h3>
                  <p className="text-ghost-light text-base max-w-2xl mx-auto opacity-80">
                    Сначала быстро, затем плавное торможение прямо на выигранном предмете.
                  </p>
                </div>

                {/* Main Reel Container - Guaranteed Height and Professional Look */}
                <div className="relative w-full h-[400px] flex items-center justify-center">
                  {/* Backdrop for the reel to separate from page background */}
                  <div className="absolute inset-x-0 h-[320px] bg-black/40 border-y border-white/5 backdrop-blur-sm" />
                  
                  {/* Central Indicator (Target) */}
                  <div className="absolute inset-y-0 left-1/2 z-50 w-[2px] -translate-x-1/2 flex flex-col items-center">
                    <div className="h-full w-full bg-revenant-cyan shadow-[0_0_40px_rgba(6,182,212,1)]" />
                    
                    {/* Spotlight Glow */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-revenant-cyan/10 blur-[100px] pointer-events-none" />
                    
                    <div className="absolute top-0 -translate-y-full mb-4 bg-revenant-cyan text-revenant-dark px-6 py-2 rounded-t-xl font-black text-[14px] tracking-[0.3em] uppercase shadow-[0_0_30px_rgba(6,182,212,0.4)]">
                      ПРИЗ
                    </div>
                    <div className="absolute bottom-0 translate-y-full mt-4 bg-revenant-cyan text-revenant-dark px-6 py-2 rounded-b-xl font-black text-[14px] tracking-[0.3em] uppercase shadow-[0_0_30px_rgba(6,182,212,0.4)]">
                      ВЫПАДЕТ
                    </div>
                  </div>

                  {/* Gradient Masks for smooth fading - Increased Intensity */}
                  <div className="pointer-events-none absolute inset-y-0 left-0 z-40 w-[35%] bg-gradient-to-r from-[#050914] via-[#050914]/90 to-transparent" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 z-40 w-[35%] bg-gradient-to-l from-[#050914] via-[#050914]/90 to-transparent" />

                  {/* The actual moving reel */}
                  <div className="w-full overflow-hidden relative z-20">
                    <motion.div 
                      initial={{ x: 0 }}
                      animate={{ x: -reelTranslateX }}
                      transition={{ duration: REEL_SPIN_DURATION_MS / 1000, ease: [0.12, 0, 0.1, 1] }}
                      onAnimationComplete={() => {
                        setSpinning(false);
                        setTimeout(() => {
                          setShowCaseResult(true);
                          router.refresh();
                        }, 800);
                      }}
                      className="flex items-center gap-4 px-[50vw]"
                    >
                      {reelItems.map((item) => {
                        const rarity = (RARITIES as any)[item.rarity];
                        const isEmpty = item.rarity === "EMPTY";

                        return (
                          <div
                            key={item.reelId}
                            className={`relative shrink-0 w-[200px] h-[280px] rounded-2xl border transition-all duration-700 ${
                              item.isWinner
                                ? "border-white/40 scale-110 z-10 shadow-[0_0_80px_rgba(255,255,255,0.1)]"
                                : "border-white/10 opacity-60 grayscale-[0.3] scale-95"
                            } ${isEmpty ? "bg-black" : "bg-[#111827]"}`}
                          >
                            {/* Rarity Glow - Driven by rarity color */}
                            <div
                              className={`absolute inset-0 opacity-40 blur-[50px] rounded-2xl transition-opacity duration-1000 ${item.isWinner ? 'opacity-80' : 'opacity-35'}`}
                              style={{ backgroundColor: rarity.color }}
                            />
                            
                            {/* Animated Inner Shine for winners */}
                            {item.isWinner && (
                              <motion.div 
                                animate={{ opacity: [0.2, 0.5, 0.2] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent rounded-2xl"
                              />
                            )}

                            {/* Item Content */}
                            <div className="relative z-10 w-full flex flex-col items-center gap-4 h-full p-6">
                              <span
                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-colors ${item.isWinner ? 'bg-black/60' : 'bg-black/20'}`}
                                style={{ color: rarity.color, borderColor: `${rarity.color}60` }}
                              >
                                {rarity.label}
                              </span>
                              
                              <div className="flex-1 flex items-center justify-center w-full py-2 relative">
                                {isEmpty ? (
                                  <div className="relative">
                                    <div className="absolute inset-0 bg-white/5 blur-2xl rounded-full animate-pulse" />
                                    <div className="w-24 h-24 bg-gradient-to-br from-gray-800 to-black rounded-full border border-white/10 flex items-center justify-center overflow-hidden">
                                      <div className="w-full h-full bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)]" />
                                    </div>
                                  </div>
                                ) : (
                                  <img
                                    src={item.image}
                                    className={`max-h-[130px] max-w-full object-contain transition-all duration-700 contrast-125 ${
                                      item.isWinner 
                                        ? "drop-shadow-[0_0_30px_rgba(255,255,255,0.3)] scale-110" 
                                        : "drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)] opacity-90"
                                    }`}
                                    alt={item.name}
                                  />
                                )}
                              </div>

                              <div className="w-full text-center">
                                <p className={`font-black text-sm uppercase leading-tight line-clamp-2 tracking-tight transition-colors ${item.isWinner ? 'text-white' : 'text-ghost'}`}>
                                  {item.name}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </motion.div>
                  </div>
                </div>

                {/* Footer Section */}
                <div className="relative z-10 mt-12 text-center h-20">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-3"
                  >
                    {!spinning ? (
                       <motion.div 
                         initial={{ y: 20, opacity: 0 }}
                         animate={{ y: 0, opacity: 1 }}
                         className="flex flex-col items-center gap-2"
                       >
                         <div className="text-white font-black uppercase tracking-[0.5em] text-lg italic">
                           Выпал предмет!
                         </div>
                         <div className="w-12 h-1 bg-revenant-cyan rounded-full" />
                       </motion.div>
                    ) : (
                      <div className="text-revenant-cyan font-black uppercase tracking-[0.4em] text-sm animate-pulse">
                        Ожидайте, лента останавливается...
                      </div>
                    )}
                  </motion.div>
                </div>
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
            {filteredItems.map((item: any) => (
              <FadeIn key={item.id} direction="up" distance={10}>
                <div 
                  onClick={() => handleOpenItem(item)}
                  className="bg-[#0f172a] border border-white/10 rounded-xl overflow-hidden group hover:border-revenant-cyan/50 transition-all flex flex-col hover:shadow-[0_10px_40px_rgba(6,182,212,0.15)] cursor-pointer h-full relative"
                >
                  <div className="relative h-48 bg-[#050914] flex items-center justify-center overflow-hidden">
                    {/* Radial gradient background for item */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(30,41,59,0.9)_0%,rgba(5,9,20,1)_100%)] group-hover:bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.2)_0%,rgba(5,9,20,1)_100%)] transition-colors duration-500" />
                    
                    {/* Blurred background if fullImage is true to fill the sides elegantly */}
                    {item.fullImage && (
                      <div 
                        className="absolute inset-0 opacity-40 blur-md scale-110 group-hover:opacity-60 transition-opacity duration-500"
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
                          ? "w-full h-full object-contain drop-shadow-[0_10px_25px_rgba(0,0,0,0.9)]" 
                          : "w-4/5 h-4/5 object-contain drop-shadow-[0_15px_20px_rgba(0,0,0,0.7)] group-hover:scale-110 group-hover:rotate-2")
                      } 
                    />
                    
                    <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
                      <span className="px-2.5 py-1 bg-[#1e293b]/90 backdrop-blur-sm border border-white/10 rounded text-[10px] font-bold text-revenant-cyan uppercase tracking-widest shadow-lg">
                        {item.category || "Без категории"}
                      </span>
                      {item.amount > 1 && (
                        <span className="px-2.5 py-1 bg-revenant-highlight/30 backdrop-blur-sm border border-revenant-highlight/40 rounded text-[10px] font-black text-white uppercase tracking-widest shadow-lg">
                          x{item.amount}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-5 flex-grow flex flex-col relative z-20 bg-[#0f172a]">
                    <h3 className={`text-lg font-black mb-2 line-clamp-1 group-hover:scale-105 origin-left transition-all duration-300 text-style-${item.textStyle || 'default'} text-white`}>{item.name}</h3>
                    <p className="text-slate-400 text-xs mb-6 flex-grow line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                    
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Цена</span>
                        <span className="text-xl font-black text-white">{item.price} <span className="text-revenant-cyan text-sm">₽</span></span>
                      </div>
                      <button 
                        onClick={(e) => handlePurchase(item.id, 1, e)}
                        disabled={!!purchasing}
                        className="flex items-center gap-2 px-4 py-2 bg-revenant-cyan/20 text-revenant-cyan border border-revenant-cyan/30 rounded-md hover:bg-revenant-cyan hover:text-revenant-dark transition-all font-bold text-sm uppercase tracking-wider group-hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:scale-105 active:scale-95 disabled:opacity-50"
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

      {/* Daily Case Preview Modal */}
      <AnimatePresence>
        {showCasePreview && (
          <div
            className="fixed inset-0 z-[55] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
            onClick={() => !isOpeningCase && setShowCasePreview(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 24 }}
              transition={{ duration: 0.25 }}
              className="relative flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-surface shadow-[0_40px_120px_rgba(0,0,0,0.75)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-revenant-cyan to-transparent opacity-70" />

              <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
                <div className="w-full lg:w-[340px] border-b lg:border-b-0 lg:border-r border-white/10 bg-[radial-gradient(circle_at_top,rgba(6,182,212,0.16)_0%,rgba(5,9,20,1)_75%)] p-6 overflow-y-auto custom-scrollbar">
                  <button
                    onClick={() => setShowCasePreview(false)}
                    className="absolute right-4 top-4 z-30 rounded-full border border-white/10 bg-black/40 p-2 text-ghost transition-colors hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>

                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-revenant-cyan/20 bg-revenant-cyan/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-revenant-cyan">
                    <Gift className="h-4 w-4" />
                    Просмотр кейса
                  </div>

                  <div className="relative mx-auto mb-6 w-fit">
                    <div className="absolute inset-0 rounded-[2rem] bg-revenant-cyan/20 blur-3xl" />
                    <img
                      src="https://i.ibb.co/GQPHtRHr/deleteus-image-14.png"
                      alt="Daily Case"
                      className="relative z-10 h-56 w-56 rounded-[2rem] border border-white/10 object-cover shadow-[0_20px_60px_rgba(6,182,212,0.15)]"
                    />
                  </div>

                  <h3 className="text-3xl font-black uppercase tracking-tight text-white">Ежедневный кейс</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ghost-light">
                    Перед открытием можно посмотреть редкости, шансы и весь пул предметов. После подтверждения запускается длинная рулетка с плавным замедлением.
                  </p>

                  <div className="mt-6 space-y-3">
                    {rarityChances.map((rarity) => (
                      <div
                        key={rarity.key}
                        className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div
                              className="text-xs font-black uppercase tracking-[0.25em]"
                              style={{ color: rarity.color }}
                            >
                              {rarity.label}
                            </div>
                            <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-ghost">
                              {rarity.itemCount} предметов в пуле
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-black text-white">{formatChance(rarity.chance)}</div>
                            <div className="text-[10px] uppercase tracking-[0.2em] text-ghost">шанс редкости</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleOpenDailyCase}
                    disabled={!caseStatus.canOpen || isOpeningCase}
                    className={`mt-6 flex w-full items-center justify-center gap-3 rounded-2xl px-6 py-4 text-sm font-black uppercase tracking-[0.25em] transition-all ${
                      caseStatus.canOpen
                        ? "bg-revenant-cyan text-revenant-dark hover:shadow-[0_0_30px_rgba(6,182,212,0.45)]"
                        : "cursor-not-allowed border border-white/10 bg-white/[0.06] text-ghost"
                    }`}
                  >
                    {isOpeningCase ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Открываем
                      </>
                    ) : caseStatus.canOpen ? (
                      <>
                        <Trophy className="h-5 w-5" />
                        Открыть кейс
                      </>
                    ) : (
                      <>
                        <Clock3 className="h-5 w-5" />
                        Доступно через {caseStatus.hoursLeft}ч.
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-1 min-w-0 flex-col bg-surface">
                  <div className="border-b border-white/10 px-6 py-5 shrink-0">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xl font-black uppercase tracking-[0.18em] text-white">
                          Возможный дроп
                        </h4>
                        <p className="mt-1 text-sm text-ghost">
                          Реальные предметы, которые могут выпасть из кейса.
                        </p>
                      </div>
                      <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[10px] font-black uppercase tracking-[0.28em] text-ghost-light">
                        {caseDropItems.length} предметов
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {caseDropItems.map((item) => {
                        const rarity = (RARITIES as any)[item.rarity];

                        return (
                          <div
                            key={`${item.name}-${item.rarity}`}
                            className="group relative min-h-[260px] overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#0f172a] p-5 transition-all hover:-translate-y-1 hover:border-revenant-cyan/30 hover:shadow-[0_10px_30px_rgba(6,182,212,0.1)]"
                          >
                          <div
                            className="absolute inset-0 opacity-20 blur-3xl transition-opacity group-hover:opacity-30"
                            style={{ backgroundColor: rarity.color }}
                          />
                          <div
                            className="absolute inset-x-0 top-0 h-1"
                            style={{ backgroundColor: rarity.color }}
                          />
                          <div className="relative z-10 flex h-full flex-col">
                            <div className="mb-4 flex items-start justify-between gap-4">
                              <span
                                className="rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.25em]"
                                style={{ color: rarity.color, borderColor: `${rarity.color}40` }}
                              >
                                {rarity.label}
                              </span>
                              <span className="text-right text-[10px] font-bold uppercase tracking-[0.18em] text-ghost">
                                {formatChance(
                                  rarityChances.find((entry) => entry.key === item.rarity)!.chance /
                                    rarityChances.find((entry) => entry.key === item.rarity)!.itemCount
                                )} на предмет
                              </span>
                            </div>

                            <div className="mb-5 flex h-32 items-center justify-center rounded-[1.4rem] border border-white/5 bg-black/25 p-4">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-28 w-28 object-contain drop-shadow-[0_15px_25px_rgba(0,0,0,0.5)]"
                              />
                            </div>

                            <div className="mt-auto">
                              <h5 className="line-clamp-2 text-lg font-black text-white">{item.name}</h5>
                              <div className="mt-2 text-xs uppercase tracking-[0.18em] text-ghost">
                                Переработка: <span className="font-black text-white">+{item.recycleValue} ₽</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Item Details Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedItem(null)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-surface border border-surfaceBorder rounded-2xl w-full max-w-4xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col md:flex-row max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-96 bg-background flex items-center justify-center md:w-2/5 shrink-0 overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0%,rgba(5,9,20,1)_100%)]" />
                
                {selectedItem.fullImage && (
                  <div 
                    className="absolute inset-0 opacity-40 blur-xl scale-110"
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
                    "relative z-10 " + 
                    (selectedItem.fullImage ? "w-full h-full object-contain" : "w-4/5 h-4/5 object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)]")
                  } 
                />
                
                <div className="absolute top-4 right-4 z-20">
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="p-2 bg-surface/80 backdrop-blur-sm border border-surfaceBorder rounded-full text-ghost hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="p-8 flex-grow overflow-y-auto custom-scrollbar">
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
                  {purchasing === selectedItem.id ? "Обработка..." : "Оплатить и получить"}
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
              className="relative w-full max-w-xl overflow-hidden rounded-[2rem] border border-white/10 bg-surface shadow-[0_0_100px_rgba(0,0,0,1)]"
            >
              <div className="absolute top-0 left-0 h-1 w-full" style={{ backgroundColor: (RARITIES as any)[winningItem.rarity].color }} />
              <div
                className="absolute inset-0 opacity-15 blur-3xl"
                style={{ backgroundColor: (RARITIES as any)[winningItem.rarity].color }}
              />
              
              <div className="relative p-8 text-center">
                <div className="mb-3">
                  <span className="rounded-full border px-4 py-1 text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: (RARITIES as any)[winningItem.rarity].color, borderColor: (RARITIES as any)[winningItem.rarity].color + '40' }}>
                    {(RARITIES as any)[winningItem.rarity].label}
                  </span>
                </div>
                
                {winningItem.rarity === "EMPTY" ? (
                  <>
                    <h3 className="mb-2 text-3xl font-black uppercase italic tracking-tighter text-white">Упс... Пусто!</h3>
                    <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-ghost-light">
                      В этот раз удача была не на вашей стороне. Черная дыра поглотила предмет, но завтра обязательно повезет больше!
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="mb-2 text-3xl font-black uppercase italic tracking-tighter text-white">Твой выигрыш!</h3>
                    <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-ghost-light">
                      Рулетка остановилась на предмете ниже. Можешь сразу забрать его в инвентарь или переработать в баланс сайта.
                    </p>
                  </>
                )}
                
                <div className={`relative mx-auto mb-8 w-full max-w-sm overflow-hidden rounded-[2rem] border p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] ${winningItem.rarity === "EMPTY" ? 'border-white/5 bg-black' : 'border-white/20 bg-[#0f172a]'}`}>
                  <div className="absolute inset-0 opacity-40 blur-3xl" style={{ backgroundColor: (RARITIES as any)[winningItem.rarity].color }} />
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="relative mb-6 h-48 w-48 flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full blur-3xl opacity-40" style={{ backgroundColor: (RARITIES as any)[winningItem.rarity].color }} />
                      {winningItem.rarity === "EMPTY" ? (
                        <div className="relative w-32 h-32 bg-gradient-to-br from-gray-800 to-black rounded-full border border-white/10 flex items-center justify-center overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)]">
                          <div className="w-full h-full bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)]" />
                          <div className="absolute inset-0 bg-white/5 blur-xl animate-pulse" />
                        </div>
                      ) : (
                        <img src={winningItem.image} alt={winningItem.name} className="relative z-10 h-full w-full object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)] scale-110 contrast-125" />
                      )}
                    </div>
                    <h4 className="text-2xl font-black text-white drop-shadow-sm">{winningItem.name}</h4>
                    
                    {winningItem.rarity !== "EMPTY" && (
                      <div className="mt-4 grid w-full grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-white/10 bg-[#1e293b] p-4 text-left">
                          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Редкость</div>
                          <div className="mt-2 text-sm font-black" style={{ color: (RARITIES as any)[winningItem.rarity].color }}>
                            {(RARITIES as any)[winningItem.rarity].label}
                          </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-[#1e293b] p-4 text-left">
                          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Переработка</div>
                          <div className="mt-2 text-sm font-black text-white">+{winningItem.recycleValue} ₽</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {winningItem.rarity === "EMPTY" ? (
                  <button 
                    onClick={() => handleDropDecision("claim")}
                    disabled={!!dropActionLoading}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-sm font-black uppercase tracking-widest text-white transition-all hover:bg-white/10 disabled:opacity-50"
                  >
                    {dropActionLoading ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : "Попробовать завтра"}
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => handleDropDecision("recycle")}
                      disabled={!!dropActionLoading}
                      className="group flex flex-col items-center gap-2 rounded-2xl border border-surfaceBorder bg-background/50 p-4 transition-all hover:border-revenant-cyan/50 hover:bg-revenant-cyan/5 disabled:opacity-60"
                    >
                      {dropActionLoading === "recycle" ? (
                        <Loader2 className="h-6 w-6 animate-spin text-revenant-cyan" />
                      ) : (
                        <Coins className="h-6 w-6 text-revenant-cyan transition-transform group-hover:scale-110" />
                      )}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-ghost uppercase tracking-widest">Распылить</span>
                        <span className="text-lg font-black text-white">+{winningItem.recycleValue}₽</span>
                      </div>
                    </button>
                    
                    <button 
                      onClick={() => handleDropDecision("claim")}
                      disabled={!!dropActionLoading}
                      className="group flex flex-col items-center gap-2 rounded-2xl border border-revenant-cyan bg-revenant-cyan p-4 transition-all hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:opacity-60"
                    >
                      {dropActionLoading === "claim" ? (
                        <Loader2 className="h-6 w-6 animate-spin text-revenant-dark" />
                      ) : (
                        <PackageOpen className="h-6 w-6 text-revenant-dark transition-transform group-hover:scale-110" />
                      )}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-revenant-dark/60 uppercase tracking-widest">Забрать</span>
                        <span className="text-lg font-black text-revenant-dark">В инвентарь</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  </div>
  </>
  );
}
