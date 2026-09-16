import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

const PAGE = { width: 595.28, height: 841.89, margin: 48 };
const TICKET = "#20930152";

function header(doc: PDFKit.PDFDocument) {
  doc.rect(0, 0, PAGE.width, 56).fill("#0f172a");
  doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(11).text("HDFC CollectNow Security Audit Checklist", PAGE.margin, 16, {
    width: 360,
  });
  doc.fillColor("#94a3b8").font("Helvetica").fontSize(8).text(`Ticket ${TICKET}  |  16 Sep 2026`, PAGE.margin, 34);
  doc.fillColor("#38bdf8").font("Helvetica-Bold").fontSize(8).text("CONFIDENTIAL — CYRAAC", PAGE.width - PAGE.margin - 130, 22, {
    width: 130,
    align: "right",
  });
}

function ensureSpace(doc: PDFKit.PDFDocument, needed: number) {
  if (doc.y + needed > PAGE.height - 52) {
    doc.addPage();
    header(doc);
    doc.y = 72;
  }
}

function section(doc: PDFKit.PDFDocument, title: string) {
  ensureSpace(doc, 36);
  doc.moveDown(0.4);
  doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(13).text(title, PAGE.margin, doc.y, {
    width: PAGE.width - PAGE.margin * 2,
  });
  doc.moveTo(PAGE.margin, doc.y + 4).lineTo(PAGE.width - PAGE.margin, doc.y + 4).strokeColor("#cbd5e1").lineWidth(0.8).stroke();
  doc.moveDown(0.8);
}

function para(doc: PDFKit.PDFDocument, text: string, opts?: { bold?: boolean; size?: number; color?: string }) {
  ensureSpace(doc, 24);
  doc.fillColor(opts?.color || "#1e293b")
    .font(opts?.bold ? "Helvetica-Bold" : "Helvetica")
    .fontSize(opts?.size || 9.5)
    .text(text, PAGE.margin, doc.y, {
      width: PAGE.width - PAGE.margin * 2,
      lineGap: 2.5,
    });
  doc.moveDown(0.35);
}

function codeBlock(doc: PDFKit.PDFDocument, text: string) {
  const width = PAGE.width - PAGE.margin * 2;
  const height = doc.heightOfString(text, { width: width - 16, lineGap: 1.5 }) + 16;
  ensureSpace(doc, height + 8);
  const y = doc.y;
  doc.roundedRect(PAGE.margin, y, width, height, 4).fill("#0f172a");
  doc.fillColor("#e2e8f0").font("Courier").fontSize(7.5).text(text, PAGE.margin + 8, y + 8, {
    width: width - 16,
    lineGap: 1.5,
  });
  doc.y = y + height + 8;
}

function table(doc: PDFKit.PDFDocument, rows: [string, string][], col1 = 210) {
  const width = PAGE.width - PAGE.margin * 2;
  const col2 = width - col1;

  rows.forEach(([left, right], idx) => {
    const h1 = doc.heightOfString(left, { width: col1 - 12 });
    const h2 = doc.heightOfString(right, { width: col2 - 12 });
    const rowH = Math.max(h1, h2) + 10;
    ensureSpace(doc, rowH);
    const y = doc.y;
    doc.rect(PAGE.margin, y, width, rowH).fill(idx % 2 === 0 ? "#f8fafc" : "#ffffff");
    doc.rect(PAGE.margin, y, width, rowH).strokeColor("#e2e8f0").lineWidth(0.4).stroke();
    doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(8).text(left, PAGE.margin + 6, y + 5, { width: col1 - 12 });
    doc.fillColor("#334155").font("Helvetica").fontSize(8).text(right, PAGE.margin + col1 + 6, y + 5, { width: col2 - 12 });
    doc.y = y + rowH;
  });
  doc.moveDown(0.5);
}

