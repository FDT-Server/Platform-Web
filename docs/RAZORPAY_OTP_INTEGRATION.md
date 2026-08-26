# Technical Documentation: Razorpay Payment Gateway & Mobile OTP Integration

## 1. Overview & Architecture

This document provides a comprehensive technical reference for the **Razorpay Payment Gateway** and **Mobile OTP Verification System** implemented in the platform. The system supports full online payment flows with instant premium user upgrades, HMAC-SHA256 signature verification, mobile OTP verification prior to payment unlock, and a fallback manual UTR transfer workflow.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Next.js Client (CheckoutContent.tsx)
    participant OTP_API as Mobile OTP API (/api/otp/*)
    participant Pay_API as Payment API (/api/payments/*)
    participant Database as PostgreSQL (Prisma DB)
    participant Razorpay as Razorpay Gateway API

    %% Mobile OTP Flow
    User->>Frontend: Enter Mobile Number & Click "Send OTP"
    Frontend->>OTP_API: POST /api/otp/send-mobile { phone }
    OTP_API->>Database: Store 6-digit OTP code & 5-min expiry in MobileOtp table
    OTP_API-->>Frontend: { success: true }
    User->>Frontend: Enter 6-digit OTP & Click "Verify OTP"
    Frontend->>OTP_API: POST /api/otp/verify-mobile { phone, otp }
    OTP_API->>Database: Verify & mark phone as verified
    OTP_API-->>Frontend: { success: true }
    Frontend-->>User: Unlock "Pay via Razorpay" button

    %% Razorpay Checkout Flow
    User->>Frontend: Click "Pay ₹49 / ₹499 via Razorpay"
    Frontend->>Pay_API: POST /api/payments/create-order { plan }
    Pay_API->>Razorpay: razorpay.orders.create({ amount, currency, receipt })
    Razorpay-->>Pay_API: Return order_id
    Pay_API-->>Frontend: { orderId, amount, currency, keyId }
    Frontend->>Razorpay: Open Razorpay Checkout Modal (window.Razorpay)
    User->>Razorpay: Complete Payment (UPI / Card / NetBanking)
    Razorpay-->>Frontend: Return razorpay_payment_id, razorpay_order_id, razorpay_signature
    Frontend->>Pay_API: POST /api/payments/verify { order_id, payment_id, signature }
    Pay_API->>Pay_API: Validate HMAC SHA256 (order_id + "|" + payment_id, secret)
    Pay_API->>Database: Update User isPremium = true & Create APPROVED PaymentRequest
    Pay_API-->>Frontend: { success: true }
    Frontend-->>User: Show Instant Verification & Upgrade Screen
```

---

## 2. Environment Variables Configuration

The integration requires the following environment variables set in `.env.local` or environment config:

```env
# Razorpay Credentials
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="your_razorpay_secret"
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_..."

# Twilio SMS OTP Credentials (Optional / Dev Bypass)
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""
TWILIO_VERIFY_SID=""
```

*Note: In development or bypass mode (when Twilio credentials are blank), test OTP codes `111111` or `123456` or the generated console OTP code can be used for instant testing.*

---

## 3. Database Schema (Prisma)

### `MobileOtp` Model
Stores phone number verification requests and OTP expiration states.

```prisma
model MobileOtp {
  phone     String   @id
  otpCode   String
  otpExpiry DateTime
  verified  Boolean  @default(false)
}
```

### `PaymentRequest` Model
Tracks payment transaction logs and status.

```prisma
model PaymentRequest {
  id          String   @id @default(uuid())
  userId      String
  userName    String
  userEmail   String
  plan        String
  referenceNo String
  name        String
  utrNo       String
  status      String   @default("PENDING") // APPROVED for Razorpay, PENDING for Manual UTR
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

---

## 4. API Endpoints

### 4.1 Mobile OTP APIs

#### `POST /api/otp/send-mobile`
Generates and sends a 6-digit OTP to the user's mobile number.

- **Request Body:** `{ "phone": "9876543210" }`
- **Response:**
  ```json
  {
    "success": true,
    "message": "OTP sent successfully",
    "dev": true
  }
  ```

#### `POST /api/otp/verify-mobile`
Verifies the submitted 6-digit OTP code against the database record.

- **Request Body:** `{ "phone": "9876543210", "otp": "111111" }`
- **Response:**
  ```json
  {
    "success": true,
    "message": "Mobile number verified successfully"
  }
  ```

---

### 4.2 Razorpay Payment APIs

#### `POST /api/payments/create-order`
Creates an official order instance using the Razorpay Node.js SDK.

- **Authentication:** Requires session cookie validation (`sessionToken`).
- **Request Body:** `{ "plan": "monthly" }` or `{ "plan": "yearly" }`
- **Logic:**
  1. Validates user session.
  2. Converts selected plan amount into paise (e.g. ₹49 = 4900 paise, ₹499 = 49900 paise).
  3. Initializes `Razorpay` SDK with `key_id` and `key_secret`.
  4. Calls `razorpay.orders.create()` with receipt and metadata notes.
- **Response:**
  ```json
  {
    "success": true,
    "orderId": "order_Px123456789",
    "amount": 4900,
    "currency": "INR",
    "keyId": "rzp_test_...",
    "user": {
      "name": "Student Name",
      "email": "student@example.com"
    }
  }
  ```

#### `POST /api/payments/verify`
Validates the cryptographic HMAC-SHA256 signature returned by Razorpay Checkout upon successful payment completion.

- **Authentication:** Requires session cookie validation (`sessionToken`).
- **Request Body:**
  ```json
  {
    "razorpay_order_id": "order_Px123456789",
    "razorpay_payment_id": "pay_Px987654321",
    "razorpay_signature": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "plan": "monthly"
  }
  ```
- **HMAC Signature Verification Logic:**
  ```typescript
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expectedSignature = crypto
    .createHmac("sha256", keySecret)
    .update(body.toString())
    .digest("hex");

  const isSignatureValid = expectedSignature === razorpay_signature;
  ```
- **Action on Verification Success:**
  1. Updates `User.isPremium = true`.
  2. Logs transaction record in `PaymentRequest` table with status `APPROVED`.
- **Response:**
  ```json
  {
    "success": true,
    "message": "Payment verified successfully."
  }
  ```

---

## 5. Client-Side Implementation (`CheckoutContent.tsx`)

### Key Components & Logic Flow:
1. **Dynamic Razorpay SDK Injection:**
   - Evaluates `window.Razorpay` or injects `https://checkout.razorpay.com/v1/checkout.js` with polling resilience to bypass script loading delays/ad-blockers.
2. **Mobile OTP Gatekeeper:**
   - Locks the payment execution button until mobile number OTP verification (`mobileVerified === true`) is satisfied.
3. **Payment Execution Handler (`handleRazorpayPayment`):**
   - Calls `/api/payments/create-order`.
   - Opens `window.Razorpay(options)` modal.
   - On payment modal completion, executes `handler` callback sending signature data to `/api/payments/verify`.
   - Renders instant success feedback UI and redirects user to `/dashboard`.
4. **Fallback Manual Transfer Mode:**
   - Allows users to submit UTR reference numbers directly if online gateway access is blocked or manual processing is preferred.

---

## 6. Testing Instructions (Localhost / Development)

1. **Start Dev Server:**
   ```bash
   npm run dev
   ```
2. **Mobile OTP Verification:**
   - Navigate to `/checkout?plan=monthly`.
   - Enter standard Indian mobile number (e.g. `9876543210`) and click **Send OTP**.
   - Input test OTP `111111` or `123456` and click **Verify OTP**.
3. **Razorpay Checkout Modal & Test Cards:**
   - Click **Pay ₹49 via Razorpay / HDFC Gateway**.
   - In Razorpay modal popup, select **Netbanking / Card / UPI**.
   - Use Razorpay Test Credentials / Success button in test popup.
   - Modal will auto-close, verify signature, upgrade account to Premium, and render instant confirmation screen.
