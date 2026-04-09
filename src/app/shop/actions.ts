"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { rcon } from "@/lib/rcon";

export async function purchaseItem(itemId: string) {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user) {
    return { success: false, error: "Вы должны войти в систему, чтобы совершить покупку" };
  }

  try {
    // 1. Get user and item data
    const user = await prisma.user.findUnique({
      where: { steamId: session.user.steamId }
    });

    const item = await prisma.item.findUnique({
      where: { id: itemId }
    });

    if (!user || !item) {
      return { success: false, error: "Пользователь или товар не найдены" };
    }

    // 2. Check balance
    if (user.balance < item.price) {
      return { success: false, error: "Недостаточно средств на балансе" };
    }

    // 3. Perform transaction
    const result = await prisma.$transaction(async (tx) => {
      // Deduct balance
      await tx.user.update({
        where: { id: user.id },
        data: { balance: { decrement: item.price } }
      });

      // Create purchase record
      const purchase = await tx.purchase.create({
        data: {
          userId: user.id,
          itemId: item.id,
          amount: item.price,
          status: "PENDING" // Now it waits for the user to claim it in-game
        }
      });

      return purchase;
    });

    revalidatePath("/shop");
    revalidatePath("/profile");
    
    return { success: true, purchase: result };
  } catch (error: any) {
    console.error("Purchase error:", error);
    return { success: false, error: "Произошла ошибка при обработке покупки: " + (error?.message || "Неизвестная ошибка") };
  }
}

export async function claimItem(purchaseId: string) {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user) {
    return { success: false, error: "Вы должны войти в систему" };
  }

  try {
    const purchase = await prisma.purchase.findUnique({
      where: { id: purchaseId },
      include: { item: true, user: true }
    });

    if (!purchase) {
      return { success: false, error: "Покупка не найдена" };
    }

    if (purchase.user.steamId !== session.user.steamId) {
      return { success: false, error: "Нет доступа" };
    }

    if (purchase.status !== "PENDING") {
      return { success: false, error: "Предмет уже выдан или недоступен" };
    }

    // Run RCON command if exists
    if (purchase.item.command) {
      try {
        const command = purchase.item.command.replace("{{steamid}}", purchase.user.steamId);
        await rcon.send(command);
      } catch (rconError) {
        console.error("RCON error during claim:", rconError);
        return { success: false, error: "Сервер недоступен. Попробуйте забрать позже." };
      }
    }

    // Update status
    await prisma.purchase.update({
      where: { id: purchase.id },
      data: { status: "COMPLETED" }
    });

    revalidatePath("/profile");
    
    return { success: true };
  } catch (error: any) {
    console.error("Claim error:", error);
    return { success: false, error: "Произошла ошибка при выдаче: " + (error?.message || "Неизвестная ошибка") };
  }
}
