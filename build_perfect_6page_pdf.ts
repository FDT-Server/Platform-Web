import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

function createPerfect6PagePDF() {
  const doc = new PDFDocument({
    autoFirstPage: false,
    margin: 0,
    size: 'A4' // 595.28 x 841.89 points
  });

  const outputPath = path.join(process.cwd(), 'Razorpay_Integration_Code_Documentation.pdf');
  const writeStream = fs.createWriteStream(outputPath);
  doc.pipe(writeStream);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const snapshotsDir = path.join(process.cwd(), 'snapshots_6pages');

  const pages = [
    { title: '1. src/app/checkout/CheckoutContent.tsx (SDK Dynamic Loader)', file: 'page1.png' },
    { title: '2. src/app/checkout/CheckoutContent.tsx (Payment Handler & Verification)', file: 'page2.png' },
    { title: '3. src/app/api/payments/create-order/route.ts (Order Creation API)', file: 'page3.png' },
    { title: '4. src/app/api/payments/verify/route.ts (HMAC-SHA256 Signature Verification API)', file: 'page4.png' },
    { title: '5. src/app/api/otp/send-mobile/route.ts (Mobile OTP Send API)', file: 'page5.png' },
    { title: '6. src/app/api/otp/verify-mobile/route.ts (Mobile OTP Verification API)', file: 'page6.png' },
  ];

  pages.forEach((pageInfo, index) => {
    doc.addPage();

    // Top Dark Header (#0F172A)
    doc.rect(0, 0, pageWidth, 40).fill('#0F172A');
    doc.fillColor('#F8FAFC').fontSize(12).font('Helvetica-Bold').text(pageInfo.title, 35, 14);

    // Code Image
    const imgPath = path.join(snapshotsDir, pageInfo.file);
    if (fs.existsSync(imgPath)) {
      doc.image(imgPath, 35, 50, { width: 525 });
    }

    // Footer
    doc.fillColor('#94A3B8').fontSize(9).font('Helvetica').text(`Page ${index + 1} of 6`, 35, pageHeight - 22);
  });

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Successfully built 6-page PDF: ${outputPath}`);
  });
}

createPerfect6PagePDF();
