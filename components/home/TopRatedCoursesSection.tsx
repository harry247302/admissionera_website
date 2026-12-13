"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchDiscoveryCourses, type DiscoveryCourse } from "@/lib/courseDiscovery";

function StarRating({ rating }: { rating: number }) {
  const filled = Math.round(rating / 2); // out of 10 → 5 stars
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rating ${rating} out of 10`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`h-3.5 w-3.5 ${i < filled ? "text-[#F59E0B]" : "text-[#DDD8F0]"}`}
          fill="currentColor"
          aria-hidden
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
        </svg>
      ))}
    </span>
  );
}

const CATEGORY_BG: Record<string, string> = {
  Management: "bg-[#F3EEFF] text-[#6D28D9]",
  Engineering: "bg-[#EAF2FF] text-[#2563EB]",
  Medical: "bg-[#E9FBF3] text-[#16A36A]",
  Law: "bg-[#FFF1E8] text-[#F97316]",
  Design: "bg-[#FDF2FF] text-[#9333EA]",
  Science: "bg-[#EAF2FF] text-[#2563EB]",
  Arts: "bg-[#FFF0F6] text-[#EC4899]",
  Commerce: "bg-[#F3EEFF] text-[#4F46E5]",
  Others: "bg-[#F4F4F5] text-[#52525B]",
};

export function TopRatedCoursesSection() {
  const [courses, setCourses] = useState<DiscoveryCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDiscoveryCourses()
      .then((all) => {
        const rated = all
          .filter((c) => c.rating != null && c.rating > 0)
          .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
          .slice(0, 8);
        setCourses(rated);
      })
      .finally(() => setLoading(false));
  }, []);

  if (!loading && courses.length === 0) return null;

  return (
    <section className="bg-[#FAFAFE] py-8 lg:py-10" aria-labelledby="top-rated-heading">
      <div className="era-shell">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2
              id="top-rated-heading"
              className="text-[22px] font-extrabold tracking-[-0.02em] text-[#1F1B3A] sm:text-[26px]"
            >
              Top Rated Courses
            </h2>
            <p className="mt-1 text-[13px] text-[#6B6280] sm:text-sm">
              Highest-rated programs chosen by students.
            </p>
          </div>
          <Link
            href="/search?sort=rating"
            className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#F20D70] transition hover:gap-1.5"
          >
            View All
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>

        {loading ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="h-[148px] animate-pulse rounded-2xl bg-[#EEEAF8]" />
            ))}
          </div>
        ) : (
          <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course) => {
              const href = `/courses/${encodeURIComponent(course.slug || course.id)}`;
              const catClass = CATEGORY_BG[course.category] ?? CATEGORY_BG.Others;
              const count = course.universityCount;

              return (
                <li key={course.id}>
                  <Link
                    href={href}
                    className="group flex h-full flex-col rounded-2xl border border-[#F0ECF8] bg-white p-4 shadow-[0_6px_18px_rgba(40,30,90,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-[#E0D8F6] hover:shadow-[0_14px_28px_rgba(91,77,255,0.09)]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-bold ${catClass}`}>
                        {course.category}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">
                        <svg viewBox="0 0 24 24" className="h-3 w-3 text-[#F59E0B]" fill="currentColor" aria-hidden>
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
                        </svg>
                        {course.rating?.toFixed(1)}/10
                      </span>
                    </div>

                    <h3 className="mt-3 line-clamp-2 text-[14.5px] font-bold leading-snug text-[#1B1448] group-hover:text-[#5B4DFF]">
                      {course.title}
                    </h3>

                    <div className="mt-2">
                      <StarRating rating={course.rating!} />
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="text-[11.5px] text-[#8B93A7]">
                        {course.level}
                      </span>
                      {typeof count === "number" && count > 0 && (
                        <span className="text-[11px] font-semibold text-[#6B6280]">
                          {count} {count === 1 ? "University" : "Universities"}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
