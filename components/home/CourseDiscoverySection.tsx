"use client";

import { useEffect, useState, type ReactNode, type SVGProps } from "react";
import Link from "next/link";
import { fetchDiscoveryCourses, formatFee, type DiscoveryCourse } from "@/lib/courseDiscovery";

const CATEGORY_STYLE: Record<string, { chip: string; icon: string }> = {
  Management: { chip: "bg-[#F3E8FF] text-[#64158B]", icon: "briefcase" },
  Engineering: { chip: "bg-[#EDE9FE] text-[#5B21B6]", icon: "laptop" },
  Medical: { chip: "bg-[#FFE4F0] text-[#BE185D]", icon: "heart" },
  Law: { chip: "bg-[#E8F0FF] text-[#1D4ED8]", icon: "doc" },
  Design: { chip: "bg-[#FFF1E7] text-[#C2410C]", icon: "layers" },
  Science: { chip: "bg-[#E8FBF4] text-[#047857]", icon: "flask" },
  Arts: { chip: "bg-[#FFF3E0] text-[#B45309]", icon: "book" },
  Commerce: { chip: "bg-[#EEF2FF] text-[#4338CA]", icon: "chart" },
  Others: { chip: "bg-[#F4F0F6] text-[#65536E]", icon: "cap" },
};

function Icon({ name, className }: { name: string; className?: string }) {
  const props: SVGProps<SVGSVGElement> = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };
  const paths: Record<string, ReactNode> = {
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" /></>,
    laptop: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M2 20h20M8 20v-4" /></>,
    heart: <path d="M12 20s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 7a3.8 3.8 0 0 1 7 2.5C19 15.6 12 20 12 20Z" />,
    doc: <><path d="M7 3h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5M3 18l9 5 9-5" /></>,
    flask: <path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 19L14 9V3" />,
    book: <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />,
    chart: <path d="M4 20V10M12 20V4M20 20v-7" />,
    cap: <><path d="m12 3 10 5-10 5L2 8l10-5Z" /><path d="M6 10.5V15c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" /></>,
    clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></>,
    pin: <><path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.2" /></>,
    building: <path d="M3 21h18M6 21V8l6-4 6 4v13M10 11h1M13 11h1M10 14h1M13 14h1" />,
  };
  return <svg {...props}>{paths[name] ?? paths.cap}</svg>;
}

