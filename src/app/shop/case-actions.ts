"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export const RARITIES = {
  LEGENDARY: { label: "Легендарный", color: "#EAB308", weight: 1 }, // Yellow
  MYTHIC: { label: "Мифический", color: "#EF4444", weight: 3 },    // Red
  EPIC: { label: "Эпический", color: "#A855F7", weight: 10 },     // Purple
  RARE: { label: "Редкий", color: "#22C55E", weight: 25 },        // Green
  COMMON: { label: "Обычный", color: "#3B82F6", weight: 61 },     // Blue
};

const CASE_ITEMS = [
  // Legendary (Chance: ~1%)
  { name: "Building Skin - Навсегда", rarity: "LEGENDARY", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 400, command: "grantperm {{steamid}} buildingskins.use" },
  { name: "MAGMA KIT - 7D", rarity: "LEGENDARY", image: "https://s.fotora.ru/9fc3c4e35590d30d.png", recycleValue: 275, command: "grantperm {{steamid}} kits.MAGMA 7d" },
  { name: "Сера (100000 штук)", rarity: "LEGENDARY", image: "https://files.facepunch.com/rust/item/sulfur_512.png", recycleValue: 1000, command: "giveto {{steamid}} sulfur 100000" },

  // Mythic (Chance: ~3%)
  { name: "Building Skin - 30D", rarity: "MYTHIC", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 225, command: "grantperm {{steamid}} buildingskins.use 30d" },
  { name: "Skin - 30D", rarity: "MYTHIC", image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png", recycleValue: 175, command: "grantperm {{steamid}} xskinmenu.use 30d" },
  { name: "Винтовка L96", rarity: "MYTHIC", image: "https://files.facepunch.com/rust/item/rifle.l96_512.png", recycleValue: 125, command: "giveto {{steamid}} rifle.l96 1" },

  // Epic (Chance: ~10%)
  { name: "Building Skin - 14D", rarity: "EPIC", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 150, command: "grantperm {{steamid}} buildingskins.use 14d" },
  { name: "Skin - 14D", rarity: "EPIC", image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png", recycleValue: 125, command: "grantperm {{steamid}} xskinmenu.use 14d" },
  { name: "Штурмовая винтовка", rarity: "EPIC", image: "https://rustwiki.su/images/9/9e/Tempered_AK47.png", recycleValue: 85, command: "giveto {{steamid}} rifle.ak 1" },
  { name: "Болтовая винтовка", rarity: "EPIC", image: "https://files.facepunch.com/rust/item/rifle.bolt_512.png", recycleValue: 62, command: "giveto {{steamid}} rifle.bolt 1" },
  { name: "Ракетница", rarity: "EPIC", image: "https://rustexplore.com/images/rocket.launcher.webp", recycleValue: 37, command: "giveto {{steamid}} launcher.rocket 1" },

  // Rare (Chance: ~25%)
  { name: "Building Skin - 7D", rarity: "RARE", image: "https://i.ibb.co/1Gj4ytYX/deleteus-image-12.png", recycleValue: 100, command: "grantperm {{steamid}} buildingskins.use 7d" },
  { name: "Skin - 7D", rarity: "RARE", image: "https://i.ibb.co/zVN1p4vS/deleteus-image-13.png", recycleValue: 75, command: "grantperm {{steamid}} xskinmenu.use 7d" },
  { name: "MP5A4", rarity: "RARE", image: "https://files.facepunch.com/rust/item/smg.mp5_512.png", recycleValue: 47, command: "giveto {{steamid}} smg.mp5 1" },
  { name: "Томпсон", rarity: "RARE", image: "https://files.facepunch.com/rust/item/smg.thompson_512.png", recycleValue: 37, command: "giveto {{steamid}} smg.thompson 1" },
  { name: "Прицел 16х", rarity: "RARE", image: "https://rustexplore.com/images/weapon.mod.8x.scope.webp", recycleValue: 62, command: "giveto {{steamid}} weapon.mod.scoped16x 1" },
  { name: "Красная ключ-карта", rarity: "RARE", image: "https://files.facepunch.com/rust/item/keycard_red_512.png", recycleValue: 62, command: "giveto {{steamid}} keycard_red 1" },

  // Common (Chance: ~61%)
  { name: "Уголь (1000 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/charcoal_512.png", recycleValue: 50, command: "giveto {{steamid}} charcoal 1000" },
  { name: "Ткань (500 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/cloth_512.png", recycleValue: 37, command: "giveto {{steamid}} cloth 500" },
  { name: "МВК (100 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/metal.refined_512.png", recycleValue: 75, command: "giveto {{steamid}} metal.refined 100" },
  { name: "Фрагменты металла (1500 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/metal.fragments_512.png", recycleValue: 25, command: "giveto {{steamid}} metal.fragments 1500" },
  { name: "Металлолом (150 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/scrap_512.png", recycleValue: 35, command: "giveto {{steamid}} scrap 150" },
  { name: "Дерево (5000 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/wood_512.png", recycleValue: 75, command: "giveto {{steamid}} wood 5000" },
  { name: "Камень (5000 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/stones_512.png", recycleValue: 75, command: "giveto {{steamid}} stones 5000" },
  { name: "Топливо низкого качества (500 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/lowgradefuel_512.png", recycleValue: 25, command: "giveto {{steamid}} lowgradefuel 500" },
  { name: "Сера (1000 штук)", rarity: "COMMON", image: "https://files.facepunch.com/rust/item/sulfur_512.png", recycleValue: 70, command: "giveto {{steamid}} sulfur 1000" },
];

export async function openDailyCase() {
  const session: any = await getServerSession(getAuthOptions());
  if (!session?.user) return { success: false, error: "Войдите, чтобы открыть кейс" };

  try {
    const user = await prisma.user.findUnique({ where: { steamId: session.user.steamId } });
    if (!user) return { success: false, error: "Пользователь не найден" };

    const now = new Date();
    if (user.lastCaseOpen) {
      const diff = now.getTime() - user.lastCaseOpen.getTime();
      const hoursLeft = 24 - diff / (1000 * 60 * 60);
      if (hoursLeft > 0) {
        return { success: false, error: `Кейс будет доступен через ${Math.ceil(hoursLeft)} ч.` };
      }
    }

    // Weighted random selection
    const totalWeight = Object.values(RARITIES).reduce((acc, r) => acc + r.weight, 0);
    let random = Math.random() * totalWeight;
    let selectedRarity = "COMMON";
    
    for (const [rarity, data] of Object.entries(RARITIES)) {
      if (random < data.weight) {
        selectedRarity = rarity;
        break;
      }
      random -= data.weight;
    }

    const itemsInRarity = CASE_ITEMS.filter(i => i.rarity === selectedRarity);
    const selectedItem = itemsInRarity[Math.floor(Math.random() * itemsInRarity.length)];

    // Create drop record and update cooldown
    const drop = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { lastCaseOpen: now }
      });

      return await tx.caseDrop.create({
        data: {
          userId: user.id,
          itemName: selectedItem.name,
          rarity: selectedItem.rarity,
          imageUrl: selectedItem.image,
        }
      });
    });

    revalidatePath("/shop");
    return { success: true, drop, item: selectedItem };
  } catch (error) {
    console.error("Case open error:", error);
    return { success: false, error: "Ошибка при открытии кейса" };
  }
}

