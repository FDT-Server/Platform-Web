import Image from "next/image";

const BROCHURE_URL = "/docs/hack-track-january-2027.pdf";

const details = [
  { icon: "calendar_month", label: "Starts", value: "Friday, 1 January 2027" },
  { icon: "schedule", label: "Live classes", value: "Mon to Fri, 6:00 to 7:30 pm, online" },
  { icon: "code", label: "Tech stack", value: "React, Node.js with Express, SQL" },
  { icon: "groups", label: "Batch size", value: "60 students" },
  { icon: "emoji_events", label: "Demo Day", value: "In person, Hyderabad" },
  { icon: "workspace_premium", label: "On completion", value: "Certificate of completion" },
];

export default function HackTrackSection() {
  return (
    <section id="hack-track" className="scroll-mt-16 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <a
          href={BROCHURE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the Hack Track brochure (PDF)"
          className="lg:col-span-4 block w-full max-w-xs sm:max-w-sm mx-auto rounded-2xl overflow-hidden border border-slate-200 shadow-xl hover:shadow-2xl transition-shadow"
        >
          <Image
            src="/images/hack-track-cover.jpg"
            alt="Hack Track January Cohort 2027 brochure cover"
            width={1000}
            height={1294}
            sizes="(min-width: 640px) 384px, 320px"
            className="w-full h-auto"
          />
        </a>

        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
              January Cohort 2027
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
              Hack Track: 6-Week Hackathon-Based Program
            </h2>
            <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-2xl">
              Learn development fundamentals with mentors, work in teams, build practical projects and
              present your work through a buildathon, an ideathon and a final Demo Day.
            </p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {details.map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-indigo-600">
                  {item.icon}
                </span>
                <div>
                  <dt className="text-xs text-slate-500 font-semibold">{item.label}</dt>
                  <dd className="text-sm text-slate-900 font-bold">{item.value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="border-t border-slate-200 pt-5">
            <p className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900">₹1,999</span>
              <span className="text-xs text-slate-500 font-bold">per student</span>
            </p>
            <p className="text-xs text-slate-600 font-medium mt-1">
              ₹999 at registration and ₹1,000 at the start of the 2nd week. Student Platform Premium is
              free for the first 20 registrations.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="mailto:info@studentforge.in?subject=Hack%20Track%20January%202027%20registration"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-6 py-3.5 rounded-xl transition text-center"
            >
              Email to Register
            </a>
            <a
              href={BROCHURE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-slate-100 text-slate-800 text-sm font-bold px-6 py-3.5 rounded-xl transition text-center border border-slate-200"
            >
              View Brochure (PDF)
            </a>
            <a
              href="tel:+916304218064"
              className="text-slate-700 hover:text-indigo-600 text-sm font-bold px-2 py-3.5 transition text-center whitespace-nowrap"
            >
              Call +91 63042 18064
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
