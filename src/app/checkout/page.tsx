import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import DashboardLayout from "@/components/DashboardLayout";
import CheckoutContent from "./CheckoutContent";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: PageProps) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionToken },
    select: {
      id: true,
      fullName: true,
      email: true,
      profileImage: true,
      isPremium: true,
      credits: true,
      streak: true,
    },
  });

  if (!user) {
    redirect("/login");
  }



  const { plan, success, error, order_id, payment_id, amount } = await searchParams;
  const planString = typeof plan === "string" ? plan : "monthly";
  const hasSuccess = success === "true" || success === "1";
  const errorMessage = typeof error === "string" ? error : "";

  let orderIdParam = typeof order_id === "string" ? order_id : "";
  let paymentIdParam = typeof payment_id === "string" ? payment_id : "";
  let amountParam = typeof amount === "string" ? amount : "";

  if (hasSuccess && (!orderIdParam || !paymentIdParam || !amountParam)) {
    const latestPayment = await prisma.paymentRequest.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });
    if (latestPayment) {
      if (!orderIdParam) orderIdParam = latestPayment.referenceNo || "";
      if (!paymentIdParam) paymentIdParam = latestPayment.utrNo || "";
      if (!amountParam) amountParam = latestPayment.plan === "YEARLY" ? "₹499.00" : "₹49.00";
    }
  }

  if (hasSuccess && !amountParam) {
    amountParam = planString.toLowerCase() === "yearly" ? "₹499.00" : "₹49.00";
  }

  return (
    <CheckoutContent
      user={user}
      plan={planString}
      initialSuccess={hasSuccess}
      initialError={errorMessage}
      initialOrderId={orderIdParam}
      initialPaymentId={paymentIdParam}
      initialAmount={amountParam}
    />
  );
}