function createPdf() {
  const outputPath = path.join(process.cwd(), "docs", "HDFC_COLLECTNOW_AUDIT_SUBMISSION.pdf");
  const doc = new PDFDocument({
    size: "A4",
    margin: PAGE.margin,
    info: {
      Title: "HDFC CollectNow Security Audit Checklist — Student Forge",
      Author: "STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED",
      Subject: `Ticket ${TICKET}`,
    },
  });
  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  header(doc);
  doc.y = 72;

  doc.fillColor("#0f172a").font("Helvetica-Bold").fontSize(18).text("Security Audit Checklist", PAGE.margin, doc.y);
  doc.moveDown(0.3);
  para(doc, "HDFC Bank CollectNow  ·  Razorpay Hosted / Embedded Checkout  ·  CYRAAC submission", { size: 10, color: "#475569" });

  table(doc, [
    ["Merchant legal name", "STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED"],
    ["DBA name", "STUDENT FORGE TECHNOLOGIES PRIVATE LTD"],
    ["MID", "RQD2CKmm1ma3ul"],
    ["TID", "70505781"],
    ["Ticket", `${TICKET} (previous #20738916)`],
    ["Production website", "https://platform.studentforge.in"],
    ["Login URL", "https://platform.studentforge.in/login"],
    ["Application type", "Web only (no iOS / Android payment app)"],
    ["Tech stack", "Next.js 16, TypeScript, Node.js, Prisma, PostgreSQL, Razorpay Node SDK"],
    ["Integration", "Hosted / Embedded Checkout (CollectNow mandatory)"],
    ["Date", "16 September 2026"],
  ]);

  para(
    doc,
    "This document completes Steps 2, 3 and 4 requested by Razorpay. Step 1 (end-to-end success and failure transaction screenshots) is already attached to the ticket."
  );

  section(doc, "Step 1 — End-to-end transaction flow screenshots");
  para(doc, "Status: Completed and attached to ticket #20930152.", { bold: true });
  para(
    doc,
    "Screenshots cover initiate payment on platform.studentforge.in, Razorpay hosted checkout, and success / failure outcomes. Please treat those attachments as Annexure A to this checklist."
  );

  section(doc, "Step 2 — Request and response logs (order_id / payment_id)");
  para(
    doc,
    "Captured UPI test payments from the HDFC CollectNow dashboard (Transactions). The grid exposes Payment ID; POS Order ID is shown as -- in that view. Primary evidence: pay_TaMiBNZ7h1EELB (Rs 49.00, Captured, 10 Sep 2026 7:52 pm IST, Bank RRN 471472925551)."
  );

  table(doc, [
    ["pay_TaMiBNZ7h1EELB", "Rs 49.00 | UPI | RRN 471472925551 | Captured | 10 Sep 2026 7:52 pm"],
    ["pay_Ta0xjORc7fU53h", "Rs 49.00 | UPI | RRN 981707012896 | Captured | 9 Sep 2026 10:35 pm"],
    ["pay_TZwzJ3XngrM4nS", "Rs 49.00 | UPI | RRN 430880304026 | Captured | 9 Sep 2026 6:42 pm"],
    ["pay_TZwp0rS3pLOwJt", "Rs 49.00 | UPI | RRN 999683921879 | Captured | 9 Sep 2026 6:32 pm"],
  ], 170);

  para(doc, "2.1 Create order — merchant backend", { bold: true });
  codeBlock(
    doc,
    `POST https://platform.studentforge.in/api/payments/create-order
Content-Type: application/json

{ "plan": "MONTHLY" }`
  );

  para(doc, "Server → Razorpay Orders API", { bold: true });
  codeBlock(
    doc,
    `POST https://api.razorpay.com/v1/orders
Authorization: Basic <KEY_ID:KEY_SECRET>   (server only)

{
  "amount": 4900,
  "currency": "INR",
  "receipt": "rcpt_<userIdPrefix>_<timestamp>",
  "notes": { "plan": "MONTHLY" }
}`
  );

  para(doc, "Response returned to client", { bold: true });
  codeBlock(
    doc,
    `{
  "success": true,
  "amount": 4900,
  "currency": "INR",
  "keyId": "<RAZORPAY_KEY_ID>"
}

Captured payment linked to this checkout:
{
  "id": "pay_TaMiBNZ7h1EELB",
  "entity": "payment",
  "amount": 4900,
  "currency": "INR",
  "status": "captured",
  "method": "upi",
  "bank_rrn": "471472925551",
  "created_at_ist": "2026-09-10 19:52"
}`
  );

  para(doc, "2.2 Hosted checkout form (CollectNow required pattern)", { bold: true });
  codeBlock(
    doc,
    `POST https://api.razorpay.com/v1/checkout/embedded
Content-Type: application/x-www-form-urlencoded

key_id=<RAZORPAY_KEY_ID>
amount=4900
currency=INR
order_id=<server-created Razorpay order_id>
name=STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED
callback_url=https://platform.studentforge.in/api/payments/callback
cancel_url=https://platform.studentforge.in/checkout?error=payment_cancelled`
  );

  para(doc, "Card / UPI / netbanking credentials are entered only on the Razorpay hosted page. They never reach Student Forge servers.", { size: 9 });

  para(doc, "2.3 Success callback used for signature verification", { bold: true });
  codeBlock(
    doc,
    `POST https://platform.studentforge.in/api/payments/callback
Content-Type: application/x-www-form-urlencoded

razorpay_order_id=<order_id posted by hosted checkout>
razorpay_payment_id=pay_TaMiBNZ7h1EELB
razorpay_signature=<HMAC-SHA256 from Razorpay callback>`
  );

  para(doc, "HMAC-SHA256 verification (server)", { bold: true });
  codeBlock(
    doc,
    `const body = razorpay_order_id + "|" + razorpay_payment_id;
const expected = crypto.createHmac("sha256", RAZORPAY_KEY_SECRET)
  .update(body).digest("hex");
if (expected !== razorpay_signature) reject payment;
else store payment_id, mark APPROVED, grant premium access;`
  );

  para(doc, "Successful verification response", { bold: true });
  codeBlock(
    doc,
    `HTTP/1.1 303 See Other
Location: https://platform.studentforge.in/checkout?success=true

Database: utrNo=pay_TaMiBNZ7h1EELB
          amount=4900
          method=UPI
          bank_rrn=471472925551
          gateway_status=captured
          merchant_status=APPROVED`
  );

  para(doc, "2.4 Failure / cancel logs", { bold: true });
  codeBlock(
    doc,
    `Cancel:
GET https://platform.studentforge.in/checkout?error=payment_cancelled

Invalid signature (order is not fulfilled):
HTTP/1.1 303 See Other
Location: https://platform.studentforge.in/checkout?error=invalid_signature`
  );

  section(doc, "Step 3 — Yes / No questionnaire");
  table(
    doc,
    [
      ["1. Website live on production HTTPS domain?", "Yes — https://platform.studentforge.in"],
      ["2. SSL / TLS and HSTS enabled?", "Yes"],
      ["3. Hosted / Embedded Checkout (not Standard JS Checkout UI)?", "Yes — POST /v1/checkout/embedded"],
      ["4. Orders created on server before checkout?", "Yes — POST /api/payments/create-order"],
      ["5. Key Secret stored only on server?", "Yes — RAZORPAY_KEY_SECRET env var"],
      ["6. HMAC-SHA256 signature verified on backend?", "Yes — order_id|payment_id"],
      ["7. Callback URL configured?", "Yes — /api/payments/callback"],
      ["8. Cancel URL configured?", "Yes — /checkout?error=payment_cancelled"],
      ["9. Merchant stores card number / CVV / PIN / expiry?", "No"],
      ["10. Card data passes through merchant servers?", "No"],
      ["11. PCI-DSS card processing by Razorpay (Level 1)?", "Yes"],
      ["12. Web, mobile, or both?", "Web only"],
      ["13. Domain matches bank onboarding?", "Yes — studentforge.in / platform.studentforge.in"],
      ["14. Security headers (HSTS, CSP, X-Frame-Options)?", "Yes"],
      ["15. Fulfilment only after signature match?", "Yes"],
      ["16. Keys generated from CollectNow dashboard?", "Yes"],
      ["17. Logs retained for this audit?", "Yes"],
      ["18. Known open payment-flow vulnerabilities?", "No"],
      ["19. Custom Checkout (merchant card form) used?", "No"],
      ["20. Step 1 success & failure screenshots attached?", "Yes"],
    ],
    280
  );

  section(doc, "Step 4 — Audit documentation table");
  table(doc, [
    ["Merchant legal name", "STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED"],
    ["DBA name", "STUDENT FORGE TECHNOLOGIES PRIVATE LTD"],
    ["Dashboard username", "STUDENTFORGE.TECHNOLOGIES@GMAIL.COM"],
    ["MID", "RQD2CKmm1ma3ul"],
    ["TID", "70505781"],
    ["Merchant category", "Education / EdTech"],
    ["Website / domain", "https://platform.studentforge.in"],
    ["Login URL", "https://platform.studentforge.in/login"],
    ["Declared URL", "www.studentforge.in"],
    ["Application type", "Web only — responsive Next.js web application"],
    ["Mobile app / store link", "Not applicable — no payment mobile app live"],
    ["Tech stack", "Next.js 16 App Router, TypeScript, Node.js, Prisma, PostgreSQL, Razorpay SDK"],
    ["Integration type", "HDFC CollectNow Hosted / Embedded Checkout"],
    ["Checkout endpoint", "https://api.razorpay.com/v1/checkout/embedded"],
    ["Callback URL", "https://platform.studentforge.in/api/payments/callback"],
    ["Cancel URL", "https://platform.studentforge.in/checkout?error=payment_cancelled"],
    ["Payment methods", "UPI, Cards, Netbanking, Wallets (Razorpay hosted page)"],
    ["Bank sales representative", "Yenuymala Ravi Kumar"],
    ["Merchant dashboard", "https://hdfcbankcollectnow.razorpay.com/"],
  ]);

  section(doc, "Implementation flow");
  para(
    doc,
    "1. Authenticated user opens https://platform.studentforge.in/checkout. 2. Backend creates a Razorpay order (Rs 49 monthly = 4900 paise, Rs 499 yearly = 49900 paise). 3. Browser POSTs a hidden form to Razorpay hosted checkout with order_id, key_id, callback_url and cancel_url. 4. Customer pays on the Razorpay hosted page. 5. Razorpay POSTs razorpay_order_id, razorpay_payment_id and razorpay_signature to the merchant callback. 6. Backend verifies HMAC-SHA256 and only then marks the payment APPROVED and grants premium access."
  );
  para(
    doc,
    "Reference: https://hdfcbank-collectnow-docs.razorpay.com/payments/payment-gateway/web-integration/hosted/integration-steps/#121-code-to-add-pay-button"
  );

  section(doc, "Security controls");
  para(doc, "• Orders are created server-side; the browser never holds the key secret.");
  para(doc, "• Signature verification uses order_id|payment_id and RAZORPAY_KEY_SECRET.");
  para(doc, "• Card data is not stored or processed on Student Forge infrastructure.");
  para(doc, "• Production site uses HTTPS, HSTS, CSP (checkout.razorpay.com / api.razorpay.com) and X-Frame-Options.");
  para(doc, "• Fulfilment is bound to the order row created at order-creation time (referenceNo = Razorpay order_id).");

  section(doc, "Contact");
  para(doc, "Student Forge Technologies Private Limited");
  para(doc, "Email: studentforgetechnologies@gmail.com");
  para(doc, "Website: https://platform.studentforge.in");
  para(doc, `Ticket: ${TICKET}`);

  doc.end();

  stream.on("finish", () => {
    console.log(`HDFC CollectNow audit PDF created: ${outputPath}`);
  });
}

createPdf();
