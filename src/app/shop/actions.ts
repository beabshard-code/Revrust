"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { rcon } from "@/lib/rcon";

export async function purchaseItem(itemId: string, quantity: number = 1, variantIndex?: number) {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user) {
    return { success: false, error: "Вы должны войти в систему, чтобы совершить покупку" };
  }

  if (quantity < 1) {
    return { success: false, error: "Количество должно быть больше 0" };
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

    let price = item.price;
    let customCommand = null;

    // Handle variants if provided
    if (variantIndex !== undefined && item.metadata) {
      const metadata = item.metadata as any;
      if (metadata.variants && metadata.variants[variantIndex]) {
        const variant = metadata.variants[variantIndex];
        price = variant.price;
        customCommand = variant.command;
      }
    }

    const totalCost = price * quantity;

    // 2. Check balance
    if (user.balance < totalCost) {
      return { success: false, error: "Недостаточно средств на балансе" };
    }

    // 3. Perform transaction
    const result = await prisma.$transaction(async (tx) => {
      // Deduct balance
      await tx.user.update({
        where: { id: user.id },
        data: { balance: { decrement: totalCost } }
      });

      // Create purchase record
      const purchase = await tx.purchase.create({
        data: {
          userId: user.id,
          itemId: item.id,
          amount: totalCost,
          quantity: quantity,
          status: "PENDING",
          customCommand: customCommand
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

    // Use customCommand from purchase if it exists, otherwise use item.command
    const commandToRun = purchase.customCommand || purchase.item.command;

    // Run RCON command if exists
    if (commandToRun) {
      try {
        // Split command by semicolon if multiple commands are provided
        const rawCommands = commandToRun.split(";");
        
        for (let rawCommand of rawCommands) {
          rawCommand = rawCommand.trim();
          if (!rawCommand) continue;

          let command = rawCommand
            .split("{{steamid}}").join(purchase.user.steamId)
            .split("{steamid}").join(purchase.user.steamId);
          
          // Fallback to steamId from session if for some reason purchase.user.steamId is missing
          if (!command.includes(purchase.user.steamId) && (command.includes("{{steamid}}") || command.includes("{steamid}"))) {
             console.log(`[Shop] Warning: steamId placeholder replacement failed for purchase user, trying session user`);
             command = rawCommand
              .split("{{steamid}}").join(session.user.steamId)
              .split("{steamid}").join(session.user.steamId);
          }
          
          // Обработка количества: только если это команда выдачи и количество > 1
          if (purchase.quantity > 1 && (command.includes("giveto") || command.includes("give"))) {
            const parts = command.split(" ");
            const lastPart = parts[parts.length - 1];
            const baseAmount = parseInt(lastPart);
            
            if (!isNaN(baseAmount)) {
              const totalAmount = purchase.quantity * baseAmount;
              parts[parts.length - 1] = totalAmount.toString();
              command = parts.join(" ");
            }
          }
          
          console.log(`[Shop] Executing RCON: ${command}`);
          await rcon.send(command);
          
          // Add a small delay between commands to prevent connection flooding
          if (rawCommands.length > 1) {
            await new Promise(resolve => setTimeout(resolve, 200));
          }
        }
      } catch (rconError: any) {
        console.error("RCON error during claim:", rconError);
        const errorMsg = rconError?.message || "";
        if (errorMsg.includes("Timeout")) {
          return { success: false, error: "Сервер долго не отвечает. Проверьте, что вы в сети на сервере." };
        }
        return { success: false, error: "Сервер недоступен (ошибка соединения). Попробуйте забрать позже." };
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
