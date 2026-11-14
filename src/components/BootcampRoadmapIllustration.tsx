"use client";

import React, { useState } from "react";
import {
  IconServer,
  IconDatabase,
  IconCpu,
  IconRocket,
  IconSparkles,
  IconAward,
  IconCheck,
  IconArrowRight,
} from "@tabler/icons-react";

interface Milestone {
  week: number;
  badge: string;
  title: string;
  sub: string;
  capstone: string;
  tags: string[];
  gradient: string;
  iconBg: string;
  borderColor: string;
  accentColor: string;
}

export default function BootcampRoadmapIllustration() {
  const [activeWeek, setActiveWeek] = useState<number>(1);

  const milestones: Milestone[] = [
    {
      week: 1,
      badge: "Week 01",
      title: "Foundations & Load Balancing",
      sub: "Monolith to Microservices, L4/L7 Nginx, Rate Limiting & CDNs",
      capstone: "Capstone 1: TinyURL Shortener (100M+ Req/Day)",
      tags: ["Throughput & Latency", "CAP Theorem", "Consistent Hashing", "API Gateways"],
      gradient: "from-blue-600 via-indigo-600 to-indigo-700",
      iconBg: "bg-blue-600 text-white shadow-blue-500/30",
      borderColor: "border-blue-300",
      accentColor: "#3B82F6",
    },
    {
      week: 2,
      badge: "Week 02",
      title: "Data Sharding & Redis Caching",
      sub: "PostgreSQL vs NoSQL, Horizontal Sharding & Cache Invalidation",
      capstone: "Capstone 2: Real-Time Notification Stream",
      tags: ["Read Replicas", "Hash Sharding", "Redis Cache-Aside", "Leader-Follower"],
      gradient: "from-indigo-600 via-violet-600 to-purple-700",
      iconBg: "bg-violet-600 text-white shadow-violet-500/30",
      borderColor: "border-violet-300",
      accentColor: "#8B5CF6",
    },
    {
      week: 3,
      badge: "Week 03",
      title: "Kafka Event Streams & Messaging",
      sub: "Async Architecture, Message Queues & Distributed Transactions",
      capstone: "Capstone 3: Flash-Sale Concurrency Engine",
      tags: ["RabbitMQ vs Kafka", "Consumer Groups", "Exactly-Once Semantics", "Saga Pattern"],
      gradient: "from-violet-600 via-amber-600 to-orange-600",
      iconBg: "bg-amber-600 text-white shadow-amber-500/30",
      borderColor: "border-amber-300",
      accentColor: "#F59E0B",
    },
    {
      week: 4,
      badge: "Week 04",
      title: "Enterprise Systems & SDE Interview",
      sub: "Uber Geospatial & Netflix Video CDN + Live Capstone Defense",
      capstone: "Capstone 4: Netflix / Uber Production Blueprint",
      tags: ["QuadTrees / H3", "Video Transcoding", "Circuit Breakers", "FAANG Interview Playbook"],
      gradient: "from-amber-600 via-emerald-600 to-teal-700",
      iconBg: "bg-emerald-600 text-white shadow-emerald-500/30",
      borderColor: "border-emerald-300",
      accentColor: "#10B981",
    },
  ];

  return (
    <div className="w-full bg-slate-950 text-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-800 shadow-2xl relative overflow-hidden font-sans">
      
      {/* Background Ambient Glows */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-96 h-96 bg-amber-500/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 text-center max-w-2xl mx-auto space-y-3 mb-10 sm:mb-14">
        <div className="inline-flex items-center gap-2 text-[11px] font-bold text-indigo-300 bg-indigo-950/80 border border-indigo-700/60 px-3.5 py-1 rounded-full uppercase tracking-widest shadow-sm">
          <IconSparkles className="w-3.5 h-3.5 text-indigo-400" />
          Interactive 4-Week Journey
        </div>
        <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
          System Design Roadmap Flow
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-medium">
          Follow the flowing architecture pipeline from zero knowledge to industry-ready SDE-2 system designer.
        </p>
      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* DESKTOP / TABLET FLOWING PIPELINE ILLUSTRATION (SVG Curved Path) */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div className="hidden lg:block relative z-10 mb-8">
        
        {/* Flowing SVG Line connecting 4 nodes */}
        <div className="relative w-full h-44 mb-4">
          <svg
            className="w-full h-full overflow-visible"
            viewBox="0 0 1000 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Gradient for flowing line */}
              <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="33%" stopColor="#8B5CF6" />
                <stop offset="66%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>

              {/* Glowing filter */}
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Background Track Guide Line */}
            <path
              d="M 125 80 C 250 20, 250 140, 375 80 C 500 20, 500 140, 625 80 C 750 20, 750 140, 875 80"
              stroke="#334155"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
              strokeDasharray="8 8"
            />

            {/* Glowing Flowing Pipeline Line */}
            <path
              d="M 125 80 C 250 20, 250 140, 375 80 C 500 20, 500 140, 625 80 C 750 20, 750 140, 875 80"
              stroke="url(#flowGradient)"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              filter="url(#glow)"
              className="animate-pulse"
            />

            {/* Flowing Animated Particles along path */}
            <circle cx="125" cy="80" r="4" fill="#60A5FA" className="animate-ping" />
            <circle cx="375" cy="80" r="4" fill="#A78BFA" className="animate-ping" style={{ animationDelay: "0.5s" }} />
            <circle cx="625" cy="80" r="4" fill="#FBBF24" className="animate-ping" style={{ animationDelay: "1s" }} />
            <circle cx="875" cy="80" r="4" fill="#34D399" className="animate-ping" style={{ animationDelay: "1.5s" }} />
          </svg>

          {/* 4 Interactive Floating Nodes Over the SVG Line */}
          <div className="absolute inset-0 flex justify-between items-center px-12 pointer-events-auto">
            {milestones.map((m) => {
              const isActive = activeWeek === m.week;
              return (
                <button
                  key={m.week}
                  onClick={() => setActiveWeek(m.week)}
                  className={`group relative flex flex-col items-center transition-all duration-300 focus:outline-none cursor-pointer ${
                    isActive ? "scale-115" : "hover:scale-105 opacity-80 hover:opacity-100"
                  }`}
                >
                  {/* Floating Pulsing Orb */}
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-lg transition-all duration-300 shadow-xl border-2 ${
                      isActive
                        ? `${m.iconBg} border-white shadow-2xl`
                        : "bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    {m.week === 1 && <IconServer className="w-7 h-7" />}
                    {m.week === 2 && <IconDatabase className="w-7 h-7" />}
                    {m.week === 3 && <IconCpu className="w-7 h-7" />}
                    {m.week === 4 && <IconRocket className="w-7 h-7" />}
                  </div>

                  {/* Node Badge */}
                  <div className="mt-3 text-center">
                    <span
                      className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border transition-colors ${
                        isActive
                          ? "bg-white text-slate-900 border-white font-bold"
                          : "bg-slate-900 text-slate-400 border-slate-800"
                      }`}
                    >
                      {m.badge}
                    </span>
                    <p className="text-xs font-bold text-white mt-1 max-w-[130px] line-clamp-1">
                      {m.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* 4 WEEK DETAIL CARDS (Responsive Grid with Active Highlight) */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
        {milestones.map((m) => {
          const isActive = activeWeek === m.week;
          return (
            <div
              key={m.week}
              onClick={() => setActiveWeek(m.week)}
              className={`rounded-2xl p-5 border transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-4 ${
                isActive
                  ? "bg-slate-900/95 border-indigo-400 shadow-xl shadow-indigo-500/10 -translate-y-1.5 ring-1 ring-indigo-400/50"
                  : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isActive ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {m.badge}
                  </span>
                  {isActive && (
                    <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-700/50 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Inspecting
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-extrabold text-white leading-snug">
                  {m.title}
                </h3>

                <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                  {m.sub}
                </p>

                {/* Topics Pills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {m.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[9.5px] bg-slate-800/80 text-slate-300 border border-slate-700/60 px-2 py-0.5 rounded font-medium"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Capstone Deliverable Callout */}
              <div className="pt-3 border-t border-slate-800/80">
                <div className="text-[10px] text-amber-300 font-bold flex items-start gap-1.5 leading-snug">
                  <IconSparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{m.capstone}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* FINAL GRADUATION MILESTONE BANNER */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div className="mt-8 relative z-10 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-emerald-950 border border-emerald-500/30 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 shadow-lg">
            <IconAward className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm sm:text-base font-extrabold text-white">
                Final Milestone: Placement-Ready SDE System Architect
              </h4>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-700/60 px-2 py-0.5 rounded-full uppercase">
                Week 4 Finish
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              Defend your 2 production capstones with mentors. Walk away with verified credentials & FAANG High-Level Design interview confidence.
            </p>
          </div>
        </div>

        <a
          href="/checkout?plan=bootcamp"
          className="shrink-0 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black px-6 py-3 rounded-xl text-xs transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 w-full sm:w-auto justify-center select-none"
        >
          <span>Start Week 1 (₹2,999)</span>
          <IconArrowRight className="w-4 h-4" />
        </a>
      </div>

    </div>
  );
}
