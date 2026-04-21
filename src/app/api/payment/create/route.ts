import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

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
        method: method, // SBP or CRYPTO
        status: "PENDING",
      },
    });

    const merchantId = process.env.PAYMENT_MERCHANT_ID;
    const apiKey = process.env.PAYMENT_API_KEY;
    const apiUrl = process.env.PAYMENT_API_URL;

    // Payment Gateway Logic (Mocking the request to the payment provider)
    // In a real scenario, we would send a request to the provider's API
    // Example: const response = await fetch(`${apiUrl}/create`, { ... })
    
    // For now, we simulate the payment URL. 
    // Usually, you'd send: merchant_id, amount, order_id (transaction.id), currency, sign
    const sign = crypto
      .createHash("sha256")
      .update(`${merchantId}:${amount}:RUB:${transaction.id}:${apiKey}`)
      .digest("hex");

    // This URL depends on the specific payment provider's documentation.
    // Given the URL provided in the search, we'll construct a plausible checkout link.
    const checkoutUrl = `https://dev.bpcbt.com/payment/checkout?merchant_id=${merchantId}&amount=${amount}&order_id=${transaction.id}&currency=RUB&sign=${sign}&method=${method}`;

    return NextResponse.json({ 
      success: true, 
      url: checkoutUrl,
      transactionId: transaction.id 
    });

  } catch (error: any) {
    console.error("Payment creation error:", error);
    return NextResponse.json({ error: "Ошибка при создании платежа" }, { status: 500 });
  }
}
