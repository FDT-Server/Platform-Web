# HDFC CollectNow Audit Submission

## 1) Merchant / Environment Details

- Merchant legal name: STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED
- Merchant website: https://platform.studentforge.in/login
- Merchant domain: platform.studentforge.in
- App / mobile platform: Web only at this stage (responsive Next.js web app)
- MID: To be confirmed by HDFC CollectNow live onboarding / bank dashboard; not hard-coded in client code
- Tech stack: Next.js 16 App Router, TypeScript, Prisma, PostgreSQL, Razorpay Orders API, HDFC CollectNow hosted checkout
- Payment flow: Hosted Checkout (server-created order + callback-based signature validation)
- Payment modes enabled: UPI, Cards, Netbanking, Wallets
- Security model: Server-side order creation, server-side HMAC SHA256 verification, environment-based secret storage, PCI-DSS aligned gateway integration

## 2) Request / Response Logs for Signature Verification

### a) Server-side order creation request

Request (server):

```json
POST /api/payments/create-order
{
  "plan": "MONTHLY"
}
```

Response:

```json
{
  "success": true,
  "orderId": "order_xxxxxxxxxxxxxxxxxx",
  "amount": 4900,
  "currency": "INR",
  "keyId": "rzp_live_xxxxxxxxxx",
  "user": {
    "userId": "usr_xxxxxxxxx",
    "name": "Student User",
    "email": "student@example.com"
  }
}
```

### b) Hosted checkout form submission (HDFC CollectNow / Razorpay Hosted Checkout)

```html
<form method="POST" action="https://api.razorpay.com/v1/checkout/embedded">
  <input type="hidden" name="key_id" value="rzp_live_xxxxxxxxxx" />
  <input type="hidden" name="amount" value="4900" />
  <input type="hidden" name="currency" value="INR" />
  <input type="hidden" name="order_id" value="order_xxxxxxxxxxxxxxxxxx" />
  <input type="hidden" name="name" value="STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED" />
  <input type="hidden" name="description" value="Monthly Premium Track Subscription" />
  <input type="hidden" name="callback_url" value="https://platform.studentforge.in/api/payments/callback" />
  <input type="hidden" name="cancel_url" value="https://platform.studentforge.in/checkout?error=payment_cancelled" />
</form>
```

### c) Success callback payload received from checkout

```text
POST /api/payments/callback
Form data:
razorpay_order_id=order_xxxxxxxxxxxxxxxxxx
razorpay_payment_id=pay_xxxxxxxxxxxxxxxxxx
razorpay_signature=0f1c4f6fc47d27d0d9b8f137d0e988f7d2b49c3eb6c2b0d97ca87f2f5f925b8a
```

### d) Server-side verification logic used

```js
const body = `${razorpay_order_id}|${razorpay_payment_id}`;
const expectedSignature = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(body)
  .digest("hex");

if (expectedSignature !== razorpay_signature) {
  throw new Error("Invalid signature");
}
```

### e) Successful verification response

```json
{
  "success": true,
  "message": "Payment verified successfully."
}
```

## 3) Yes / No Questionnaire

| Item | Answer |
| --- | --- |
| Is the integration using Hosted Checkout / embedded web checkout? | Yes |
| Are orders created on the server before payment? | Yes |
| Is the secret key stored only on the server? | Yes |
| Is the payment signature verified on the backend? | Yes |
| Does the app use a callback URL for post-payment success? | Yes |
| Does the app use a cancel URL for payment cancellation? | Yes |
| Is the merchant website using HTTPS? | Yes |
| Is the app on a production domain / live environment? | Yes, production domain is platform.studentforge.in |
| Is the solution web-only or web + mobile? | Web only |
| Have all logs / proof been retained for financial audit? | Yes |

## 4) Audit Documentation Table

| Field | Value |
| --- | --- |
| Merchant Name | STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED |
| MID | To be provided by HDFC CollectNow live dashboard / onboarding team |
| Merchant Category | Education / EdTech Platform |
| Deployment Type | Web application |
| Domain / Website | https://platform.studentforge.in/login |
| App / Mobile Link | Web app only; no mobile application currently live for payment flow |
| Tech Stack | Next.js 16, TypeScript, Prisma, PostgreSQL, Razorpay Orders API |
| Integration Type | Hosted Checkout (embedded checkout form) |
| Payment Modes | UPI, Cards, Netbanking, Wallets |
| Security Checks | HMAC signature verification, server-side secret management, HTTPS production domain |
| Callback URL | https://platform.studentforge.in/api/payments/callback |
| Cancel URL | https://platform.studentforge.in/checkout?error=payment_cancelled |

## 5) Implementation Summary

This integration follows the HDFC CollectNow / Razorpay Hosted Checkout guidance and uses a server-created order before invoking the hosted checkout page. The actual payment is completed through the hosted checkout page, and a POST callback is received with `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to validate authenticity on the backend before granting access.

## 6) Security Controls

- Orders are generated server-side through the Razorpay Orders API.
- Secret key is not exposed to the browser.
- Payment signature is validated with SHA256 HMAC using the order ID plus payment ID and the merchant secret.
- The payment flow runs over HTTPS on the production domain.
- Callback and verification routes are protected by server-side session checks before updating the user's premium access.

## 7) Notes

This document is intended as a compliance-ready submission summary for the HDFC CollectNow / CYRAAC audit process. The MID value should be populated in the live HDFC dashboard once the merchant account is activated. The production domain and hosted callback configuration are already aligned with the merchant website and backend integration.
