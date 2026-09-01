import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';

function renderCodeImage(
  title: string,
  filePath: string,
  outputPath: string,
  startLine: number,
  maxLines: number,
  width = 1200,
  fontSize = 17,
  lineHeight = 26
) {
  const codeText = fs.readFileSync(filePath, 'utf-8');
  const allLines = codeText.split('\n');
  const lines = allLines.slice(startLine - 1, startLine - 1 + maxLines);

  const height = lines.length * lineHeight + 80;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background - Dark IDE Theme (#1E1E1E)
  ctx.fillStyle = '#1E1E1E';
  ctx.fillRect(0, 0, width, height);

  // Title Bar Header (#252526)
  ctx.fillStyle = '#252526';
  ctx.fillRect(0, 0, width, 45);

  // Window Control Dots
  ctx.beginPath(); ctx.arc(20, 22.5, 6, 0, Math.PI * 2); ctx.fillStyle = '#FF5F56'; ctx.fill();
  ctx.beginPath(); ctx.arc(38, 22.5, 6, 0, Math.PI * 2); ctx.fillStyle = '#FFBD2E'; ctx.fill();
  ctx.beginPath(); ctx.arc(56, 22.5, 6, 0, Math.PI * 2); ctx.fillStyle = '#27C93F'; ctx.fill();

  // File Title
  ctx.fillStyle = '#CCCCCC';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(title, 75, 28);

  lines.forEach((line, index) => {
    const lineNumber = startLine + index;
    const y = 70 + index * lineHeight;

    // Line numbers
    ctx.fillStyle = '#858585';
    ctx.font = `${fontSize - 2}px monospace`;
    ctx.fillText(String(lineNumber).padStart(4, ' '), 15, y);

    // Code Text
    ctx.font = `${fontSize}px Consolas, "Courier New", monospace`;
    let color = '#D4D4D4';
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      color = '#6A9955';
    } else if (trimmed.startsWith('import') || trimmed.startsWith('export') || trimmed.startsWith('const') || trimmed.startsWith('return') || trimmed.startsWith('if') || trimmed.startsWith('await') || trimmed.startsWith('try') || trimmed.startsWith('catch') || trimmed.startsWith('else')) {
      color = '#569CD6';
    } else if (line.includes('NextResponse') || line.includes('prisma') || line.includes('Razorpay') || line.includes('crypto') || line.includes('twilio')) {
      color = '#4EC9B0';
    } else if (line.includes('"') || line.includes("'") || line.includes('`')) {
      color = '#CE9178';
    }

    ctx.fillStyle = color;
    ctx.fillText(line, 75, y);
  });

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Rendered snippet: ${outputPath}`);
}

const dir = path.join(process.cwd(), 'snapshots_6pages');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const root = process.cwd();
const checkoutPath = path.join(root, 'src/app/checkout/CheckoutContent.tsx');
const createOrderPath = path.join(root, 'src/app/api/payments/create-order/route.ts');
const verifyPath = path.join(root, 'src/app/api/payments/verify/route.ts');
const sendOtpPath = path.join(root, 'src/app/api/otp/send-mobile/route.ts');
const verifyOtpPath = path.join(root, 'src/app/api/otp/verify-mobile/route.ts');

// Page 1: CheckoutContent.tsx (SDK Loader)
renderCodeImage('src/app/checkout/CheckoutContent.tsx (Part 1 - SDK Loader)', checkoutPath, path.join(dir, 'page1.png'), 45, 45);

// Page 2: CheckoutContent.tsx (Razorpay Handler)
renderCodeImage('src/app/checkout/CheckoutContent.tsx (Part 2 - Razorpay Handler)', checkoutPath, path.join(dir, 'page2.png'), 175, 48);

// Page 3: create-order/route.ts
renderCodeImage('src/app/api/payments/create-order/route.ts', createOrderPath, path.join(dir, 'page3.png'), 1, 83);

// Page 4: verify/route.ts
renderCodeImage('src/app/api/payments/verify/route.ts', verifyPath, path.join(dir, 'page4.png'), 1, 98);

// Page 5: send-mobile/route.ts
renderCodeImage('src/app/api/otp/send-mobile/route.ts', sendOtpPath, path.join(dir, 'page5.png'), 1, 85);

// Page 6: verify-mobile/route.ts
renderCodeImage('src/app/api/otp/verify-mobile/route.ts', verifyOtpPath, path.join(dir, 'page6.png'), 1, 81);
