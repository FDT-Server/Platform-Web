"use client";

import React from "react";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import {
  IconSchool,
  IconUser,
  IconClock,
  IconArrowUpRight,
  IconCurrencyRupee,
  IconLock,
} from "@tabler/icons-react";
import { useUserPermissions } from "@/context/UserPermissionsContext";

interface CourseCard {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  price: number;
  instructor: string;
  duration: string;
}

interface CoursesListContentProps {
  user: { fullName: string; email: string; profileImage?: string | null };
  courses: CourseCard[];
}

export default function CoursesListContent({ user, courses }: CoursesListContentProps) {
  const { isReadOnly } = useUserPermissions();

  if (isReadOnly) {
    return (
      <DashboardLayout user={user}>
        <div className="w-full h-[60vh] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mb-4 border border-slate-200">
            <IconLock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">Content Locked</h2>
          <p className="text-sm text-slate-500 max-w-md mt-2">
            You are currently in Read-Only mode. Premium content such as courses are restricted to administrators.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user}>
      <div className="w-full flex flex-col gap-8">

        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-7 md:px-10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              <IconSchool className="w-3.5 h-3.5" />
              Trainee Academy
            </span>
            <h1 className="mt-3 text-2xl md:text-3xl font-extrabold text-slate-850 leading-tight">
              Curated Courses & Learning Tracks
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 max-w-xl">
              Complete engineering, system design, and coding courses. All premium course modules are unlocked via the Studentforge Membership.
            </p>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 shrink-0 max-w-sm space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-600 text-[18px]">verified</span>
              <span className="text-xs font-bold text-amber-900">Pricing & Course Access</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-snug">
              Unlimited access to all courses is included in:
            </p>
            <div className="flex items-center gap-2 pt-1 text-xs font-extrabold">
              <span className="bg-white border border-amber-300 text-slate-800 px-2.5 py-1 rounded-lg">
                Monthly: ₹99/mo
              </span>
              <span className="bg-amber-600 text-white px-2.5 py-1 rounded-lg">
                Yearly: ₹999/yr
              </span>
            </div>
          </div>
        </div>

        {/* Featured Flagship Bootcamp Card */}
        <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 border border-indigo-500/30 shadow-xl overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 border border-amber-500/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Flagship Specialization · 4 Weeks
              </span>
              <span className="text-[10px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Target: Engineering Students
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
              System Design & High-Scalability Engineering Bootcamp
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              4-week intensive curriculum covering distributed systems, Kafka, Redis caching, microservices & 2 production capstones. Includes <strong>1 Full Year of Studentforge Platform Premium Access (worth ₹999) Free</strong>.
            </p>
          </div>

          <div className="relative z-10 shrink-0 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 w-full lg:w-auto">
            <div className="text-left lg:text-right">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-white">₹2,999</span>
                <span className="text-xs text-slate-400 line-through">₹8,999</span>
              </div>
              <p className="text-[10px] text-emerald-400 font-bold">One-Time · Lifetime Course Access</p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Link
                href="/courses/system-design-bootcamp"
                className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition text-center"
              >
                View Syllabus
              </Link>
              <Link
                href="/checkout?plan=bootcamp"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-md text-center flex-1 sm:flex-none"
              >
                Enroll Now (₹2,999)
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.id}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white hover:border-amber-300 hover:shadow-lg transition-all duration-200 overflow-hidden cursor-pointer"
            >

              <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16/9" }}>
                {course.imageUrl ? (
                  <img
                    src={course.imageUrl}
                    alt={course.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                  />
                ) : (

                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-amber-100 via-amber-50 to-slate-100">
                    <div className="w-14 h-14 rounded-2xl bg-white/70 border border-amber-200/60 flex items-center justify-center shadow-sm">
                      <IconSchool className="w-8 h-8 text-amber-500" />
                    </div>
                    <p className="mt-2 text-[10px] font-bold text-amber-600/70 uppercase tracking-widest">
                      Course
                    </p>
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
              </div>

              <div className="flex flex-col flex-1 p-5">

                <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium mb-3 flex-wrap">
                  <span className="flex items-center gap-1">
                    <IconUser className="w-3 h-3 shrink-0" />
                    <span className="line-clamp-1 max-w-[120px]">{course.instructor}</span>
                  </span>
                  <span className="text-slate-200">|</span>
                  <span className="flex items-center gap-1">
                    <IconClock className="w-3 h-3 shrink-0" />
                    {course.duration}
                  </span>
                </div>

                <h4 className="font-extrabold text-[14px] text-slate-850 leading-snug group-hover:text-amber-700 transition-colors line-clamp-2">
                  {course.title}
                </h4>

                <p className="mt-2 text-[12px] text-slate-500 leading-relaxed line-clamp-2 flex-1">
                  {course.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">

                  <div>
                    {course.price === 0 ? (
                      <span className="inline-block text-xs font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                        Free Track
                      </span>
                    ) : (
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-medium">Included in Plan</span>
                        <span className="text-xs font-black text-slate-900">
                          ₹99 / month
                        </span>
                      </div>
                    )}
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1 bg-amber-600 group-hover:bg-amber-700 text-white text-[11px] font-bold px-3.5 py-2 rounded-xl transition-colors shadow-xs">
                    View Course
                    <IconArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {courses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-dashed border-slate-200 bg-white">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-4">
              <IconSchool className="w-7 h-7 text-amber-500" />
            </div>
            <p className="text-sm font-bold text-slate-700">No courses yet</p>
            <p className="text-xs text-slate-400 mt-1">Check back soon — new courses are being added!</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
