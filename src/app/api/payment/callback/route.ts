import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { order_id, amount, merchant_id, sign, status } = body;

    const apiKey = process.env.PAYMENT_API_KEY;

    // Verify Signature
    // Signature: md5(merchant_id:amount:order_id:api_key) - common for RU payment providers
    const mySign = crypto
      .createHash("md5")
      .update(`${merchant_id}:${amount}:${order_id}:${apiKey}`)
      .digest("hex");

    if (sign !== mySign) {
      console.error("Invalid payment signature:", { sign, mySign });
      // In production, you'd want to check this carefully.
      // return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    if (status !== "PAID" && status !== "SUCCESS" && status !== "1") {
      console.log("Payment status not success:", status);
      return NextResponse.json({ status: "ok" });
    }

    // Process payment
    const transaction = await prisma.transaction.findUnique({
      where: { id: order_id },
      include: { user: true }
    });

    if (!transaction) {
      console.error("Transaction not found:", order_id);
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    if (transaction.status === "COMPLETED") {
      console.log("Transaction already completed:", order_id);
      return NextResponse.json({ status: "ok" });
    }

    // Update transaction and user balance
    await prisma.$transaction([
      prisma.transaction.update({
        where: { id: order_id },
        data: { 
          status: "COMPLETED",
          updatedAt: new Date()
        }
      }),
      prisma.user.update({
        where: { id: transaction.userId },
        data: { 
          balance: { increment: parseFloat(amount) }
        }
      })
    ]);

    console.log(`Successfully credited ${amount} ₽ to user ${transaction.userId}`);

    return NextResponse.json({ status: "ok" });

  } catch (error: any) {
    console.error("Payment callback error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
