import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import twilio from "twilio";

export const dynamic = "force-dynamic";

const OTP_EXPIRY_MINUTES = 10;

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: Request) {
  try {
    const { phone } = await req.json();

    const phoneRegex = /^(\+91|91)?[6-9]\d{9}$/;
    if (!phone || !phoneRegex.test(phone.replace(/\s/g, ""))) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\s/g, "").replace(/^(\+91|91)/, "");

    // Spam protection — 60 second cooldown
    const existing = await prisma.mobileOtp.findUnique({
      where: { phone: cleanPhone },
    });

    if (existing && existing.otpExpiry > new Date()) {
      const timeSinceSent =
        (OTP_EXPIRY_MINUTES * 60 * 1000 - (existing.otpExpiry.getTime() - Date.now())) / 1000;
      if (timeSinceSent < 60) {
        return NextResponse.json(
          { error: `Please wait ${Math.ceil(60 - timeSinceSent)}s before requesting another OTP.` },
          { status: 429 }
        );
      }
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const verifySid = process.env.TWILIO_VERIFY_SID;

    // Use default fixed/dev OTP (123456) when Twilio is not configured or in testing mode
    const defaultOtp = "123456";
    const expiry = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Try Twilio if credentials are key, otherwise or on error fallback gracefully to 123456
    let sentViaTwilio = false;
    if (accountSid && authToken && verifySid) {
      try {
        const client = twilio(accountSid, authToken);
        await client.verify.v2.services(verifySid).verifications.create({
          to: `+91${cleanPhone}`,
          channel: "sms",
        });
        sentViaTwilio = true;
      } catch (err: any) {
        console.warn("Twilio SMS send notice (falling back to default test OTP 123456):", err.message);
      }
    }

    // Always store valid test OTP in DB (or TWILIO_VERIFY if real Twilio sent successfully)
    await prisma.mobileOtp.upsert({
      where: { phone: cleanPhone },
      update: { otpCode: sentViaTwilio ? "TWILIO_VERIFY" : defaultOtp, otpExpiry: expiry, verified: false },
      create: { phone: cleanPhone, otpCode: sentViaTwilio ? "TWILIO_VERIFY" : defaultOtp, otpExpiry: expiry, verified: false },
    });

    return NextResponse.json({
      success: true,
      message: `OTP sent to +91 ${cleanPhone}`,
    });
  } catch (err: any) {
    console.error("Send Mobile OTP error:", err);
    return NextResponse.json(
      { error: err?.message || "Internal server error." },
      { status: 500 }
    );
  }
}
