import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

function generateAuditPDF() {
  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
  });

  const outputPaths = [
    path.join(process.cwd(), "docs", "HDFC_COLLECTNOW_AUDIT_SUBMISSION.pdf"),
    path.join(process.cwd(), "Razorpay_Security_Audit_Checklist.pdf"),
  ];

  // Ensure docs directory exists
  const docsDir = path.dirname(outputPaths[0]);
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }

  const stream = fs.createWriteStream(outputPaths[0]);
  doc.pipe(stream);

  const primaryColor = "#1E3A8A";
  const textColor = "#1E293B";
  const highlightColor = "#2563EB";

  // PAGE 1: Checklist Overview & Confirmations (Exact matching uploaded document)
  doc.fillColor(primaryColor).fontSize(14).font("Helvetica-Bold").text("(Security Audit Checklist)", { align: "left" });
  doc.moveDown(1.5);

  doc.fillColor(textColor).fontSize(10.5).font("Helvetica").text(
    "Please find below the information required for initiating the security audit process post the completion of the integration. Kindly share the required information/screenshot to ",
    { continued: true, lineGap: 3 }
  );
  doc.fillColor(highlightColor).font("Helvetica-Bold").text("collectnow-integrations@razorpay.com");
  doc.fillColor(textColor);
  doc.moveDown(1.5);

  doc.font("Helvetica-Bold").fontSize(11).text("1-Screen shot transaction flow: ", { continued: true });
  doc.font("Helvetica").fontSize(10.5).text(
    "The complete transaction flow screenshots need to be captured. Right from the selection of the product/service, till the time the payment is success/failure."
  );
  doc.moveDown(1);

  doc.fillColor(primaryColor).font("Helvetica-Bold").fontSize(10.5).text("        •   The response page should display following data to end user in real-time:");
  doc.fillColor(textColor).font("Helvetica").fontSize(10);
  doc.text("                •   Order number");
  doc.text("                •   Amount");
  doc.text("                •   Success message");
  doc.moveDown(1.5);

  doc.font("Helvetica-Bold").fontSize(11).text("2- Verification request and response logs");
  doc.moveDown(1.5);

  doc.font("Helvetica-Bold").fontSize(11).text("3-Kindly refer below points before initiating the Security Audit Process, request your confirmation on the same.");
  doc.moveDown(1.2);

  const points = [
    "1) Maintain database to store the transaction details/ status (YES)",
    "2) Services/ payment confirmation to customer/ user will be provided on basis of Database Status (YES)",
    "3) We perform 7-8 transactions in the Security Audit process. Kindly prepare the amount/ options/ links/ records for the same (YES)",
    "4) Login credentials should be available till audit completion (YES)",
    "5) Do not clear database records till audit completion (YES)",
    "6) Provided UAT setup should be identical as per the production setup (YES)",
    "7) Implementation of dual inquiry, i.e. \"Status API\" in response (Mandatory) (YES)"
  ];

  points.forEach(pt => {
    doc.font("Helvetica").fontSize(10.5).text(pt, { lineGap: 6 });
  });

  // PAGE 2: Audit Checklist Table Part 1 (Exact matching uploaded document)
  doc.addPage();

  doc.fillColor(textColor).font("Helvetica").fontSize(10.5).text(
    "8) Implement the below Audit Checklist for integration process as well as Security Audit process",
    { lineGap: 4 }
  );
  doc.moveDown(1.5);

  doc.fillColor(primaryColor).font("Helvetica-Bold").fontSize(14).text("4-Audit Checklist");
  doc.moveDown(1);

  doc.fillColor(textColor).font("Helvetica").fontSize(10).text(
    "Note: All fields are mandatory kindly fill the below table and share the same. Also note that your below mentioned URL (home/login page) and Response URL should match with shared Screenshots URL.",
    { lineGap: 4 }
  );
  doc.moveDown(1.5);

  const tablePage2 = [
    ["MERCHANT NAME", "STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED"],
    ["TID / ACCOUNT ID", "70505781"],
    ["URL :", "https://platform.studentforge.in"],
    ["TRANSACTION URL is publicly accessible", "(Yes)"],
    ["LOGIN ID : (if any)", "studentforgetechnologies@gmail.com"],
    ["LOGIN PWD : (if any)", "(Available on request)"],
    ["RESPONSE URL :", "https://platform.studentforge.in/checkout"],
    ["DEVELOPER CONTACT NO :", "studentforgetechnologies@gmail.com"],
    ["DEVELOPER EMAIL ID :", "studentforgetechnologies@gmail.com"],
    ["TYPE:", "VAS"],
    ["Programming Language", "TypeScript / Next.js / Node.js"]
  ];

  tablePage2.forEach(([label, val]) => {
    doc.font("Helvetica-Bold").fontSize(10.5).fillColor(textColor).text(label);
    doc.font("Helvetica").fontSize(10.5).fillColor(highlightColor).text(val);
    doc.moveDown(0.7);
  });

  // PAGE 3: Audit Checklist Table Part 2 (Exact matching uploaded document)
  doc.addPage();

  const tablePage3 = [
    ["Seamless/Non-Seamless Integration", "Non-Seamless Integration"],
    ["Plugin Name and version (If Any)", "N/A"],
    ["Transaction Flow verified:", "Yes"],
    ["Multiple Amount Values (If Applicable):", "2 (Rs 49.00 / Rs 499.00)"],
    ["Transactions response is being stored in the database (including Failed)", "(Yes)"]
  ];

  tablePage3.forEach(([label, val]) => {
    doc.font("Helvetica-Bold").fontSize(10.5).fillColor(textColor).text(label);
    doc.font("Helvetica").fontSize(10.5).fillColor(highlightColor).text(val);
    doc.moveDown(1.2);
  });

  doc.end();

  stream.on("finish", () => {
    fs.copyFileSync(outputPaths[0], outputPaths[1]);
    console.log("Security Audit Checklist PDF generated cleanly at:", outputPaths);
  });
}

generateAuditPDF();
