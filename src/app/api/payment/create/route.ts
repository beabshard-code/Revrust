import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session: any = await getServerSession(getAuthOptions());
    if (!session?.user) {
      return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
    }

    const { amount, method } = await req.json();

    if (!amount || amount < 10) {
      return NextResponse.json({ error: "Минимальная сумма пополнения 10 ₽" }, { status: 400 });
    }

    // Create a transaction in our DB
    const transaction = await prisma.transaction.create({
      data: {
        userId: session.user.id,
        amount: parseFloat(amount),
        method: method === 2 ? "SBP" : "CRYPTO", // Map ID to string for our DB
        status: "PENDING",
      },
    });

    const merchantId = process.env.PAYMENT_MERCHANT_ID;
    const apiKey = process.env.PAYMENT_API_KEY;
    const apiUrl = process.env.PAYMENT_API_URL;
    const siteUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

    // Platega API Request
    const response = await fetch(apiUrl!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-MerchantId": merchantId!,
        "X-Secret": apiKey!,
      },
      body: JSON.stringify({
        paymentMethod: method, // 2 for SBP, 13 for Crypto
        paymentDetails: {
          amount: parseFloat(amount),
          currency: "RUB"
        },
        description: `Пополнение баланса RevenantRust - ${session.user.name}`,
        return: `${siteUrl}/profile?status=success`,
        failedUrl: `${siteUrl}/profile?status=fail`,
        payload: transaction.id // Pass our transaction ID to identify it in callback
      }),
    });

    const data = await response.json();

    if (data.redirect) {
      // Update transaction with external ID if provided
      if (data.transactionId) {
        await prisma.transaction.update({
          where: { id: transaction.id },
          data: { externalId: data.transactionId }
        });
      }

      return NextResponse.json({ 
        success: true, 
        url: data.redirect,
        transactionId: transaction.id 
      });
    } else {
      console.error("Platega API error:", data);
      return NextResponse.json({ error: "Ошибка платежного шлюза: " + (data.title || "Не удалось создать платеж") }, { status: 400 });
    }

  } catch (error: any) {
    console.error("Payment creation error:", error);
    return NextResponse.json({ error: "Ошибка при создании платежа" }, { status: 500 });
  }
}
