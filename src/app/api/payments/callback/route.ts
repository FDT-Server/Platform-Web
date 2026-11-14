import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const razorpay_order_id = formData.get("razorpay_order_id") as string;
    const razorpay_payment_id = formData.get("razorpay_payment_id") as string;
    const razorpay_signature = formData.get("razorpay_signature") as string;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.redirect(new URL("/checkout?error=missing_credentials", req.url), 303);
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.redirect(new URL("/checkout?error=server_config", req.url), 303);
    }

    // 1. Dual Inquiry (Status API Check with Razorpay Orders REST API)
    let isStatusPaid = true;
    if (keyId && keySecret) {
      try {
        const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
        const orderStatusRes = await fetch(`https://api.razorpay.com/v1/orders/${razorpay_order_id}`, {
          headers: { Authorization: authHeader },
        });
        if (orderStatusRes.ok) {
          const orderStatusData = await orderStatusRes.json();
          if (orderStatusData.status && orderStatusData.status !== "paid" && orderStatusData.status !== "attempted") {
            isStatusPaid = false;
          }
        }
      } catch (statusErr) {
        console.warn("Dual inquiry status API fetch warning:", statusErr);
      }
    }

    // 2. Verify HMAC SHA256 Signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    const isSignatureValid = expectedSignature === razorpay_signature;

    const payment = await prisma.paymentRequest.findFirst({
      where: { referenceNo: razorpay_order_id },
    });

    if (!isSignatureValid || !isStatusPaid) {
      // Store failed transaction details in DB (Razorpay Audit Requirement 8)
      if (payment) {
        await prisma.paymentRequest.update({
          where: { id: payment.id },
          data: { utrNo: razorpay_payment_id, status: "FAILED" },
        });
      }
      return NextResponse.redirect(new URL("/checkout?error=invalid_signature", req.url), 303);
    }

    // 3. Signature & Status verified -> Update User Premium and Payment DB Status
    let displayAmount = "₹99.00";
    if (payment) {
      await prisma.user.update({
        where: { id: payment.userId },
        data: { isPremium: true },
      });

      await prisma.paymentRequest.update({
        where: { id: payment.id },
        data: { utrNo: razorpay_payment_id, status: "APPROVED" },
      });

      if (payment.plan === "BOOTCAMP") {
        displayAmount = "₹2,999.00";
      } else if (payment.plan === "YEARLY") {
        displayAmount = "₹999.00";
      } else {
        displayAmount = "₹99.00";
      }
    }

    const redirectUrl = new URL(
      `/checkout?success=true&order_id=${encodeURIComponent(razorpay_order_id)}&payment_id=${encodeURIComponent(razorpay_payment_id)}&amount=${encodeURIComponent(displayAmount)}`,
      req.url
    );

    return NextResponse.redirect(redirectUrl, 303);
  } catch (err) {
    console.error("Razorpay Callback Error:", err);
    return NextResponse.redirect(new URL("/checkout?error=callback_failed", req.url), 303);
  }
}
