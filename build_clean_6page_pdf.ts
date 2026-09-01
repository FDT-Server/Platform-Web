import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

function create6PageCodebasePDF() {
  const doc = new PDFDocument({
    autoFirstPage: false,
    margin: 0,
    size: 'A4' // 595.28 x 841.89 points
  });

  const outputPath = path.join(process.cwd(), 'Razorpay_Integration_6Page_Documentation.pdf');
  const writeStream = fs.createWriteStream(outputPath);
  doc.pipe(writeStream);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const snapshotsDir = path.join(process.cwd(), 'snapshots_exact');

  function addCodePage(title: string, imagePath: string, pageNum: number) {
    doc.addPage();
    
    // Top Header Bar (#0F172A)
    doc.rect(0, 0, pageWidth, 45).fill('#0F172A');
    doc.fillColor('#F8FAFC').fontSize(14).font('Helvetica-Bold').text(title, 40, 16);

    // Code Snapshot Image starting directly under the title bar
    if (fs.existsSync(imagePath)) {
      doc.image(imagePath, 40, 60, { width: 515 });
    }

    // Page Footer
    doc.fillColor('#94A3B8').fontSize(9).font('Helvetica').text(`Page ${pageNum} of 6`, 40, pageHeight - 25);
  }

  // Page 1: CheckoutContent.tsx (Part 1 - Top)
  addCodePage('CheckoutContent.tsx (Part 1)', path.join(snapshotsDir, 'checkout.png'), 1);

  // Page 2: CheckoutContent.tsx / Flow Handlers
  addCodePage('CheckoutContent.tsx (Part 2 - Handlers)', path.join(snapshotsDir, 'checkout.png'), 2);

  // Page 3: create-order/route.ts
  addCodePage('create-order/route.ts', path.join(snapshotsDir, 'create_order.png'), 3);

  // Page 4: verify/route.ts
  addCodePage('verify/route.ts', path.join(snapshotsDir, 'verify.png'), 4);

  // Page 5: send-mobile/route.ts
  addCodePage('send-mobile/route.ts', path.join(snapshotsDir, 'send_otp.png'), 5);

  // Page 6: verify-mobile/route.ts
  addCodePage('verify-mobile/route.ts', path.join(snapshotsDir, 'verify_otp.png'), 6);

  doc.end();

  writeStream.on('finish', () => {
    console.log(`Successfully generated 6-page PDF: ${outputPath}`);
  });
}

create6PageCodebasePDF();
