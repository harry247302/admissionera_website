
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchDiscoveryCourses, type DiscoveryCourse } from "@/lib/courseDiscovery";

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Management: { bg: "bg-[#F3E8FF]", text: "text-[#64158B]" },
  Engineering: { bg: "bg-[#FCE7F3]", text: "text-[#BE185D]" },
  Medical: { bg: "bg-[#FCE7F3]", text: "text-[#BE185D]" },
  Law: { bg: "bg-[#F3E8FF]", text: "text-[#64158B]" },
  Design: { bg: "bg-[#FCE7F3]", text: "text-[#BE185D]" },
  Science: { bg: "bg-[#F3E8FF]", text: "text-[#64158B]" },
  Arts: { bg: "bg-[#FCE7F3]", text: "text-[#BE185D]" },
  Commerce: { bg: "bg-[#F3E8FF]", text: "text-[#64158B]" },
  Others: { bg: "bg-[#F4F0F6]", text: "text-[#65536E]" },
};

function StarRow({ rating }: { rating: number }) {
  const filled = Math.round(rating / 2);

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[13px] tracking-[1px] text-[#E52279]">
        {"★".repeat(filled)}
        <span className="text-[#E8DCEB]">
          {"★".repeat(5 - filled)}
        </span>
      </span>

      <span className="text-[11px] font-bold text-[#64158B]">
        {rating.toFixed(1)}
      </span>
      <span className="text-[10px] text-[#9B8BA5]">/ 10</span>
    </div>
  );
}

function CourseCard({ course, index }: { course: DiscoveryCourse; index: number }) {
  const href = `/courses/${encodeURIComponent(course.slug || course.id)}`;
  const cat = CATEGORY_COLORS[course.category] ?? CATEGORY_COLORS.Others;
  const count = course.universityCount;
  const isPink = index % 2 !== 0;

  return (
    <li className="h-full">
      <Link
        href={href}
        className={`group relative flex h-full min-h-[190px] flex-col overflow-hidden rounded-[20px] border border-[#EDE3F3] bg-white p-5 shadow-[0_5px_18px_rgba(75,18,111,0.04)] transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_18px_38px_rgba(75,18,111,0.13)] ${
          isPink
            ? "hover:border-[#E52279]/40"
            : "hover:border-[#64158B]/40"
        }`}
      >
        {/* Animated corner background */}
        <div
          className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full blur-3xl transition-all duration-500 group-hover:scale-[2] ${
            isPink
              ? "bg-[#E52279]/10 group-hover:bg-[#E52279]/20"
              : "bg-[#64158B]/10 group-hover:bg-[#64158B]/20"
          }`}
        />

        {/* Category and rating */}
        <div className="relative flex items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors duration-300 ${cat.bg} ${cat.text}`}
          >
            {course.category}
          </span>

          {course.rating != null && course.rating > 0 && (
            <span className="rounded-full bg-[#FFF5FA] px-2.5 py-1 text-[11px] font-bold text-[#BE185D]">
              {course.rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Course title */}
        <h3
          className={`relative mt-4 line-clamp-2 text-[15px] font-bold leading-[1.5] tracking-[-0.02em] text-[#29103D] transition-colors duration-300 sm:text-[16px] ${
            isPink
              ? "group-hover:text-[#BE185D]"
              : "group-hover:text-[#64158B]"
          }`}
        >
          {course.title}
        </h3>

        {/* Rating */}
        {course.rating != null && course.rating > 0 && (
          <div className="relative mt-2">
            <StarRow rating={course.rating} />
          </div>
        )}

        {/* Footer */}
        <div className="relative mt-auto flex items-center justify-between gap-2 pt-5">
          <span className="truncate text-[12px] font-medium text-[#826E8E]">
            {course.level}
          </span>

          {typeof count === "number" && count > 0 && (
            <span className="shrink-0 text-[11px] font-semibold text-[#64158B]">
              {count} {count === 1 ? "University" : "Universities"}
            </span>
          )}
        </div>

        {/* Interactive explore footer */}
        <div className="relative mt-4 flex items-center justify-between border-t border-[#F0E8F5] pt-3">
          <span className="text-[11px] font-semibold text-[#9B8BA5] transition-colors group-hover:text-[#64158B]">
            Explore Program
          </span>

          <span
            className={`translate-x-0 text-[12px] font-bold opacity-70 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100 ${
              isPink ? "text-[#E52279]" : "text-[#64158B]"
            }`}
          >
            Explore →
          </span>
        </div>

        {/* Animated brand gradient line */}
        <div
          className={`absolute bottom-0 left-0 h-[3px] w-0 bg-gradient-to-r from-[#64158B] to-[#E52279] transition-all duration-500 group-hover:w-full ${
            isPink ? "group-hover:from-[#E52279] group-hover:to-[#64158B]" : ""
          }`}
        />
      </Link>
    </li>
  );
}

function SkeletonCard() {
  return (
    <li className="h-[190px] animate-pulse rounded-[20px] border border-[#EDE3F3] bg-gradient-to-br from-white to-[#F7EFFB]" />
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
      {/* Purple and pink background glow */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#64158B]/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-[#E52279]/10 blur-3xl" />

      <div className="era-shell relative z-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 h-1 w-16 rounded-full bg-gradient-to-r from-[#64158B] via-[#9D2EB2] to-[#E52279]" />

            <h2
              id="course-discovery-heading"
              className="text-[26px] font-extrabold tracking-[-0.04em] text-[#29103D] sm:text-[32px] lg:text-[36px]"
            >
              Discover{" "}
              <span className="bg-gradient-to-r from-[#4B126F] via-[#8A218B] to-[#E52279] bg-clip-text text-transparent">
                Top Courses
              </span>
            </h2>

            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[#826E8E] sm:text-[15px]">
              Highest-rated and most popular programs chosen by students.
            </p>
          </div>

          {/* Interactive CTA */}
          <Link
            href="/search"
            className="group relative inline-flex w-fit shrink-0 items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-[#4B126F] to-[#64158B] px-6 py-3 text-[13px] font-bold text-white shadow-[0_8px_20px_rgba(75,18,111,0.18)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(229,34,121,0.25)]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-[#64158B] to-[#E52279] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <span className="relative">View All Courses</span>

            <span className="relative text-[18px] transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        {/* Course grid */}
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }, (_, i) => (
                <SkeletonCard key={i} />
              ))
            : courses.map((course, index) => (
                <CourseCard key={course.id} course={course} index={index} />
              ))}
        </ul>
      </div>
    </section>
  );
}
