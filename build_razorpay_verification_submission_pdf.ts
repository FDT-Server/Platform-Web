import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

function createRazorpaySubmissionPDF() {
  const doc = new PDFDocument({
    autoFirstPage: false,
    margin: 0,
    size: 'A4' // 595.28 x 841.89 points
  });

  const outputPath = path.join(process.cwd(), 'Razorpay_Integration_Proof_Submission.pdf');
  const writeStream = fs.createWriteStream(outputPath);
  doc.pipe(writeStream);

  const pageWidth = 595.28;
  const pageHeight = 841.89;

  // PAGE 1: Cover & Architecture Overview
  doc.addPage();
  doc.rect(0, 0, pageWidth, 210).fill('#0B192C');

  doc.fillColor('#00D2FF').fontSize(24).font('Helvetica-Bold').text('Razorpay Integration Verification Document', 40, 50);
  doc.fillColor('#FFFFFF').fontSize(16).font('Helvetica').text('Technical Flow & Server-Side Security Proof', 40, 85);
  doc.fillColor('#94A3B8').fontSize(11).font('Helvetica').text('Platform: RedlixHOS / FDTplat', 40, 125);
  doc.fillColor('#94A3B8').fontSize(11).font('Helvetica').text('Purpose: Razorpay Account Activation & Compliance Verification', 40, 145);
  doc.fillColor('#00D2FF').fontSize(11).font('Helvetica-Bold').text('Integration Type: Next.js App Router (Standard Checkout + Server Verification)', 40, 168);

  let y = 235;
  doc.fillColor('#0B192C').fontSize(16).font('Helvetica-Bold').text('1. Integration Overview & Security Summary', 40, y);
  y += 25;

  doc.fillColor('#334155').fontSize(10.5).font('Helvetica').text(
    'This document serves as formal proof of implementation for the Razorpay Payment Gateway integration on our platform. The implementation adheres strictly to Razorpay security guidelines, utilizing server-side order generation and cryptographic HMAC-SHA256 signature validation before fulfilling purchases.',
    40,
    y,
    { width: 515, lineGap: 3 }
  );

  y += 65;
  doc.fillColor('#0B192C').fontSize(14).font('Helvetica-Bold').text('Core Implementation Highlights:', 40, y);
  y += 22;

  const points = [
    '• Client Checkout SDK: Dynamic loading of https://checkout.razorpay.com/v1/checkout.js',
    '• Server Order Creation: POST /api/payments/create-order initializing order via Razorpay SDK / API',
    '• Server Payment Verification: POST /api/payments/verify executing HMAC-SHA256 signature check',
    '• Secret Key Protection: RAZORPAY_KEY_SECRET is strictly stored in server environment variables',
    '• Database Ledger: Verified payments recorded with transaction reference & order IDs in Prisma DB'
  ];

  points.forEach(pt => {
    doc.fillColor('#1E293B').fontSize(10).font('Helvetica').text(pt, 55, y);
    y += 18;
  });

  y += 20;
  doc.rect(40, y, 515, 180).fillAndStroke('#F8FAFC', '#CBD5E1');
  let boxY = y + 15;
  doc.fillColor('#0B192C').fontSize(12).font('Helvetica-Bold').text('Step-by-Step Payment Transaction Flow', 55, boxY);
  boxY += 20;
  doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text('1. Client selects subscription plan -> Sends request to POST /api/payments/create-order', 65, boxY);
  boxY += 16;
  doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text('2. Server calls Razorpay Orders API -> Returns order_id and public key_id to client', 65, boxY);
  boxY += 16;
  doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text('3. Razorpay Modal opens on client -> User completes payment (UPI/Card/NetBanking)', 65, boxY);
  boxY += 16;
  doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text('4. Client captures razorpay_order_id, razorpay_payment_id, razorpay_signature', 65, boxY);
  boxY += 16;
  doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text('5. Client sends payload to POST /api/payments/verify for HMAC-SHA256 validation', 65, boxY);
  boxY += 16;
  doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text('6. Upon successful signature match, server marks account as Premium and logs transaction', 65, boxY);

  doc.fillColor('#94A3B8').fontSize(9).font('Helvetica').text('Page 1 | Razorpay Compliance Overview', 40, pageHeight - 30);

  // Helper for adding Code Snapshot Pages
  function addCodePage(title: string, desc: string, imagePath: string, pageNum: number) {
    doc.addPage();
    doc.rect(0, 0, pageWidth, 45).fill('#0B192C');
    doc.fillColor('#FFFFFF').fontSize(13).font('Helvetica-Bold').text(title, 40, 16);

    doc.fillColor('#334155').fontSize(10).font('Helvetica').text(desc, 40, 58, { width: 515, lineGap: 3 });

    if (fs.existsSync(imagePath)) {
      doc.image(imagePath, 40, 95, { width: 515 });
    }

    doc.fillColor('#94A3B8').fontSize(9).font('Helvetica').text(`Page ${pageNum} | Technical Code Proof`, 40, pageHeight - 30);
  }

  const snapshotsDir = path.join(process.cwd(), 'snapshots_exact');

  // PAGE 2: Client SDK & Checkout Handler
  addCodePage(
    '2. Client-Side Integration (CheckoutContent.tsx)',
    'Demonstrates dynamic script loading of Razorpay SDK and launching the Razorpay payment modal with payment callback handlers.',
    path.join(snapshotsDir, 'checkout.png'),
    2
  );

  // PAGE 3: Order Creation Endpoint
  addCodePage(
    '3. Server-Side Order Creation (/api/payments/create-order/route.ts)',
    'Demonstrates secure server-side order creation using Razorpay Node SDK and env key validation.',
    path.join(snapshotsDir, 'create_order.png'),
    3
  );

  // PAGE 4: Payment Verification Endpoint
  addCodePage(
    '4. Server-Side HMAC-SHA256 Signature Verification (/api/payments/verify/route.ts)',
    'Demonstrates strict cryptographic signature validation using crypto.createHmac with RAZORPAY_KEY_SECRET to prevent transaction tampering.',
    path.join(snapshotsDir, 'verify.png'),
    4
  );

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Razorpay submission PDF created: ${outputPath}`);
  });
}

createRazorpaySubmissionPDF();
