import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import prisma from "@/lib/db";
import DashboardLayout from "@/components/DashboardLayout";
import Footer from "@/components/Footer";
import BootcampRoadmapIllustration from "@/components/BootcampRoadmapIllustration";
import {
  IconSchool,
  IconClock,
  IconCertificate,
  IconCheck,
  IconUsers,
  IconCode,
  IconServer,
  IconDatabase,
  IconCpu,
  IconRocket,
  IconSparkles,
  IconArrowRight,
  IconShieldCheck,
  IconDeviceLaptop,
} from "@tabler/icons-react";

export const metadata = {
  title: "System Design Bootcamp | Studentforge Academy",
  description:
    "4-Week Intensive System Design Bootcamp crafted for engineering students and early developers to crack Tier-1 product tech interviews.",
};

export default async function SystemDesignBootcampPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  let user = null;
  if (sessionToken) {
    user = await prisma.user.findUnique({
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
  }

  const weeks = [
    {
      weekNumber: 1,
      title: "Foundations of High-Scale Distributed Systems & Networking",
      icon: IconServer,
      badge: "Week 1",
      deliverable: "Capstone 1: Build a Distributed URL Shortener (100M+ Req/day)",
      topics: [
        "Monolithic vs Microservices: Architectural trade-offs & migration patterns",
        "Throughput, Latency, SLA/SLO & CAP Theorem applied to real infrastructure",
        "Load Balancing: Layer 4 vs Layer 7, Nginx reverse proxy & Consistent Hashing",
        "API Gateways, Rate Limiting algorithms (Token Bucket, Leaky Bucket) & CDNs",
      ],
    },
    {
      weekNumber: 2,
      title: "Scalable Data Engineering, Partitioning & Distributed Caching",
      icon: IconDatabase,
      badge: "Week 2",
      deliverable: "Capstone 2: Real-time High-Throughput Notification Engine",
      topics: [
        "SQL vs NoSQL: Deep-dive into PostgreSQL, MongoDB, Cassandra & DynamoDB",
        "Database Scaling: Leader-Follower replication, Read Replicas & Connection Pooling",
        "Horizontal Sharding Strategies: Hash-based vs Range-based data partitioning",
        "Distributed Caching with Redis & Memcached (Cache-Aside, Write-Through, LRU/LFU)",
      ],
    },
    {
      weekNumber: 3,
      title: "Asynchronous Pipelines, Kafka Event Streams & Consistency",
      icon: IconCpu,
      badge: "Week 3",
      deliverable: "Capstone 3: Flash-Sale High-Concurrency Order Processing System",
      topics: [
        "Synchronous vs Asynchronous Communication: REST vs gRPC vs WebSockets",
        "Message Brokers vs Event Streaming: RabbitMQ vs Apache Kafka deep-dive",
        "Partition offsets, Consumer groups, Idempotency & Exactly-Once semantics",
        "Distributed Transactions: 2-Phase Commit (2PC) vs Saga Orchestration pattern",
      ],
    },
    {
      weekNumber: 4,
      title: "Enterprise System Walkthroughs, Fault Tolerance & SDE Interviews",
      icon: IconRocket,
      badge: "Week 4",
      deliverable: "Capstone 4: Complete Uber / Netflix Architecture Defense + Mock Interview",
      topics: [
        "Real-World Deep Dive: Designing Uber/Ola (Geospatial QuadTrees & Real-time Matching)",
        "Real-World Deep Dive: Designing Netflix/YouTube (Chunking, Transcoding & Video CDN)",
        "System Resilience: Circuit Breaker pattern (Resilience4j), Observability & Metrics",
        "FAANG/Product Startup System Design Interview Playbook & Resume Architecture Framing",
      ],
    },
  ];

  const studentBenefits = [
    {
      title: "Crafted for College Engineers",
      desc: "Zero prior system design knowledge assumed. We take you from basic backend fundamentals to designing distributed systems that handle millions of requests.",
      icon: IconSchool,
    },
    {
      title: "Placement & SDE Interview Ready",
      desc: "Crack High-Level Design (HLD) rounds in campus placements and off-campus drives for Tier-1 product tech companies and high-growth startups.",
      icon: IconDeviceLaptop,
    },
    {
      title: "2 Production-Ready GitHub Capstones",
      desc: "Walk away with verified architectural blueprints on your GitHub and resume instead of typical beginner clone projects.",
      icon: IconCode,
    },
    {
      title: "1-Year Free Platform Premium (₹999 Value)",
      desc: "Enrolling gives you 1 full year of Studentforge Platform Premium Access — unlimited StudyPods, all other course modules, and AI tools at no extra cost.",
      icon: IconSparkles,
    },
  ];

  const content = (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 animate-fadeIn font-sans">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
        <Link href="/courses" className="hover:text-indigo-600 transition">
          Academy
        </Link>
        <span>/</span>
        <span className="text-slate-800 font-bold">System Design Bootcamp</span>
      </div>

      {/* Hero Banner Section */}
      <div className="relative rounded-3xl bg-slate-900 text-white p-6 sm:p-10 lg:p-12 overflow-hidden border border-slate-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 bg-amber-950/70 border border-amber-600/40 px-3 py-1 rounded-full uppercase tracking-wider">
              <IconSparkles className="w-3.5 h-3.5 text-amber-400" />
              Flagship Student Specialization
            </span>
            <span className="text-[11px] font-bold text-indigo-300 bg-indigo-950/70 border border-indigo-700/50 px-3 py-1 rounded-full uppercase tracking-wider">
              4 Weeks Intensive
            </span>
            <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-700/50 px-3 py-1 rounded-full uppercase tracking-wider">
              Placement Oriented
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
            System Design & High-Scalability Bootcamp
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-medium">
            Master distributed systems, microservices, database sharding, and real-time Kafka event streams. Designed specifically for engineering students and early developers aiming for high-paying SDE roles in top product companies.
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-300 font-medium">
            <span className="flex items-center gap-1.5">
              <IconClock className="w-4 h-4 text-amber-400" /> 4 Weeks (Self-paced + Live Project Reviews)
            </span>
            <span className="flex items-center gap-1.5">
              <IconUsers className="w-4 h-4 text-indigo-400" /> 1-on-1 Mentor Guidance
            </span>
            <span className="flex items-center gap-1.5">
              <IconCertificate className="w-4 h-4 text-emerald-400" /> Industry Verified Certificate
            </span>
          </div>

          {/* Pricing & CTA Card */}
          <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-6 border-t border-slate-800">
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">All-Inclusive Student Pricing</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-black text-white">₹2,999</span>
                <span className="text-xs text-slate-400 line-through">₹8,999</span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  66% Student Scholarship
                </span>
              </div>
              <p className="text-[11px] text-amber-300 font-medium mt-1">
                ⭐ Bonus: Includes 1 Full Year of Studentforge Platform Premium Access (worth ₹999) Free!
              </p>
            </div>

            <Link
              href="/checkout?plan=bootcamp"
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-extrabold px-8 py-4 rounded-2xl text-sm transition-all duration-200 shadow-xl shadow-indigo-600/30 hover:scale-105 flex items-center justify-center gap-2"
            >
              <span>Enroll in Bootcamp (₹2,999)</span>
              <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Why Engineering Students Need This Section */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">
            Designed for College Engineers
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Bridging the College-to-Product Company Gap
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Universities teach theoretical DSA, but top tech companies evaluate whether you can build scalable backend systems in production.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {studentBenefits.map((b, idx) => {
            const IconComponent = b.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all duration-200 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <IconComponent className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-snug">{b.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Flowing Line Roadmap Illustration Component */}
      <BootcampRoadmapIllustration />

      {/* 4-Week Detailed Syllabus & Roadmap */}
      <div className="space-y-6">
        <div className="space-y-2">
          <span className="text-xs font-bold text-amber-700 uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            Comprehensive Curriculum
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Week-by-Week Roadmap
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Each week includes structured lessons, system architecture diagrams, and a concrete capstone project.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {weeks.map((week) => {
            const IconComponent = week.icon;
            return (
              <div
                key={week.weekNumber}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 hover:border-indigo-400 hover:shadow-lg transition-all duration-200 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md">
                      {week.badge}
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                        {week.title}
                      </h3>
                      <p className="text-xs text-indigo-600 font-bold mt-0.5 flex items-center gap-1.5">
                        <IconSparkles className="w-3.5 h-3.5" />
                        {week.deliverable}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full w-fit">
                    Module {week.weekNumber} of 4
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {week.topics.map((topic, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 font-medium">
                      <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                        <IconCheck className="w-3 h-3" />
                      </div>
                      <span>{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Certification & Credential Card */}
      <div className="rounded-3xl bg-linear-to-r from-amber-500/10 via-amber-50 to-white p-6 sm:p-8 border border-amber-200 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
            <IconCertificate className="w-4 h-4 text-amber-700" />
            Verified Credential
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Studentforge Certified System Design Architect
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Upon successfully defending your capstone architecture in Week 4, receive a verifiable digital credential to showcase on LinkedIn, your portfolio, and resume for campus recruitment.
          </p>
        </div>

        <Link
          href="/checkout?plan=bootcamp"
          className="shrink-0 bg-slate-950 hover:bg-slate-900 text-white font-extrabold px-6 py-3.5 rounded-xl text-xs transition shadow-md flex items-center gap-2 select-none"
        >
          <span>Claim Student Seat (₹2,999)</span>
          <IconArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Bottom FAQ Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-6">
        <h3 className="text-xl font-extrabold text-slate-900">Frequently Asked Questions for Students</h3>
        <div className="space-y-4 text-xs">
          <div className="space-y-1">
            <h4 className="font-bold text-slate-900">Q: Can 2nd or 3rd year engineering students follow this course?</h4>
            <p className="text-slate-600 leading-relaxed">
              Yes, absolutely! The course starts from fundamental client-server architecture and builds up to enterprise systems step-by-step.
            </p>
          </div>
          <div className="space-y-1 border-t border-slate-100 pt-3">
            <h4 className="font-bold text-slate-900">Q: How does the 1-Year Free Premium access bonus work?</h4>
            <p className="text-slate-600 leading-relaxed">
              Upon completing payment for the Bootcamp (₹2,999), your account is automatically upgraded with 1 full year of Studentforge Platform Premium Access (worth ₹999), granting unlimited StudyPods and all other learning tracks for 365 days.
            </p>
          </div>
          <div className="space-y-1 border-t border-slate-100 pt-3">
            <h4 className="font-bold text-slate-900">Q: What is the refund policy?</h4>
            <p className="text-slate-600 leading-relaxed">
              We offer a transparent 7-day money-back guarantee in accordance with our Refund & Cancellation policy.
            </p>
          </div>
        </div>
      </div>

    </div>
  );

  if (user) {
    return <DashboardLayout user={user}>{content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Top Navbar */}
      <nav className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-sm font-black text-[#011E3B] tracking-tight">Platform</span>
          <div className="h-4 w-[1px] bg-slate-300" />
          <img
            src="https://ik.imagekit.io/dypkhqxip/sflogo?updatedAt=1774952380858"
            alt="Student Forge"
            className="h-7 w-auto object-contain"
          />
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5">
            Log In
          </Link>
          <Link
            href="/checkout?plan=bootcamp"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-xs"
          >
            Enroll (₹2,999)
          </Link>
        </div>
      </nav>

      {content}

      <Footer variant="light" />
    </div>
  );
}
