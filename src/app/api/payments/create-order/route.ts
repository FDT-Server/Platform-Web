import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import Razorpay from "razorpay";
import prisma from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: sessionToken },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized. Session is invalid." },
        { status: 401 }
      );
    }

    const { plan } = await req.json();
    const normalizedPlan = plan?.toLowerCase();

    let amountInPaise = 9900;
    let planName = "MONTHLY";

    if (normalizedPlan === "yearly") {
      amountInPaise = 99900;
      planName = "YEARLY";
    } else if (normalizedPlan === "bootcamp" || normalizedPlan === "system-design-bootcamp") {
      amountInPaise = 299900;
      planName = "BOOTCAMP";
    } else {
      amountInPaise = 9900;
      planName = "MONTHLY";
    }

    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured on the server." },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const receipt = `rcpt_${user.id.substring(0, 8)}_${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: user.id,
        userEmail: user.email,
        plan: planName,
      },
    });

    const existingRequest = await prisma.paymentRequest.findFirst({
      where: { referenceNo: order.id },
    });

    if (existingRequest) {
      await prisma.paymentRequest.update({
        where: { id: existingRequest.id },
        data: {
          userId: user.id,
          userName: user.fullName,
          userEmail: user.email,
          plan: planName,
          name: user.fullName,
          utrNo: "",
          status: "PENDING",
        },
      });
    } else {
      await prisma.paymentRequest.create({
        data: {
          userId: user.id,
          userName: user.fullName,
          userEmail: user.email,
          plan: planName,
          referenceNo: order.id,
          name: user.fullName,
          utrNo: "",
          status: "PENDING",
        },
      });
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      user: {
        userId: user.id,
        name: user.fullName,
        email: user.email,
      },
    });
  } catch (err: any) {
    console.error("Razorpay create-order error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to create Razorpay order." },
      { status: 500 }
    );
  }
}
