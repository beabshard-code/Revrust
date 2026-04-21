import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    // Platega sends X-MerchantId and X-Secret in headers for security
    const xMerchantId = req.headers.get("X-MerchantId");
    const xSecret = req.headers.get("X-Secret");

    const merchantId = process.env.PAYMENT_MERCHANT_ID;
    const apiKey = process.env.PAYMENT_API_KEY;

    // Verify headers
    if (xMerchantId !== merchantId || xSecret !== apiKey) {
      console.error("Invalid Platega callback headers");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { payload, status, paymentDetails, transactionId } = body;

    // Success status in Platega is CONFIRMED
    if (status !== "CONFIRMED") {
      console.log(`Payment status for ${transactionId} is ${status}, skipping update.`);
      return NextResponse.json({ status: "ok" });
    }

    // Process payment using our internal transaction ID passed in 'payload'
    const transaction = await prisma.transaction.findUnique({
      where: { id: payload },
      include: { user: true }
    });

    if (!transaction) {
      console.error("Transaction not found for payload:", payload);
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    if (transaction.status === "COMPLETED") {
      console.log("Transaction already completed:", payload);
      return NextResponse.json({ status: "ok" });
    }

    // Extract amount from paymentDetails (format like "100.5 RUB")
    let amountValue = transaction.amount;
    if (paymentDetails && typeof paymentDetails === "string") {
      const parts = paymentDetails.split(" ");
      if (parts.length > 0) {
        amountValue = parseFloat(parts[0]);
      }
    }

    // Update transaction and user balance
    await prisma.$transaction([
      prisma.transaction.update({
        where: { id: payload },
        data: { 
          status: "COMPLETED",
          updatedAt: new Date()
        }
      }),
      prisma.user.update({
        where: { id: transaction.userId },
        data: { 
          balance: { increment: amountValue }
        }
      })
    ]);

    console.log(`Successfully credited ${amountValue} ₽ to user ${transaction.userId} via Platega`);

    return NextResponse.json({ status: "ok" });

  } catch (error: any) {
    console.error("Platega callback error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
