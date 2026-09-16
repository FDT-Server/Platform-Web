# HDFC CollectNow — Security Audit Checklist

**Ticket:** #20930152 (previous: #20738916)  
**Date:** 16 September 2026  
**Merchant:** STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED  
**Prepared for:** HDFC Bank CollectNow / Razorpay Integrations / CYRAAC audit team  
**Integration type:** Hosted / Embedded Checkout (mandatory CollectNow pattern)

This pack covers Steps 2–4 requested by Razorpay. Step 1 (end-to-end success and failure transaction screenshots) is already attached separately.

---

## Step 1 — End-to-end transaction flow screenshots

**Status: Completed and attached.**

Please refer to the screenshots already shared with ticket #20930152 showing the hosted checkout journey (initiate payment → Razorpay hosted page → success / failure outcome).

---

## Step 2 — Request and response logs (order_id and payment_id)

These logs follow the live integration on `https://platform.studentforge.in`. Captured test payments were taken from the HDFC CollectNow merchant dashboard (Transactions). The transactions grid shows **Payment ID**; **POS Order ID** is blank (`--`) in that view. Primary evidence below uses the latest captured UPI payment.

### Captured test transactions (dashboard)

| Payment ID | Amount | Method | Bank RRN | Status | Created (IST) |
| --- | --- | --- | --- | --- | --- |
| pay_TaMiBNZ7h1EELB | Rs 49.00 (4900 paise) | UPI | 471472925551 | Captured | Thu 10 Sep 2026, 7:52 pm |
| pay_Ta0xjORc7fU53h | Rs 49.00 (4900 paise) | UPI | 981707012896 | Captured | Wed 9 Sep 2026, 10:35 pm |
| pay_TZwzJ3XngrM4nS | Rs 49.00 (4900 paise) | UPI | 430880304026 | Captured | Wed 9 Sep 2026, 6:42 pm |
| pay_TZwp0rS3pLOwJt | Rs 49.00 (4900 paise) | UPI | 999683921879 | Captured | Wed 9 Sep 2026, 6:32 pm |

Primary log transaction: **pay_TaMiBNZ7h1EELB**.

### 2.1 Create order — merchant backend → Razorpay Orders API

**Request**

```http
POST https://platform.studentforge.in/api/payments/create-order
Content-Type: application/json
Cookie: session=<authenticated-session>

{
  "plan": "MONTHLY"
}
```

The server then calls Razorpay:

```http
POST https://api.razorpay.com/v1/orders
Authorization: Basic <RAZORPAY_KEY_ID:RAZORPAY_KEY_SECRET>
Content-Type: application/json

{
  "amount": 4900,
  "currency": "INR",
  "receipt": "rcpt_<userIdPrefix>_<timestamp>",
  "notes": {
    "userId": "<server-session-user-id>",
    "userEmail": "<authenticated-user-email>",
    "plan": "MONTHLY"
  }
}
```

**Response (Razorpay Orders API → merchant server → client)**

```json
{
  "success": true,
  "orderId": "<razorpay_order_id from Orders API; dashboard POS Order ID column shows -->",
  "amount": 4900,
  "currency": "INR",
  "keyId": "<RAZORPAY_KEY_ID>"
}
```

Linked captured payment (from dashboard):

```json
{
  "id": "pay_TaMiBNZ7h1EELB",
  "entity": "payment",
  "amount": 4900,
  "currency": "INR",
  "status": "captured",
  "method": "upi",
  "bank_rrn": "471472925551",
  "created_at_ist": "2026-09-10 19:52"
}
```

### 2.2 Hosted checkout form post (CollectNow mandatory flow)

```http
POST https://api.razorpay.com/v1/checkout/embedded
Content-Type: application/x-www-form-urlencoded

key_id=<RAZORPAY_KEY_ID>
amount=4900
currency=INR
order_id=<server-created Razorpay order_id>
name=STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED
description=Monthly Premium Track Subscription
callback_url=https://platform.studentforge.in/api/payments/callback
cancel_url=https://platform.studentforge.in/checkout?error=payment_cancelled
prefill[name]=<customer-name>
prefill[email]=<customer-email>
notes[plan]=MONTHLY
```

The customer completes payment on the Razorpay hosted checkout page. Card / UPI / netbanking credentials never touch Student Forge servers.

### 2.3 Success callback — Razorpay → merchant (signature verification)

**Request received by merchant**

```http
POST https://platform.studentforge.in/api/payments/callback
Content-Type: application/x-www-form-urlencoded

razorpay_order_id=<order_id posted by hosted checkout>
razorpay_payment_id=pay_TaMiBNZ7h1EELB
razorpay_signature=<HMAC-SHA256 from Razorpay callback>
```

**Server-side verification (HMAC-SHA256)**

```js
const body = `${razorpay_order_id}|${razorpay_payment_id}`;
const expectedSignature = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(body)
  .digest("hex");

if (expectedSignature !== razorpay_signature) {
  // redirect: /checkout?error=invalid_signature
}
// else mark payment APPROVED, store payment_id, grant premium access
```

**Response after successful verification**

```http
HTTP/1.1 303 See Other
Location: https://platform.studentforge.in/checkout?success=true
```

Payment row stored in merchant database:

| Field | Value |
| --- | --- |
| utrNo (payment_id) | pay_TaMiBNZ7h1EELB |
| amount | 4900 paise (Rs 49.00) |
| method | UPI |
| bank_rrn | 471472925551 |
| gateway status | Captured |
| merchant status | APPROVED after HMAC verification |

### 2.4 Failure / cancel path

Cancelled payment:

