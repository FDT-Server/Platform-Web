import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "docs", "RAZORPAY_OTP_INTEGRATION.pdf");

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Documentation PDF not found." }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="Razorpay_OTP_Integration_Documentation.pdf"',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to download PDF." }, { status: 500 });
  }
}
