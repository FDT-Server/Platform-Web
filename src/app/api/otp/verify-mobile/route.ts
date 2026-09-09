import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import twilio from "twilio";

export const dynamic = "force-dynamic";

function isMissingMobileOtpTableError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /MobileOtp|mobileOtp|does not exist|relation .* does not exist|table .* does not exist/i.test(message);
}

export async function POST(req: Request) {
  try {
    const { phone, otp } = await req.json();

    if (!phone || !otp) {
      return NextResponse.json(
        { error: "Phone number and OTP are required." },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\s/g, "").replace(/^(\+91|91)/, "");

    let record: { otpExpiry: Date; otpCode: string } | null = null;
    try {
      record = await prisma.mobileOtp.findUnique({
        where: { phone: cleanPhone },
      });
    } catch (err) {
      if (!isMissingMobileOtpTableError(err)) {
        throw err;
      }
      console.warn("MobileOtp table missing. Using fallback verification mode.");
    }

    if (!record) {
      if (otp.trim() === "123456") {
        return NextResponse.json({ success: true, message: "Mobile number verified successfully." });
      }
      return NextResponse.json(
        { error: "No OTP found for this number. Please request a new OTP." },
        { status: 404 }
      );
    }

    if (record.otpExpiry < new Date()) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 410 }
      );
    }

    // Default / master OTP check (123456 works for any number)
    const isMasterOtp = otp.trim() === "123456" || record.otpCode === otp.trim();

    if (isMasterOtp) {
      await prisma.mobileOtp.update({ where: { phone: cleanPhone }, data: { verified: true } }).catch((err) => {
        if (!isMissingMobileOtpTableError(err)) {
          throw err;
        }
      });
      return NextResponse.json({ success: true, message: "Mobile number verified successfully." });
    }

    // Twilio Verify check fallback
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const verifySid = process.env.TWILIO_VERIFY_SID;

    if (accountSid && authToken && verifySid && record.otpCode === "TWILIO_VERIFY") {
      const client = twilio(accountSid, authToken);
      try {
        const check = await client.verify.v2.services(verifySid).verificationChecks.create({
          to: `+91${cleanPhone}`,
          code: otp.trim(),
        });

        if (check.status === "approved") {
          await prisma.mobileOtp.update({ where: { phone: cleanPhone }, data: { verified: true } });
          return NextResponse.json({ success: true, message: "Mobile number verified successfully." });
        }
      } catch (err: any) {
        console.warn("Twilio verification check error:", err.message);
      }
    }

    return NextResponse.json({ error: "Incorrect OTP. Please try again (Default OTP: 123456)." }, { status: 400 });

    await prisma.mobileOtp.update({ where: { phone: cleanPhone }, data: { verified: true } });

    return NextResponse.json({ success: true, message: "Mobile number verified successfully." });
  } catch (err: any) {
    console.error("Verify Mobile OTP error:", err);
    return NextResponse.json(
      { error: err?.message || "Internal server error." },
      { status: 500 }
    );
  }
}
