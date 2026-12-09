"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchDiscoveryCourses, type DiscoveryCourse } from "@/lib/courseDiscovery";

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Management: { bg: "bg-[#F3EEFF]", text: "text-[#6D28D9]" },
  Engineering: { bg: "bg-[#EAF2FF]", text: "text-[#2563EB]" },
  Medical:     { bg: "bg-[#E9FBF3]", text: "text-[#16A36A]" },
  Law:         { bg: "bg-[#FFF1E8]", text: "text-[#F97316]" },
  Design:      { bg: "bg-[#FDF2FF]", text: "text-[#9333EA]" },
  Science:     { bg: "bg-[#EAF2FF]", text: "text-[#2563EB]" },
  Arts:        { bg: "bg-[#FFF0F6]", text: "text-[#EC4899]" },
  Commerce:    { bg: "bg-[#F3EEFF]", text: "text-[#4F46E5]" },
  Others:      { bg: "bg-[#F4F4F5]", text: "text-[#52525B]" },
};

function StarRow({ rating }: { rating: number }) {
  const filled = Math.round(rating / 2);
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating}/10`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={`h-3 w-3 ${i < filled ? "text-[#F59E0B]" : "text-[#DDD8F0]"}`} fill="currentColor" aria-hidden>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
        </svg>
      ))}
      <span className="ml-1 text-[11px] font-semibold text-[#92869C]">{rating.toFixed(1)}</span>
    </span>
  );
}

function CourseCard({ course }: { course: DiscoveryCourse }) {
  const href = `/courses/${encodeURIComponent(course.slug || course.id)}`;
  const cat = CATEGORY_COLORS[course.category] ?? CATEGORY_COLORS.Others;
  const count = course.universityCount;

  return (
    <li>
      <Link
        href={href}
        className="group flex h-full flex-col rounded-2xl border border-[#F0ECF8] bg-white p-4 shadow-[0_6px_18px_rgba(40,30,90,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-[#E0D8F6] hover:shadow-[0_14px_28px_rgba(91,77,255,0.09)]"
      >
        <div className="flex items-start justify-between gap-2">
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-bold ${cat.bg} ${cat.text}`}>
            {course.category}
          </span>
          {course.rating != null && course.rating > 0 && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10.5px] font-bold text-[#B45309]">
              <svg viewBox="0 0 24 24" className="h-3 w-3 text-[#F59E0B]" fill="currentColor" aria-hidden>
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
              </svg>
              {course.rating.toFixed(1)}
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-2 text-[14px] font-bold leading-snug text-[#1B1448] group-hover:text-[#5B4DFF]">
          {course.title}
        </h3>

        {course.rating != null && course.rating > 0 && (
          <div className="mt-2">
            <StarRow rating={course.rating} />
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="truncate text-[11px] text-[#8B93A7]">{course.level}</span>
          {typeof count === "number" && count > 0 && (
            <span className="shrink-0 text-[11px] font-semibold text-[#6B6280]">
              {count} {count === 1 ? "Univ." : "Univs."}
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}

function SkeletonCard() {
  return <li className="h-[148px] animate-pulse rounded-2xl bg-[#EEEAF8]" />;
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
    <section className="bg-white py-8 lg:py-10" aria-labelledby="course-discovery-heading">
      <div className="era-shell">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="course-discovery-heading"
              className="text-[22px] font-extrabold tracking-[-0.02em] text-[#1F1B3A] sm:text-[26px]"
            >
              Discover Top Courses
            </h2>
            <p className="mt-1 text-[13px] text-[#6B6280] sm:text-sm">
              Highest-rated and most popular programs chosen by students.
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#F20D70] transition hover:gap-1.5"
          >
            View All
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)
            : courses.map((course) => <CourseCard key={course.id} course={course} />)}
        </ul>
      </div>
    </section>
  );
}
