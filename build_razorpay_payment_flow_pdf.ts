import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

function generatePaymentFlowPDF() {
  const projectRoot = process.cwd();
  const outputPath = path.join(
    projectRoot,
    "Studentforge_Razorpay_Live_Payment_Flow_Document.pdf"
  );

  const doc = new PDFDocument({
    size: "A4",
    margin: 45,
    info: {
      Title: "Razorpay Live Payment Flow & Merchant Compliance Document",
      Author: "STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED",
      Subject: "Payment Gateway Integration Flow & Merchant Compliance",
    },
  });

  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  const primaryColor = "#0F172A"; // Slate 900
  const brandBlue = "#2563EB";    // Blue 600
  const accentIndigo = "#4F46E5"; // Indigo 600
  const textColor = "#334155";    // Slate 700
  const mutedText = "#64748B";    // Slate 500
  const borderColor = "#CBD5E1";  // Slate 300
  const lightBg = "#F8FAFC";      // Slate 50
  const successGreen = "#15803D"; // Green 700

  // ═══════════════════════════════════════════════════════════════════════════
  // PAGE 1: TITLE, MERCHANT DETAILS & PRICING STRUCTURE
  // ═══════════════════════════════════════════════════════════════════════════

  // Document Badge
  doc
    .rect(45, 45, 505, 30)
    .fillColor("#EEF2FF")
    .fill();

  doc
    .fillColor(accentIndigo)
    .fontSize(10)
    .font("Helvetica-Bold")
    .text("RAZORPAY / HDFC COLLECT NOW – MERCHANT GO-LIVE COMPLIANCE", 55, 54, {
      align: "center",
      width: 485,
    });

  doc.moveDown(2);

  // Main Title
  doc
    .fillColor(primaryColor)
    .fontSize(17)
    .font("Helvetica-Bold")
    .text("End-to-End Payment Flow & Pricing Details", 45, 90, {
      align: "left",
    });

  doc.moveDown(0.3);

  doc
    .fillColor(mutedText)
    .fontSize(9.5)
    .font("Helvetica")
    .text("Technical Architecture, Transaction Workflow & Mandatory Merchant Disclosures", {
      align: "left",
    });

  doc.moveDown(0.8);

  // Horizontal Divider
  doc
    .moveTo(45, doc.y)
    .lineTo(550, doc.y)
    .strokeColor(borderColor)
    .lineWidth(1)
    .stroke();

  doc.moveDown(0.8);

  // 1. Merchant Profile Card
  doc
    .fillColor(brandBlue)
    .fontSize(11)
    .font("Helvetica-Bold")
    .text("1. Merchant Profile & Verification Scope");

  doc.moveDown(0.5);

  const merchantRows: [string, string][] = [
    ["Legal Merchant Name", "STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED"],
    ["TID / Account ID", "70505781"],
    ["Platform URL", "https://platform.studentforge.in"],
    ["Industry / Category", "Education & Online EdTech Training"],
    ["Registered Office Address", "STUDENT FORGE, HF2R+CCV, Devender Colony, Kompally, Hyderabad, Telangana 500100"],
    ["Official Contact Phone", "+91 6302933597"],
    ["Official Contact Email", "studentforgetechnologies@gmail.com"],
    ["VAPT / Security Audit Status", "PASSED – Compliant (Stage 5 Go-Ahead Report Released)"],
  ];

  const profileBoxY = doc.y;
  doc
    .rect(45, profileBoxY, 505, 125)
    .fillColor(lightBg)
    .fill()
    .strokeColor(borderColor)
    .lineWidth(0.8)
    .stroke();

  let textY = profileBoxY + 8;
  merchantRows.forEach(([label, value]) => {
    doc
      .fillColor(mutedText)
      .fontSize(8.5)
      .font("Helvetica-Bold")
      .text(label + ":", 55, textY, { width: 150 });

    doc
      .fillColor(textColor)
      .fontSize(8.5)
      .font("Helvetica")
      .text(value, 210, textY, { width: 330 });

    textY += 14;
  });

  doc.y = profileBoxY + 135;
  doc.moveDown(0.5);

  // 2. Course & Subscription Pricing Details
  doc
    .fillColor(brandBlue)
    .fontSize(11)
    .font("Helvetica-Bold")
    .text("2. Course & Subscription Pricing Structure (Displayed on Live Website)");

  doc.moveDown(0.4);

  doc
    .fillColor(textColor)
    .fontSize(9)
    .font("Helvetica")
    .text(
      "Studentforge operates as an EdTech SaaS platform. Rather than charging per individual video, all engineering courses, modules, coding tracks, and certificates are provided via simple, transparent membership tiers without any hidden charges:",
      { lineGap: 2.5 }
    );

  doc.moveDown(0.6);

  // Table of Plans & Courses
  const plans = [
    {
      name: "Starter / Free Tier",
      price: "₹0.00",
      validity: "Lifetime Free",
      deliverables: "Access to introductory video tracks, opportunities board, standard community features.",
    },
    {
      name: "Monthly Premium Membership",
      price: "₹99.00 / month",
      validity: "30 Days (Renewable)",
      deliverables: "Full access to all curated engineering courses, unlimited Study Pods, 1-on-1 mentorship, and project incubator.",
    },
    {
      name: "Yearly Premium Pass",
      price: "₹999.00 / year",
      validity: "365 Days (Annual)",
      deliverables: "Complete annual access to all courses, verified industry certificates, project reviews, and priority mentor support.",
    },
    {
      name: "Flagship: System Design Bootcamp",
      price: "₹2,999.00 (One-Time)",
      validity: "Lifetime Course Access",
      deliverables: "4-Week Intensive System Design Bootcamp for Engineering Students. Includes 2 Production Capstones, SDE Interview Playbook + 1 Full Year of Free Platform Premium Access (worth ₹999).",
    },
  ];

  plans.forEach((plan) => {
    const boxY = doc.y;
    doc
      .rect(45, boxY, 505, 45)
      .fillColor(lightBg)
      .fill()
      .strokeColor(borderColor)
      .lineWidth(0.8)
      .stroke();

    doc
      .fillColor(primaryColor)
      .fontSize(9.5)
      .font("Helvetica-Bold")
      .text(plan.name, 55, boxY + 7);

    doc
      .fillColor(brandBlue)
      .fontSize(9.5)
      .font("Helvetica-Bold")
      .text(plan.price, 250, boxY + 7);

    doc
      .fillColor(mutedText)
      .fontSize(8.5)
      .font("Helvetica-Bold")
      .text(`[${plan.validity}]`, 370, boxY + 7);

    doc
      .fillColor(textColor)
      .fontSize(8)
      .font("Helvetica")
      .text(plan.deliverables, 55, boxY + 22, { width: 485, lineGap: 1.5 });

    doc.y = boxY + 50;
  });

  doc.moveDown(0.3);

  // Delivery Disclaimer
  doc
    .fillColor(successGreen)
    .fontSize(8.5)
    .font("Helvetica-Bold")
    .text("Digital Delivery Fulfillment:", 45, doc.y, { continued: true })
    .font("Helvetica")
    .fillColor(textColor)
    .text(
      " 100% digital fulfillment. Access to courses and benefits is unlocked immediately on the user's dashboard upon successful Razorpay transaction callback."
    );

  // ═══════════════════════════════════════════════════════════════════════════
  // PAGE 2: STEP-BY-STEP PAYMENT FLOW ARCHITECTURE
  // ═══════════════════════════════════════════════════════════════════════════
  doc.addPage();

  doc
    .fillColor(brandBlue)
    .fontSize(12)
    .font("Helvetica-Bold")
    .text("3. Step-by-Step Payment Gateway Transaction Flow");

  doc.moveDown(0.3);

  doc
    .fillColor(mutedText)
    .fontSize(9)
    .font("Helvetica")
    .text(
      "The following 5-step transaction lifecycle illustrates how customer orders are generated, processed via Razorpay, verified cryptographically, and provisioned in the database:"
    );

  doc.moveDown(0.8);

  const steps = [
    {
      num: "STEP 1",
      title: "Plan / Course Selection & Checkout Initiation",
      url: "https://platform.studentforge.in/#pricing  or  /courses/system-design-bootcamp  ->  /checkout",
      desc: "The student selects either a Membership tier (Monthly ₹99 / Yearly ₹999) or the Flagship System Design Bootcamp (₹2,999). The student is redirected to the secure Checkout page where the order summary and payable amount are displayed.",
    },
    {
      num: "STEP 2",
      title: "Server-Side Order Creation (Request API)",
      url: "POST https://platform.studentforge.in/api/payments/create-order",
      desc: "Client sends authenticated request to Next.js API route. Server verifies the user session with database, initializes Razorpay SDK with secure server-side credentials, and creates an order on Razorpay API (amount in paise: 9900, 99900, or 299900). A PENDING record is saved in the database.",
    },
    {
      num: "STEP 3",
      title: "Razorpay Standard Checkout Modal Trigger",
      url: "Razorpay Checkout Interface (Standard Modal)",
      desc: "The Razorpay Standard Checkout SDK opens with the returned Order ID. The student securely enters payment details (UPI, Google Pay, PhonePe, Debit/Credit Card, NetBanking). Transactions occur directly on Razorpay's PCI-DSS compliant infrastructure.",
    },
    {
      num: "STEP 4",
      title: "Dual Inquiry & Cryptographic Verification (Response API)",
      url: "POST https://platform.studentforge.in/api/payments/callback",
      desc: "Upon transaction completion, Razorpay posts payment_id, order_id, and signature. Our server performs 2-factor verification:\n" +
            "1. Dual Inquiry: Server queries Razorpay REST API (https://api.razorpay.com/v1/orders/{order_id}) to confirm order status is 'paid'.\n" +
            "2. Cryptographic HMAC SHA-256 verification: Recomputes hash of order_id|payment_id using RAZORPAY_KEY_SECRET.",
    },
    {
      num: "STEP 5",
      title: "Database Update, User Provisioning & Real-Time Receipt",
      url: "https://platform.studentforge.in/checkout?success=true",
      desc: "Once verified, database status is updated from PENDING to APPROVED (or FAILED if invalid). The user's account is upgraded to Premium immediately. Customer is redirected to the success screen displaying Order Number, Razorpay Payment ID, and Amount Paid in real-time.",
    },
  ];

  steps.forEach((step) => {
    const stepY = doc.y;

    // Outer Step Card
    doc
      .rect(45, stepY, 505, 52)
      .fillColor(lightBg)
      .fill()
      .strokeColor(borderColor)
      .lineWidth(0.8)
      .stroke();

    // Step Badge
    doc
      .rect(53, stepY + 8, 52, 16)
      .fillColor(accentIndigo)
      .fill();

    doc
      .fillColor("#FFFFFF")
      .fontSize(7.5)
      .font("Helvetica-Bold")
      .text(step.num, 53, stepY + 12, { width: 52, align: "center" });

    // Step Title
    doc
      .fillColor(primaryColor)
      .fontSize(9.5)
      .font("Helvetica-Bold")
      .text(step.title, 115, stepY + 8);

    // URL tag
    doc
      .fillColor(brandBlue)
      .fontSize(7.5)
      .font("Courier")
      .text(step.url, 115, stepY + 20, { width: 425 });

    // Description
    doc
      .fillColor(textColor)
      .fontSize(7.5)
      .font("Helvetica")
      .text(step.desc, 55, stepY + 31, { width: 485, lineGap: 1 });

    doc.y = stepY + 58;
  });

  doc.moveDown(0.6);

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. MANDATORY WEBSITE POLICIES & COMPLIANCE LINKS
  // ═══════════════════════════════════════════════════════════════════════════
  doc
    .fillColor(brandBlue)
    .fontSize(11)
    .font("Helvetica-Bold")
    .text("4. Mandatory Website Compliance Policies & Live Links");

  doc.moveDown(0.4);

  const policies = [
    ["Flagship Course Page", "https://platform.studentforge.in/courses/system-design-bootcamp", "Full 4-week student syllabus, mentors & ₹2,999 pricing."],
    ["Terms & Conditions", "https://platform.studentforge.in/terms", "Governing service usage, user accounts, and billing rights."],
    ["Privacy Policy", "https://platform.studentforge.in/privacy", "Data protection, GDPR & Indian IT Act compliant guidelines."],
    ["Refund & Cancellation", "https://platform.studentforge.in/refund-policy", "Clear 7-day refund policy, settlement in 5-7 business days."],
    ["Shipping & Delivery", "https://platform.studentforge.in/shipping-policy", "Clarification of instant digital course delivery within 5 min."],
    ["Contact Us & Support", "https://platform.studentforge.in/contact", "Registered address, helpline +91 6302933597, SLA 24-48 hrs."],
  ];

  policies.forEach(([title, url, note]) => {
    doc
      .fillColor(primaryColor)
      .fontSize(8.5)
      .font("Helvetica-Bold")
      .text(`• ${title}: `, { continued: true })
      .fillColor(brandBlue)
      .font("Helvetica")
      .text(url, { continued: true })
      .fillColor(mutedText)
      .font("Helvetica-Oblique")
      .text(`  (${note})`);
    doc.moveDown(0.25);
  });

  doc.moveDown(0.6);

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. STARTUP DOCUMENTATION (KYM) CHECKLIST
  // ═══════════════════════════════════════════════════════════════════════════
  doc
    .fillColor(brandBlue)
    .fontSize(11)
    .font("Helvetica-Bold")
    .text("5. Startup Documentation (KYM) Enclosure Checklist");

  doc.moveDown(0.3);

  const kymDocs = [
    "Certificate of Incorporation (COI) – STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED",
    "Company Permanent Account Number (PAN Card)",
    "Cancelled Cheque / Bank Statement for Merchant Settlement Account",
    "Authorized Signatory / Director KYC (PAN & Aadhaar)",
    "DPIIT / Startup India Recognition Certificate (if applicable)",
  ];

  kymDocs.forEach((docItem, idx) => {
    doc
      .fillColor(successGreen)
      .fontSize(8)
      .font("Helvetica-Bold")
      .text(`[✓] `, { continued: true })
      .fillColor(textColor)
      .font("Helvetica")
      .text(docItem);
    doc.moveDown(0.2);
  });

  doc.moveDown(0.6);

  // Footer Note
  doc
    .moveTo(45, doc.y)
    .lineTo(550, doc.y)
    .strokeColor(borderColor)
    .lineWidth(1)
    .stroke();

  doc.moveDown(0.4);

  doc
    .fillColor(mutedText)
    .fontSize(8)
    .font("Helvetica")
    .text(
      "Submitted by: Student Forge Technologies Private Limited  |  Director / Authorized Signatory  |  Date: " +
        new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
      { align: "center" }
    );

  doc.end();

  stream.on("finish", () => {
    console.log("✅ PDF Generated successfully:", outputPath);
  });
}

generatePaymentFlowPDF();

