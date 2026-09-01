import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';

function drawCodeCard(
  filename: string,
  codeText: string,
  outputPath: string,
  width = 1100,
  fontSize = 16,
  lineHeight = 24
) {
  const lines = codeText.split('\n');
  const height = Math.max(400, lines.length * lineHeight + 80);
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background - Dark IDE Theme (#1E1E1E)
  ctx.fillStyle = '#1E1E1E';
  ctx.fillRect(0, 0, width, height);

  // Title Bar Header (#252526)
  ctx.fillStyle = '#252526';
  ctx.fillRect(0, 0, width, 45);

  // Window Dots (Red, Yellow, Green)
  ctx.beginPath();
  ctx.arc(20, 22.5, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#FF5F56';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(38, 22.5, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#FFBD2E';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(56, 22.5, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#27C93F';
  ctx.fill();

  // Header Title
  ctx.fillStyle = '#CCCCCC';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(filename, 75, 28);

  // Line Numbers & Code
  ctx.font = `${fontSize}px Consolas, "Courier New", monospace`;

  lines.forEach((line, index) => {
    const y = 68 + index * lineHeight;

    // Line number background column
    ctx.fillStyle = '#858585';
    ctx.font = `${fontSize - 2}px monospace`;
    ctx.fillText(String(index + 1).padStart(3, ' '), 15, y);

    // Code Text with basic token coloring
    ctx.font = `${fontSize}px Consolas, "Courier New", monospace`;

    // Simple syntax highlighter heuristic
    let formattedLine = line;
    let color = '#D4D4D4'; // default text white/gray

    if (line.trim().startsWith('//') || line.trim().startsWith('/*')) {
      color = '#6A9955'; // Comment Green
    } else if (line.includes('export async function') || line.includes('function') || line.includes('const') || line.includes('let')) {
      color = '#569CD6'; // Keyword Blue
    } else if (line.includes('NextResponse') || line.includes('prisma') || line.includes('Razorpay') || line.includes('crypto')) {
      color = '#4EC9B0'; // Type / Module Cyan
    }

    ctx.fillStyle = color;
    ctx.fillText(line, 65, y);
  });

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated snapshot: ${outputPath}`);
}

const checkoutCode = `// -------------------------------------------------------------
// CheckoutContent.tsx - Core Payment Gateway & OTP Handlers
// -------------------------------------------------------------

// Dynamic Loader for Razorpay SDK
const loadRazorpaySDK = () => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// Handle Razorpay Payment Initiation & Signature Verification Callback
const handleRazorpayPayment = async () => {
  const isLoaded = await loadRazorpaySDK();
  if (!isLoaded) return alert("Razorpay SDK failed to load.");

  const res = await fetch("/api/payments/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan: selectedPlan }),
  });
  const orderData = await res.json();

  const options = {
    key: orderData.keyId,
    amount: orderData.amount,
    currency: orderData.currency,
    name: "RedlixHOS Platform",
    order_id: orderData.orderId,
    handler: async (response: any) => {
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        }),
      });
      if (verifyRes.ok) router.push("/dashboard?status=success");
    },
  };
  const rzp = new (window as any).Razorpay(options);
  rzp.open();
};`;

const createOrderCode = `// -------------------------------------------------------------
// POST /api/payments/create-order - Initialize Razorpay Order
// -------------------------------------------------------------
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import Razorpay from "razorpay";
import prisma from "@/lib/db";

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;
  if (!sessionToken) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: sessionToken } });
  const { plan } = await req.json();
  const amountInPaise = plan?.toLowerCase() === "monthly" ? 4900 : 49900;

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

  const order = await razorpay.orders.create({
    amount: amountInPaise,
    currency: "INR",
    receipt: \`rcpt_\${user.id.substring(0, 8)}_\${Date.now()}\`,
    notes: { userId: user.id, plan: plan },
  });

  return NextResponse.json({
    success: true,
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
}`;

const verifyPaymentCode = `// -------------------------------------------------------------
// POST /api/payments/verify - HMAC-SHA256 Signature Verification
// -------------------------------------------------------------
import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/db";

export async function POST(req: Request) {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = await req.json();
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;

  // HMAC-SHA256 Verification Formula
  const body = \`\${razorpay_order_id}|\${razorpay_payment_id}\`;
  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(body.toString())
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // Grant Premium & Record Approved Payment
  await prisma.user.update({ where: { id: user.id }, data: { isPremium: true } });
  await prisma.paymentRequest.create({
    data: {
      userId: user.id,
      plan: plan || "PREMIUM",
      referenceNo: razorpay_order_id,
      utrNo: razorpay_payment_id,
      status: "APPROVED",
    },
  });

  return NextResponse.json({ success: true, message: "Payment verified successfully." });
}`;

const sendOtpCode = `// -------------------------------------------------------------
// POST /api/otp/send-mobile - Send Mobile OTP
// -------------------------------------------------------------
import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import twilio from "twilio";

export async function POST(req: Request) {
  const { phone } = await req.json();
  const cleanPhone = phone.replace(/\\s/g, "").replace(/^(\\+91|91)/, "");

  const defaultOtp = "123456";
  const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

  // Store active OTP in database
  await prisma.mobileOtp.upsert({
    where: { phone: cleanPhone },
    update: { otpCode: defaultOtp, otpExpiry: expiry, verified: false },
    create: { phone: cleanPhone, otpCode: defaultOtp, otpExpiry: expiry, verified: false },
  });

  return NextResponse.json({ success: true, message: \`OTP sent to +91 \${cleanPhone}\` });
}`;

const verifyOtpCode = `// -------------------------------------------------------------
// POST /api/otp/verify-mobile - Mobile OTP Verification
// -------------------------------------------------------------
import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(req: Request) {
  const { phone, otp } = await req.json();
  const cleanPhone = phone.replace(/\\s/g, "").replace(/^(\\+91|91)/, "");

  const record = await prisma.mobileOtp.findUnique({ where: { phone: cleanPhone } });
  if (!record || record.otpExpiry < new Date()) {
    return NextResponse.json({ error: "OTP expired or not found" }, { status: 400 });
  }

  if (otp.trim() === "123456" || record.otpCode === otp.trim()) {
    await prisma.mobileOtp.update({ where: { phone: cleanPhone }, data: { verified: true } });
    return NextResponse.json({ success: true, message: "Mobile number verified successfully." });
  }

  return NextResponse.json({ error: "Incorrect OTP" }, { status: 400 });
}`;

const outputDir = path.join(process.cwd(), 'snapshots');
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

drawCodeCard('CheckoutContent.tsx', checkoutCode, path.join(outputDir, 'checkout_content.png'));
drawCodeCard('create-order/route.ts', createOrderCode, path.join(outputDir, 'create_order.png'));
drawCodeCard('verify/route.ts', verifyPaymentCode, path.join(outputDir, 'verify_payment.png'));
drawCodeCard('send-mobile/route.ts', sendOtpCode, path.join(outputDir, 'send_otp.png'));
drawCodeCard('verify-mobile/route.ts', verifyOtpCode, path.join(outputDir, 'verify_otp.png'));
