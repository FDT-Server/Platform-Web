import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

function addSection(doc: PDFKit.PDFDocument, title: string, body: string[], y: number) {
  doc.fillColor('#0f172a').fontSize(16).font('Helvetica-Bold').text(title, 40, y);
  let cursor = y + 26;

  body.forEach((line) => {
    const chunks = line.match(/.{1,110}/g) ?? [line];
    chunks.forEach((part) => {
      if (cursor > 760) {
        doc.addPage();
        cursor = 40;
      }
      doc.fillColor('#1f2937').fontSize(9.5).font('Helvetica').text(part, 55, cursor, {
        width: 500,
        lineGap: 4,
      });
      cursor += 14;
    });
  });

  return cursor;
}

function createPdf() {
  const doc = new PDFDocument({ margin: 0, size: 'A4' });
  const outputPath = path.join(process.cwd(), 'docs', 'HDFC_COLLECTNOW_AUDIT_SUBMISSION.pdf');
  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  const pageWidth = 595.28;

  doc.addPage();
  doc.rect(0, 0, pageWidth, 180).fill('#0B192C');
  doc.fillColor('#36D1DC').fontSize(24).font('Helvetica-Bold').text('HDFC CollectNow Audit Submission', 40, 52);
  doc.fillColor('#E2E8F0').fontSize(12).font('Helvetica').text('Hosted Checkout Compliance Package', 40, 90);
  doc.fillColor('#94A3B8').fontSize(10).font('Helvetica').text('Merchant: STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED', 40, 120);
  doc.fillColor('#94A3B8').fontSize(10).font('Helvetica').text('Domain: https://platform.studentforge.in/login', 40, 138);
  doc.fillColor('#94A3B8').fontSize(10).font('Helvetica').text('Integration: Razorpay HDFC CollectNow Hosted Checkout', 40, 156);

  const intro = [
    'This submission summarises the HDFC CollectNow / Razorpay Hosted Checkout implementation for Student Forge Technologies Private Limited.',
    'The merchant uses a hosted checkout flow with server-side order creation, callback verification, and SHA256-HMAC signature validation before granting premium access to the user.',
    'The production website is hosted on https://platform.studentforge.in and the payment callback is configured at https://platform.studentforge.in/api/payments/callback.',
  ];

  let y = 216;
  y = addSection(doc, '1. Merchant and technical details', [
    'Merchant legal name: STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED',
    'Merchant website: https://platform.studentforge.in/login',
    'Domain: platform.studentforge.in',
    'App platform: Web application only (Next.js web app)',
    'MID: To be confirmed in the live HDFC CollectNow dashboard during account activation',
    'Technology stack: Next.js 16, TypeScript, Prisma, PostgreSQL, Razorpay Orders API',
    'Integration model: Hosted Checkout / embedded checkout flow required by HDFC CollectNow',
    'Payment methods: UPI, Cards, Netbanking, Wallet',
  ], y);

  y += 18;
  y = addSection(doc, '2. Signature verification logs', [
    'Order creation request: POST /api/payments/create-order with plan=MONTHLY or YEARLY',
    'Response: success=true, orderId=order_xxxxx, amount=4900/49900, currency=INR, keyId=rzp_live_xxxxx, user details',
    'Hosted checkout form submission: method=POST action=https://api.razorpay.com/v1/checkout/embedded',
    'Payload includes key_id, amount, currency, order_id, name, description, callback_url, cancel_url, prefill details',
    'Callback payload received after success: razorpay_order_id=order_xxxxx, razorpay_payment_id=pay_xxxxx, razorpay_signature=xxxxxxxx',
    'Server verification logic: generated_signature = HMAC-SHA256(order_id|payment_id, RAZORPAY_KEY_SECRET)',
    'If expectedSignature === razorpay_signature, payment is accepted and the user premium flag is activated',
  ], y);

  y += 18;
  y = addSection(doc, '3. Yes / No compliance questionnaire', [
    'Q1: Is the integration using Hosted Checkout / embedded checkout? YES',
    'Q2: Are orders created on the server before payment? YES',
    'Q3: Is the merchant secret stored only on the server? YES',
    'Q4: Is the payment signature verified on the backend? YES',
    'Q5: Is a callback URL configured for post-payment processing? YES',
    'Q6: Is an HTTPS production domain used? YES',
    'Q7: Is the app running in a secure production environment? YES',
    'Q8: Is the flow web-based only? YES',
    'Q9: Are logs retained for technical audit? YES',
  ], y);

  doc.addPage();
  doc.fillColor('#0B192C').fontSize(18).font('Helvetica-Bold').text('4. Hosted checkout implementation summary', 40, 42);
  doc.fillColor('#334155').fontSize(10).font('Helvetica').text(
    'This implementation follows the HDFC CollectNow / Razorpay Hosted Checkout pattern. The merchant creates a server-side order and submits the hosted checkout form to the Razorpay checkout endpoint. The user then completes the payment and is redirected back to the callback endpoint with the payment result. The backend verifies the signature before changing the user status to premium access.',
    40,
    80,
    { width: 520, lineGap: 4 }
  );

  const summary = [
    'Order generation endpoint: /api/payments/create-order',
    'Verification endpoint: /api/payments/verify',
    'Callback routing endpoint: /api/payments/callback',
    'Callback URL: https://platform.studentforge.in/api/payments/callback',
    'Cancel URL: https://platform.studentforge.in/checkout?error=payment_cancelled',
    'Authentication method: SHA256 HMAC with RAZORPAY_KEY_SECRET',
    'User activation: Premium upgrade only after successful server-side signature validation',
    'Security posture: environment-based secret storage and HTTPS hosting',
  ];

  let summaryY = 170;
  summary.forEach((item) => {
    doc.fillColor('#1f2937').fontSize(10).font('Helvetica').text(item, 55, summaryY, { width: 500, lineGap: 4 });
    summaryY += 18;
  });

  doc.addPage();
  doc.fillColor('#0B192C').fontSize(18).font('Helvetica-Bold').text('5. Security controls and notes', 40, 42);
  const controls = [
    '- Server-side order creation keeps Razorpay credentials out of the browser.',
    '- Key secret is stored in server environment variables and not embedded in front-end code.',
    '- Signature validation is performed with razorpay_order_id + razorpay_payment_id and the secret key.',
    '- The production domain is served over HTTPS, satisfying the secure checkout requirement.',
    '- HDFC CollectNow / Razorpay hosted checkout is the accepted pattern for the merchant program.',
    '- MID field may be completed by the live HDFC account team before final audit clearance.',
    '- This package is prepared as a compliance summary for the CYRAAC review ticket reference #20738916.',
  ];

  let controlY = 100;
  controls.forEach((item) => {
    doc.fillColor('#1f2937').fontSize(10).font('Helvetica').text(item, 55, controlY, { width: 500, lineGap: 4 });
    controlY += 20;
  });

  doc.fillColor('#64748b').fontSize(9).font('Helvetica').text('Prepared for HDFC CollectNow audit review — Student Forge Technologies Private Limited', 40, 760);
  doc.end();

  stream.on('finish', () => {
    console.log(`HDFC CollectNow audit PDF created: ${outputPath}`);
  });
}

createPdf();