function friendlyLevel(level: string) {
  const labels: Record<string, string> = {
    UNDERGRADUATE: "After 12th",
    POSTGRADUATE: "After graduation",
    "Post Graduation": "After graduation",
    Graduation: "After 12th",
    DIPLOMA: "Diploma",
    CERTIFICATE: "Certificate",
    DOCTORATE: "Doctorate",
  };
  return labels[level] || level.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function CourseCard({ course }: { course: DiscoveryCourse }) {
  const href = `/courses/${encodeURIComponent(course.slug || course.id)}`;
  const style = CATEGORY_STYLE[course.category] ?? CATEGORY_STYLE.Others;
  const count = course.universityCount;
  const modeIcon =
    course.studyMode === "Online" ? "laptop" : course.studyMode === "Hybrid" ? "layers" : "building";
  const facts = [
    course.studyMode ? { icon: modeIcon, label: course.studyMode } : null,
    course.duration ? { icon: "clock", label: course.duration } : null,
    course.fee > 0 ? { icon: "chart", label: formatFee(course.fee) } : null,
    course.location && course.location !== "Online" ? { icon: "pin", label: course.location } : null,
  ].filter(Boolean) as Array<{ icon: string; label: string }>;

  return (
    <li className="h-full">
      <Link
        href={href}
        className="group relative flex h-full min-h-[236px] flex-col overflow-hidden rounded-[22px] border border-[#EDE3F3] bg-white p-5 shadow-[0_8px_22px_rgba(75,18,111,0.05)] transition duration-300 hover:-translate-y-1.5 hover:border-[#D4B8EA] hover:shadow-[0_18px_36px_rgba(68,15,118,0.12)]"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,#EC168C22,transparent_70%)] transition duration-500 group-hover:scale-125" />

        <div className="relative flex items-start justify-between gap-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${style.chip}`}>
            <Icon name={style.icon} className="h-3.5 w-3.5" />
            {course.category}
          </span>
          {course.rating != null && course.rating > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF5FA] px-2 py-1 text-[11px] font-bold text-[#BE185D]">
              ★ {course.rating.toFixed(1)}
            </span>
          ) : course.badge ? (
            <span className="max-w-[46%] truncate rounded-full bg-[#F7F2FF] px-2 py-1 text-[10.5px] font-semibold text-[#64158B]">
              {course.badge}
            </span>
          ) : null}
        </div>

        <h3 className="relative mt-3.5 line-clamp-2 text-[16px] font-bold leading-snug tracking-[-0.02em] text-[#1B1238] group-hover:text-[#440F76]">
          {course.title}
        </h3>
        <p className="relative mt-1.5 text-[12.5px] font-medium text-[#826E8E]">{friendlyLevel(course.level)}</p>

        {facts.length > 0 ? (
          <ul className="relative mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
            {facts.slice(0, 3).map((fact, index) => (
              <li key={`${fact.icon}-${fact.label}-${index}`} className="inline-flex items-center gap-1 text-[11.5px] text-[#65536E]">
                <Icon name={fact.icon} className="h-3.5 w-3.5 text-[#9B8BA5]" />
                {fact.label}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="relative mt-auto flex items-center justify-between gap-3 pt-4">
          {typeof count === "number" && count > 0 ? (
            <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-semibold text-[#440F76]">
              <Icon name="building" className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {count} {count === 1 ? "university" : "universities"}
              </span>
            </span>
          ) : (
            <span className="text-[12px] text-[#9B8BA5]">Compare options</span>
          )}
          <span className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-bold text-[#EC168C] transition group-hover:translate-x-0.5">
            View course
            <span aria-hidden>→</span>
          </span>
        </div>
      </Link>
    </li>
  );
}

function SkeletonCard() {
  return (
    <li className="h-[236px] animate-pulse rounded-[22px] border border-[#EDE3F3] bg-gradient-to-br from-white to-[#F7EFFB]" />
  );
}

export function CourseDiscoverySection() {
  const [courses, setCourses] = useState<DiscoveryCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDiscoveryCourses()
      .then((all) => {
        const rated = all
          .filter((c) => c.rating != null && c.rating > 0)
          .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        const ratedIds = new Set(rated.map((c) => c.id));
        const rest = all
          .filter((c) => !ratedIds.has(c.id))
          .sort((a, b) => b.popularity - a.popularity);
        setCourses([...rated, ...rest].slice(0, 8));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-[#FBF8FD] via-white to-[#FFF9FC] py-10 sm:py-12 lg:py-16"
      aria-labelledby="course-discovery-heading"
    >
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#64158B]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-[#E52279]/10 blur-3xl" />

      <div className="era-shell relative z-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#EC168C]">For students like you</p>
            <h2
              id="course-discovery-heading"
              className="mt-2 text-[26px] font-extrabold tracking-[-0.04em] text-[#29103D] sm:text-[32px] lg:text-[36px]"
            >
              Courses students{" "}
              <span className="bg-gradient-to-r from-[#4B126F] via-[#8A218B] to-[#E52279] bg-clip-text text-transparent">
                actually explore
              </span>
            </h2>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[#826E8E] sm:text-[15px]">
              See how each program is taught, how long it takes, and how many universities offer it — then open the one that fits.
            </p>
          </div>
          <Link
            href="/search"
            className="group relative inline-flex w-fit shrink-0 items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#440F76] to-[#EC168C] px-6 py-3 text-[13px] font-bold text-white shadow-[0_8px_20px_rgba(75,18,111,0.18)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(229,34,121,0.25)]"
          >
            Browse all courses
            <span className="transition group-hover:translate-x-0.5" aria-hidden>
              →
            </span>
          </Link>
        </div>

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {loading
            ? Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)
            : courses.map((course) => <CourseCard key={course.id} course={course} />)}
        </ul>
      </div>
    </section>
  );
}
