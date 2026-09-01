import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';

function drawFullCodeCard(
  filename: string,
  filePath: string,
  outputPath: string,
  width = 1200,
  fontSize = 15,
  lineHeight = 22
) {
  const codeText = fs.readFileSync(filePath, 'utf-8');
  const lines = codeText.split('\n');
  const height = lines.length * lineHeight + 80;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Dark IDE Background (#1E1E1E)
  ctx.fillStyle = '#1E1E1E';
  ctx.fillRect(0, 0, width, height);

  // Title Bar Header (#252526)
  ctx.fillStyle = '#252526';
  ctx.fillRect(0, 0, width, 45);

  // Mac Window Dots
  ctx.beginPath(); ctx.arc(20, 22.5, 6, 0, Math.PI * 2); ctx.fillStyle = '#FF5F56'; ctx.fill();
  ctx.beginPath(); ctx.arc(38, 22.5, 6, 0, Math.PI * 2); ctx.fillStyle = '#FFBD2E'; ctx.fill();
  ctx.beginPath(); ctx.arc(56, 22.5, 6, 0, Math.PI * 2); ctx.fillStyle = '#27C93F'; ctx.fill();

  // Header Title
  ctx.fillStyle = '#CCCCCC';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(filename, 75, 28);

  // Code Rendering
  lines.forEach((line, index) => {
    const y = 68 + index * lineHeight;

    // Line number
    ctx.fillStyle = '#858585';
    ctx.font = `${fontSize - 2}px monospace`;
    ctx.fillText(String(index + 1).padStart(4, ' '), 15, y);

    // Code Text
    ctx.font = `${fontSize}px Consolas, "Courier New", monospace`;
    let color = '#D4D4D4';
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      color = '#6A9955';
    } else if (trimmed.startsWith('import') || trimmed.startsWith('export') || trimmed.startsWith('const') || trimmed.startsWith('return') || trimmed.startsWith('if') || trimmed.startsWith('await') || trimmed.startsWith('try') || trimmed.startsWith('catch')) {
      color = '#569CD6';
    } else if (line.includes('NextResponse') || line.includes('prisma') || line.includes('Razorpay') || line.includes('crypto')) {
      color = '#4EC9B0';
    } else if (line.includes('"') || line.includes("'") || line.includes('`')) {
      color = '#CE9178';
    }

    ctx.fillStyle = color;
    ctx.fillText(line, 75, y);
  });

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated full snapshot for ${filename}: ${outputPath}`);
}

const snapshotsDir = path.join(process.cwd(), 'snapshots_exact');
if (!fs.existsSync(snapshotsDir)) fs.mkdirSync(snapshotsDir, { recursive: true });

const root = process.cwd();
drawFullCodeCard('src/app/checkout/CheckoutContent.tsx', path.join(root, 'src/app/checkout/CheckoutContent.tsx'), path.join(snapshotsDir, 'checkout.png'));
drawFullCodeCard('src/app/api/payments/create-order/route.ts', path.join(root, 'src/app/api/payments/create-order/route.ts'), path.join(snapshotsDir, 'create_order.png'));
drawFullCodeCard('src/app/api/payments/verify/route.ts', path.join(root, 'src/app/api/payments/verify/route.ts'), path.join(snapshotsDir, 'verify.png'));
drawFullCodeCard('src/app/api/otp/send-mobile/route.ts', path.join(root, 'src/app/api/otp/send-mobile/route.ts'), path.join(snapshotsDir, 'send_otp.png'));
drawFullCodeCard('src/app/api/otp/verify-mobile/route.ts', path.join(root, 'src/app/api/otp/verify-mobile/route.ts'), path.join(snapshotsDir, 'verify_otp.png'));
