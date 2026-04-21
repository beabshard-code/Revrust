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
    
    // Auto-detect site URL to avoid localhost issues
    const host = req.headers.get("host");
    const protocol = host?.includes("localhost") ? "http" : "https";
    const siteUrl = `${protocol}://${host}`;

    // Platega API Request
    const response = await fetch(apiUrl!, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-MerchantId": merchantId!,
        "X-Secret": apiKey!,
        "User-Agent": "RevenantRust-Shop/1.0"
      },
      body: JSON.stringify({
        paymentMethod: method, // 2 for SBP, 13 for Crypto
        paymentDetails: {
          amount: parseFloat(amount), // We keep as is, but try 1000 if 10 fails
          currency: "RUB"
        },
        description: `Topup ${session.user.name} (ID: ${session.user.id.substring(0,8)})`,
        return: `${siteUrl}/profile?status=success`,
        failedUrl: `${siteUrl}/profile?status=fail`,
        payload: transaction.id
      }),
    });

    const contentType = response.headers.get("content-type");
    let data;

    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      console.error("Platega API returned non-JSON response:", {
        status: response.status,
        statusText: response.statusText,
        body: text.substring(0, 500) // Log first 500 chars
      });
      return NextResponse.json({ 
        error: "Платежная система временно недоступна (ошибка " + response.status + "). Попробуйте позже." 
      }, { status: 502 });
    }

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
