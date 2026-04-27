"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { RARITIES, CASE_ITEMS } from "./constants";

export async function openDailyCase() {
  const session: any = await getServerSession(getAuthOptions());
  if (!session?.user) return { success: false, error: "Войдите, чтобы открыть кейс" };

  try {
    const [user, siteSetting] = await Promise.all([
      prisma.user.findUnique({ where: { steamId: session.user.steamId } }),
      prisma.siteSetting.findUnique({ where: { id: "global" } }),
    ]);
    if (!user) return { success: false, error: "Пользователь не найден" };

    const isUnlimitedAdmin = Boolean(session.user.isAdmin && siteSetting?.adminInfiniteCases);

    const now = new Date();
    if (!isUnlimitedAdmin && user.lastCaseOpen) {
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
    
    // Get user's last drop to prevent identical consecutive drops if possible
    const lastDrop = await prisma.caseDrop.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    let selectedItem = itemsInRarity[Math.floor(Math.random() * itemsInRarity.length)];
    
    // If we have more than one item in this rarity, try to pick a different one than last time
    if (itemsInRarity.length > 1 && lastDrop && selectedItem.name === lastDrop.itemName) {
      selectedItem = itemsInRarity.filter(i => i.name !== lastDrop.itemName)[Math.floor(Math.random() * (itemsInRarity.length - 1))];
    }

    // Create drop record and update cooldown
    const drop = await prisma.$transaction(async (tx) => {
      if (!isUnlimitedAdmin) {
        await tx.user.update({
          where: { id: user.id },
          data: { lastCaseOpen: now }
        });
      }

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
      
      // If not in DB, create a hidden service item for it. 
      // These items have category "Drops" and are filtered out from the shop in shop/page.tsx
      if (!dbItem) {
        dbItem = await prisma.item.create({
          data: {
            name: drop.itemName,
            price: itemInfo.recycleValue * 2,
            command: itemInfo.command,
            category: "Drops",
            image: drop.imageUrl,
            amount: itemInfo.amount || 1,
          }
        });
      } else if (dbItem.amount !== itemInfo.amount) {
        // Update amount if it changed in constants
        dbItem = await prisma.item.update({
          where: { id: dbItem.id },
          data: { amount: itemInfo.amount || 1 }
        });
      }

      await prisma.$transaction(async (tx) => {
        await tx.caseDrop.update({ where: { id: dropId }, data: { claimed: true } });
        await tx.purchase.create({
          data: {
            userId: drop.userId,
            itemId: dbItem!.id,
            amount: 0,
            quantity: 1,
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

    const [user, siteSetting] = await Promise.all([
      prisma.user.findUnique({ where: { steamId: session.user.steamId } }),
      prisma.siteSetting.findUnique({ where: { id: "global" } }),
    ]);
    if (!user) return { canOpen: false };

    const isUnlimitedAdmin = Boolean(session.user.isAdmin && siteSetting?.adminInfiniteCases);
    if (isUnlimitedAdmin) {
      return { canOpen: true, hoursLeft: 0, isUnlimited: true };
    }

    if (!user.lastCaseOpen) return { canOpen: true };

    const now = new Date();
    const diff = now.getTime() - user.lastCaseOpen.getTime();
    const hoursLeft = 24 - diff / (1000 * 60 * 60);

    return { 
        canOpen: hoursLeft <= 0,
        hoursLeft: Math.max(0, Math.ceil(hoursLeft)),
        isUnlimited: false,
    };
}