export async function handleDropAction(dropId: string, action: "claim" | "recycle") {
  const session: any = await getServerSession(getAuthOptions());
  if (!session?.user) return { success: false, error: "Войдите в систему" };

  try {
    const drop = await prisma.caseDrop.findUnique({
      where: { id: dropId },
      include: { user: true }
    });

    if (!drop || drop.user.steamId !== session.user.steamId) return { success: false, error: "Дроп не найден" };
    if (drop.claimed || drop.recycled) return { success: false, error: "Действие уже выполнено" };

    const itemInfo = CASE_ITEMS.find(i => i.name === drop.itemName);
    if (!itemInfo) return { success: false, error: "Данные о предмете не найдены" };

    if (action === "claim") {
      // Find or create item in DB to match command
      let dbItem = await prisma.item.findFirst({ where: { name: drop.itemName } });
      
      // If not in DB, create a hidden service item for it
      if (!dbItem) {
        dbItem = await prisma.item.create({
          data: {
            name: drop.itemName,
            price: itemInfo.recycleValue * 2,
            command: itemInfo.command,
            category: "Drops",
            image: drop.imageUrl,
          }
        });
      }

      await prisma.$transaction(async (tx) => {
        await tx.caseDrop.update({ where: { id: dropId }, data: { claimed: true } });
        await tx.purchase.create({
          data: {
            userId: drop.userId,
            itemId: dbItem!.id,
            amount: 0,
            status: "PENDING",
          }
        });
      });
      revalidatePath("/profile");
    } else {
      await prisma.$transaction(async (tx) => {
        await tx.caseDrop.update({ where: { id: dropId }, data: { recycled: true } });
        await tx.user.update({
          where: { id: drop.userId },
          data: { balance: { increment: itemInfo.recycleValue } }
        });
      });
    }

    revalidatePath("/shop");
    return { success: true };
  } catch (error) {
    console.error("Drop action error:", error);
    return { success: false, error: "Ошибка при выполнении действия" };
  }
}

export async function getRecentDrops() {
  try {
    return await prisma.caseDrop.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { username: true, avatar: true } } }
    });
  } catch (error) {
    return [];
  }
}

export async function getUserCaseStatus() {
    const session: any = await getServerSession(getAuthOptions());
    if (!session?.user) return { canOpen: false };

    const user = await prisma.user.findUnique({ where: { steamId: session.user.steamId } });
    if (!user) return { canOpen: false };

    if (!user.lastCaseOpen) return { canOpen: true };

    const now = new Date();
    const diff = now.getTime() - user.lastCaseOpen.getTime();
    const hoursLeft = 24 - diff / (1000 * 60 * 60);

    return { 
        canOpen: hoursLeft <= 0,
        hoursLeft: Math.max(0, Math.ceil(hoursLeft))
    };
}
