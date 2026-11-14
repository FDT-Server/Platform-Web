"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";

interface CheckoutContentProps {
  user: {
    fullName: string;
    email: string;
    profileImage?: string | null;
    isPremium: boolean;
  };
  plan: string;
  initialSuccess?: boolean;
  initialError?: string;
  initialOrderId?: string;
  initialPaymentId?: string;
  initialAmount?: string;
}

export default function CheckoutContent({
  user,
  plan,
  initialSuccess = false,
  initialError = "",
  initialOrderId = "",
  initialPaymentId = "",
  initialAmount = "",
}: CheckoutContentProps) {
  const router = useRouter();
  const [name, setName] = useState(user.fullName);
  const [referenceNo, setReferenceNo] = useState("");
  const [utrNo, setUtrNo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingRazorpay, setLoadingRazorpay] = useState(false);
  const [success, setSuccess] = useState(initialSuccess);
  const [verifiedSuccess, setVerifiedSuccess] = useState(initialSuccess);
  const [error, setError] = useState(initialError);
  const [paymentMode, setPaymentMode] = useState<"razorpay" | "utr">("razorpay");
  const [completedOrderDetails, setCompletedOrderDetails] = useState({
    orderId: initialOrderId,
    paymentId: initialPaymentId,
    amount: initialAmount,
  });

  const normalizedPlan = plan.toLowerCase();
  const isBootcamp = normalizedPlan === "bootcamp" || normalizedPlan === "system-design-bootcamp";
  const isMonthly = normalizedPlan === "monthly";

  let defaultCost = "₹99.00";
  let planLabel = "Monthly Premium Track";
  if (isBootcamp) {
    defaultCost = "₹2,999.00";
    planLabel = "System Design & Scalability Bootcamp (Includes 1-Year Free Premium)";
  } else if (!isMonthly) {
    defaultCost = "₹999.00";
    planLabel = "Yearly Premium Track";
  }

  const cost = completedOrderDetails.amount || defaultCost;

  // Handle Razorpay hosted checkout flow required by HDFC CollectNow and Razorpay Hosted Checkout
  const handleRazorpayPayment = async () => {
    setLoadingRazorpay(true);
    setError("");

    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: isBootcamp ? "bootcamp" : isMonthly ? "monthly" : "yearly",
        }),
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success) {
        throw new Error(orderData.error || "Failed to initialize payment gateway.");
      }

      if (typeof window === "undefined") {
        throw new Error("Payment cannot be initiated outside the browser.");
      }

      const form = document.createElement("form");
      form.method = "POST";
      form.action = "https://api.razorpay.com/v1/checkout/embedded";
      form.style.display = "none";

      const fields: Record<string, string> = {
        key_id: orderData.keyId,
        amount: String(orderData.amount),
        currency: orderData.currency,
        order_id: orderData.orderId,
        name: "STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED",
        description: `${planLabel}`,
        image: "https://ik.imagekit.io/dypkhqxip/sflogo?updatedAt=1774952380858",
        callback_url: `${window.location.origin}/api/payments/callback`,
        cancel_url: `${window.location.origin}/checkout?error=payment_cancelled`,
        "prefill[name]": orderData.user.name || user.fullName,
        "prefill[email]": orderData.user.email || user.email,
        "notes[userId]": orderData.user.userId || "",
        "notes[plan]": isBootcamp ? "BOOTCAMP" : isMonthly ? "MONTHLY" : "YEARLY",
      };

      Object.entries(fields).forEach(([name, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (err: any) {
      console.error("Hosted checkout launch error:", err);
      setError(err?.message || "Failed to start Razorpay hosted checkout.");
      setLoadingRazorpay(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !referenceNo.trim() || !utrNo.trim() || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/payment-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: isMonthly ? "monthly" : "yearly",
          referenceNo,
          name,
          utrNo,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        setError(data.error || "Failed to submit checkout details.");
      }
    } catch (err) {
      setError("An unexpected network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  // Instant Verified Success Screen (Razorpay Modal Complete or callback redirect)
  if (verifiedSuccess || initialSuccess) {
    const displayOrderNo = initialOrderId || completedOrderDetails.orderId || "ORD_" + user.email.substring(0, 5).toUpperCase();
    const displayPaymentId = initialPaymentId || completedOrderDetails.paymentId || "pay_verified";
    const displayAmount = initialAmount || completedOrderDetails.amount || cost;

    return (
      <DashboardLayout user={user}>
        <div className="flex h-fit w-full flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-white p-8 md:p-12 shadow-sm text-center max-w-2xl mx-auto animate-fadeIn mt-10">
          <div className="w-20 h-20 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-600 flex items-center justify-center shadow-md animate-bounce">
            <span className="material-symbols-outlined text-[44px]">verified</span>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mt-6 leading-tight">
            Payment Verified & Account Activated!
          </h3>
          <p className="text-xs text-slate-600 mt-2 max-w-md leading-relaxed">
            Your transaction via <strong>Razorpay / HDFC Gateway</strong> was verified in real-time.
          </p>

          {/* Audit Mandate Box: Displays Order number, Amount, and Success Message */}
          <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 my-6 text-left space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
              <span className="text-xs text-slate-500 font-semibold">Payment Status</span>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full">
                SUCCESS / CAPTURED
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-semibold">Order Number</span>
              <span className="text-xs font-mono font-bold text-slate-850 select-all">{displayOrderNo}</span>
            </div>
            {displayPaymentId && (
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-semibold">Payment ID</span>
                <span className="text-xs font-mono font-bold text-slate-850 select-all">{displayPaymentId}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-200/80 pt-2.5">
              <span className="text-xs text-slate-700 font-extrabold">Total Amount Paid</span>
              <span className="text-sm font-black text-indigo-700">{displayAmount}</span>
            </div>
          </div>

          <button
            onClick={() => {
              router.push("/dashboard");
              router.refresh();
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 py-3.5 text-xs font-bold transition shadow-md cursor-pointer select-none"
          >
            Go to Premium Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Manual UTR Submitted Screen
  if (success) {
    return (
      <DashboardLayout user={user}>
        <div className="flex h-fit w-full flex-col items-center justify-center rounded-2xl border border-slate-350 bg-white p-8 md:p-16 shadow-sm text-center max-w-2xl mx-auto animate-fadeIn mt-10">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-250 text-emerald-600 flex items-center justify-center shadow-xs animate-pulse">
            <span className="material-symbols-outlined text-[36px]">check_circle</span>
          </div>
          <h3 className="text-2xl font-black text-slate-800 mt-6 leading-tight">
            Receipt Details Logged!
          </h3>
          <p className="text-sm text-slate-600 mt-3 max-w-md leading-relaxed">
            Your payment reference and UTR details have been logged. The administrator will verify the receipt and enable your Premium access shortly.
          </p>
          <div className="border-t border-slate-200/80 w-full my-6" />
          <button
            onClick={() => {
              router.push("/dashboard");
              router.refresh();
            }}
            className="bg-black hover:bg-slate-900 text-white rounded-xl px-8 py-3 text-xs font-bold transition shadow-xs cursor-pointer select-none"
          >
            Go to Dashboard
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="w-full px-4 md:px-8 py-6 space-y-6 animate-fadeIn">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium select-none">
          <a href="/plans" className="hover:text-indigo-600 transition">
            Plans
          </a>
          <span className="text-slate-350">/</span>
          <span className="text-slate-800 font-semibold">Checkout</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start max-w-5xl">
          <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white">
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px]">verified_user</span>
                Secure Checkout Gateway
              </h2>
              <p className="text-[11px] text-indigo-100 font-semibold mt-1 leading-relaxed">
                Powered by HDFC Bank Collect Now & Razorpay Payment Gateway (PCI-DSS Level 1 Compliant)
              </p>
            </div>

            <div className="p-6 space-y-6">
              {error && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-3.5 rounded-xl font-bold leading-relaxed space-y-2">
                  <p>{error}</p>
                  {error.includes("Ad-Blocker") && (
                    <button
                      type="button"
                      onClick={() => setPaymentMode("utr")}
                      className="text-xs text-indigo-700 underline font-extrabold hover:text-indigo-900 cursor-pointer block pt-1"
                    >
                      👉 Switch to Manual UTR Transfer mode
                    </button>
                  )}
                </div>
              )}

              {/* Selected Plan Summary Box */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Selected Plan</p>
                  <p className="text-sm font-extrabold text-slate-800 mt-0.5">{planLabel}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Amount</p>
                  <p className="text-lg font-black text-indigo-600">{cost}</p>
                </div>
              </div>

              {isBootcamp && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-[20px] text-emerald-600">stars</span>
                  <div className="text-xs text-emerald-900 font-medium">
                    <span className="font-bold">Student Advantage Bonus:</span> Includes <strong>1 Full Year of Studentforge Platform Premium Access</strong> (all tracks, StudyPods & certificates) free with this Bootcamp enrollment.
                  </div>
                </div>
              )}

              {/* Toggle Payment Mode Tabs */}
              <div className="flex border border-slate-200 rounded-xl p-1 bg-slate-100">
                <button
                  type="button"
                  onClick={() => setPaymentMode("razorpay")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                    paymentMode === "razorpay"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ⚡ Online Payment (Instant)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode("utr")}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                    paymentMode === "utr"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  📝 Manual UTR Transfer
                </button>
              </div>

              {/* Mode A: Razorpay Modal */}
              {paymentMode === "razorpay" && (
                <div className="space-y-5 pt-2">
                  {/* Info box */}
                  <div className="p-4 border border-indigo-100 rounded-2xl bg-indigo-50/50 space-y-2 text-xs text-slate-700">
                    <p className="font-bold text-slate-900 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-indigo-600 text-[18px]">lock</span>
                      Instant Online Activation
                    </p>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      Supports all Indian payment methods including <strong>UPI (GPay, PhonePe, Paytm), NetBanking, Credit Cards, and Debit Cards</strong>. Access will be unlocked immediately upon successful payment.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRazorpayPayment}
                    disabled={loadingRazorpay}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed text-white font-extrabold py-3.5 px-6 rounded-xl text-sm shadow-md transition duration-150 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {loadingRazorpay ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-[20px]">sync</span>
                        <span>Initializing Payment...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[20px]">credit_card</span>
                        <span>Pay Now</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-4 text-[10px] text-slate-400 font-semibold pt-1">
                    <span>🔒 256-Bit SSL Encryption</span>
                    <span>•</span>
                    <span>PCI-DSS Level 1 Compliant</span>
                  </div>
                </div>
              )}

              {/* Mode B: Manual UTR Form */}
              {paymentMode === "utr" && (
                <form onSubmit={handleCheckoutSubmit} className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Payer Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition text-slate-850 bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Payment Reference / UPI Transaction ID
                    </label>
                    <input
                      type="text"
                      required
                      value={referenceNo}
                      onChange={(e) => setReferenceNo(e.target.value)}
                      placeholder="e.g. UPI Ref ID or Bank Ref Number"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition text-slate-850 bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 flex items-center justify-between">
                      <span>UTR Number (12 Digits)</span>
                      <span className="text-[9px] text-slate-400 font-semibold lowercase">Required for manual banking audit</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={utrNo}
                      onChange={(e) => setUtrNo(e.target.value)}
                      placeholder="12-digit UTR bank number"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-xs font-medium focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition text-slate-850 bg-white"
                      maxLength={24}
                    />
                  </div>

                  <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100 mt-2">
                    <button
                      type="button"
                      onClick={() => router.push("/plans")}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-lg text-xs transition cursor-pointer select-none"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !referenceNo.trim() || !utrNo.trim()}
                      className="bg-slate-950 hover:bg-slate-900 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold px-5 py-2.5 rounded-lg text-xs shadow-xs transition duration-150 cursor-pointer flex items-center gap-1.5"
                    >
                      {submitting ? "Logging transaction..." : "Submit Receipt details"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Instructions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-5 rounded-3xl border border-slate-200 bg-slate-50 flex flex-col gap-4">
              <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">
                Official Merchant Info
              </h4>

              <div className="text-xs text-slate-600 space-y-3 font-medium leading-relaxed">
                <p>
                  Legal Entity: <strong className="text-slate-850">STUDENT FORGE TECHNOLOGIES PRIVATE LIMITED</strong>
                </p>
                <div className="bg-white p-3 border border-slate-200 rounded-xl text-center select-all font-mono font-bold text-slate-800 text-sm">
                  upi@studentforge
                </div>

                <p className="border-t border-slate-200/80 pt-3">
                  All electronic checkout transactions are processed through authorized payment gateway partners adhering to RBI & PCI-DSS Level 1 guidelines.
                </p>
              </div>

              <div className="border-t border-slate-200/80 pt-3 flex items-start gap-2 text-[10px] text-slate-400 font-semibold">
                <span className="material-symbols-outlined text-[16px] text-slate-400 shrink-0">info</span>
                <span>Automatic payment confirmation unlocks full access instantly.</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-dashed border-slate-300 bg-white text-center">
              <p className="text-[11px] text-slate-450 font-bold uppercase tracking-wider">Need help with payments?</p>
              <p className="text-xs text-slate-600 mt-1">Contact accounts at <strong>studentforgetechnologies@gmail.com</strong></p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