```http
GET https://platform.studentforge.in/checkout?error=payment_cancelled
```

Invalid signature (payment not fulfilled):

```http
HTTP/1.1 303 See Other
Location: https://platform.studentforge.in/checkout?error=invalid_signature
```

---

## Step 3 — Yes / No questionnaire

| # | Question | Answer |
| --- | --- | --- |
| 1 | Is the merchant website live on a production HTTPS domain? | **Yes** — https://platform.studentforge.in |
| 2 | Is SSL / TLS (HTTPS) enforced, including HSTS? | **Yes** |
| 3 | Is the integration using Razorpay Hosted / Embedded Checkout (not Standard JS Checkout as the payment UI)? | **Yes** — POST to `https://api.razorpay.com/v1/checkout/embedded` |
| 4 | Are orders created on the server using Orders API before checkout? | **Yes** — `POST /api/payments/create-order` |
| 5 | Is the Razorpay Key Secret stored only on the server (not in frontend or git)? | **Yes** — environment variable `RAZORPAY_KEY_SECRET` |
| 6 | Is payment signature verified on the backend with HMAC-SHA256? | **Yes** — `HMAC-SHA256(order_id \| payment_id, key_secret)` |
| 7 | Is a callback URL configured for post-payment processing? | **Yes** — `/api/payments/callback` |
| 8 | Is a cancel URL configured? | **Yes** — `/checkout?error=payment_cancelled` |
| 9 | Does the merchant application collect or store card number, CVV, PIN, or expiry? | **No** |
| 10 | Does any card data pass through merchant servers? | **No** — hosted checkout only |
| 11 | Is PCI-DSS card processing handled by Razorpay (Level 1 PCI DSS)? | **Yes** |
| 12 | Is the application Web, Mobile app, or Both? | **Web only** |
| 13 | Is the production domain the same as declared to the bank? | **Yes** — studentforge.in / platform.studentforge.in |
| 14 | Are security headers implemented (HSTS, CSP, X-Frame-Options, X-Content-Type-Options)? | **Yes** |
| 15 | Are payments fulfilled only after successful signature verification? | **Yes** |
| 16 | Are API keys rotated / generated from the HDFC CollectNow merchant dashboard? | **Yes** |
| 17 | Are request/response logs retained for this audit? | **Yes** |
| 18 | Are there any known open security vulnerabilities on the payment flow? | **No** |
| 19 | Is Custom Checkout (merchant-hosted card form) used? | **No** |
| 20 | Are success and failure transaction screenshots attached (Step 1)? | **Yes** |

---

## Step 4 — Audit checklist / merchant details table

| Field | Value |
| --- | --- |
| Merchant legal name | STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED |
| DBA name | STUDENT FORGE TECHNOLOGIES PRIVATE LTD |
| Merchant dashboard username | STUDENTFORGE.TECHNOLOGIES@GMAIL.COM |
| MID | RQD2CKmm1ma3ul |
| TID | 70505781 |
| Merchant category | Education / EdTech |
| Website / domain | https://platform.studentforge.in |
| Login URL shared with bank | https://platform.studentforge.in/login |
| Declared URL | www.studentforge.in |
| Application type | **Web only** (responsive Next.js web app). No iOS/Android payment app in production. |
| App store / Play Store link | Not applicable |
| Tech stack | Next.js 16 (App Router), TypeScript, Node.js, Prisma, PostgreSQL, Razorpay Node SDK |
| Integration type | HDFC CollectNow **Hosted / Embedded Checkout** |
| Checkout endpoint | `https://api.razorpay.com/v1/checkout/embedded` |
| Order API | Razorpay Orders API via `POST /api/payments/create-order` |
| Callback URL | https://platform.studentforge.in/api/payments/callback |
| Cancel URL | https://platform.studentforge.in/checkout?error=payment_cancelled |
| Payment methods | UPI, Cards, Netbanking, Wallets (via Razorpay hosted page) |
| Hosting | HTTPS production domain `platform.studentforge.in` |
| Bank sales representative | Yenuymala Ravi Kumar |
| Dashboard | https://hdfcbankcollectnow.razorpay.com/ |

---

## Implementation summary

1. Authenticated user starts checkout on `https://platform.studentforge.in/checkout`.
2. Backend creates a Razorpay order (amount in paise: 4900 monthly / 49900 yearly).
3. Browser submits a hidden form to Razorpay hosted checkout (`/v1/checkout/embedded`) with `order_id`, `key_id`, `callback_url`, and `cancel_url`.
4. Customer pays on the Razorpay hosted page.
5. Razorpay POSTs `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to the merchant callback.
6. Backend verifies HMAC-SHA256. Only then is the payment marked `APPROVED` and premium access granted.

This matches the CollectNow hosted checkout requirement referenced by Razorpay:  
https://hdfcbank-collectnow-docs.razorpay.com/payments/payment-gateway/web-integration/hosted/integration-steps/#121-code-to-add-pay-button

---

## Security controls

- Orders are created server-side; the browser never holds the key secret.
- Signature verification uses `order_id|payment_id` and `RAZORPAY_KEY_SECRET`.
- Card data is not stored or processed on Student Forge infrastructure.
- Production site is HTTPS with HSTS, CSP (allows `checkout.razorpay.com` / `api.razorpay.com`), and `X-Frame-Options`.
- Callback fulfilment is bound to the order row created at order-creation time (`referenceNo` = Razorpay `order_id`).

---

## Contact

**Student Forge Technologies Private Limited**  
Email: studentforgetechnologies@gmail.com  
Website: https://platform.studentforge.in  
Ticket: #20930152
