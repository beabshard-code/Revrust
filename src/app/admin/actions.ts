"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateBalance(steamId: string, amount: number) {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user?.isAdmin) {
    return { success: false, error: "У вас нет прав администратора" };
  }

  try {
    const user = await prisma.user.update({
      where: { steamId },
      data: {
        balance: {
          increment: amount,
        },
      },
    });

    revalidatePath("/admin");
    return { success: true, user };
  } catch (error) {
    console.error("Failed to update balance:", error);
    return { success: false, error: "Не удалось обновить баланс в базе данных" };
  }
}

export async function addItem(formData: FormData) {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user?.isAdmin) {
    return { success: false, error: "У вас нет прав администратора" };
  }

  const id = formData.get("id")?.toString();
  const name = formData.get("name")?.toString();
  const description = formData.get("description")?.toString();
  const priceRaw = formData.get("price")?.toString()?.replace(",", ".");
  const price = priceRaw ? parseFloat(priceRaw) : NaN;
  const category = formData.get("category")?.toString() || "Ресурсы";
  const textStyle = formData.get("textStyle")?.toString() || "default";
  const command = formData.get("command")?.toString();
  const image = formData.get("image")?.toString();
  const fullImage = formData.get("fullImage") === "on";

  if (!name || isNaN(price)) {
    return { success: false, error: "Название и цена обязательны" };
  }

  try {
    const data = {
      name,
      description: description || null,
      price,
      category,
      textStyle,
      command: command || null,
      fullImage,
      image: image || "https://files.facepunch.com/rust/item/box.wooden.large_512.png",
    };

    if (id && id.length > 0) {
      console.log("Updating item with id:", id, "and data:", data);
      await prisma.item.update({
        where: { id },
        data,
      });
    } else {
      console.log("Creating new item with data:", data);
      await prisma.item.create({
        data,
      });
    }

    revalidatePath("/admin");
    revalidatePath("/shop");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to save item:", error);
    return { success: false, error: "Не удалось сохранить товар в базе данных: " + (error?.message || "Неизвестная ошибка") };
  }
}

export async function deleteItem(id: string) {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user?.isAdmin) {
    return { success: false, error: "У вас нет прав администратора" };
  }

  try {
    // Сначала удаляем все покупки, связанные с этим товаром
    await prisma.purchase.deleteMany({
      where: { itemId: id },
    });

    // Затем удаляем сам товар
    await prisma.item.delete({
      where: { id },
    });

    revalidatePath("/admin");
    revalidatePath("/shop");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to delete item:", error);
    return { success: false, error: "Не удалось удалить товар: " + (error?.message || "Неизвестная ошибка") };
  }
}

export async function toggleAdminInfiniteCases() {
  const session: any = await getServerSession(getAuthOptions());

  if (!session?.user?.isAdmin) {
    return;
  }

  try {
    const current = await prisma.siteSetting.upsert({
      where: { id: "global" },
      update: {},
      create: { id: "global" },
    });

    const updated = await prisma.siteSetting.update({
      where: { id: "global" },
      data: { adminInfiniteCases: !current.adminInfiniteCases },
    });

    revalidatePath("/admin");
    revalidatePath("/shop");
  } catch (error: any) {
    console.error("Failed to toggle admin infinite cases:", error);
  }
}
