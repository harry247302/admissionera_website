"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CloseIcon, SearchIcon } from "@/components/icons";
import { DEFAULT_CATEGORY_ID, PG_CATEGORIES } from "@/components/home/pg-courses/categories";
import { courseFilterHref } from "@/lib/courseFilters";
import type { DiscoveryCourse } from "@/lib/courseDiscovery";

type ProgramsMegaMenuProps = {
  courses: DiscoveryCourse[];
  onClose: () => void;
};

function courseTitle(course: DiscoveryCourse) {
  if (course.code) return `${course.studyMode} ${course.code}`;
  return course.title;
}

function courseChip(course: DiscoveryCourse) {
  const haystack = `${course.title} ${course.badge} ${course.keywords.join(" ")}`;
  if (/global|abroad|international/i.test(haystack)) {
    return { label: "🌍 Global", className: "bg-[#FCE7F3] text-[#BE185D]" };
  }
  if ((course.universityCount || 0) >= 30 || course.popularity >= 90) {
    return { label: "🔥 Trending", className: "bg-[#F3E8FF] text-[#7E22CE]" };
  }
  return null;
}

function CourseGlyph({ category }: { category: DiscoveryCourse["category"] }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-6 w-6",
    "aria-hidden": true,
  };
  switch (category) {
    case "Engineering":
      return <svg {...props}><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M8 20h8M12 16v4" /></svg>;
    case "Science":
      return <svg {...props}><path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 19L14 9V3" /></svg>;
    case "Commerce":
      return <svg {...props}><path d="M5 20V12M10 20V8M15 20v-6M20 20V4" /></svg>;
    case "Arts":
      return <svg {...props}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></svg>;
    default:
      return (
        <svg {...props}>
          <path d="M3 10.5 12 5l9 5.5-9 5.5L3 10.5Z" />
          <path d="M6.5 12.5v4c0 .8 2.3 2.2 5.5 2.2s5.5-1.4 5.5-2.2v-4" />
        </svg>
      );
  }
}

export function ProgramsMegaMenu({ courses, onClose }: ProgramsMegaMenuProps) {
  const [activeId, setActiveId] = useState(DEFAULT_CATEGORY_ID);
  const [query, setQuery] = useState("");

  const category = PG_CATEGORIES.find((item) => item.id === activeId) ?? PG_CATEGORIES[0];

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matched = courses.filter(category.match);
    const unique = matched.filter((course, index, list) => {
      const key = `${course.title}|${course.level}|${course.studyMode}`;
      return list.findIndex((item) => `${item.title}|${item.level}|${item.studyMode}` === key) === index;
    });
    if (!needle) return unique;
    return unique.filter((course) =>
      [course.title, course.code, course.badge, ...course.specializations, ...course.keywords]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [courses, category, query]);

  return (
    <div
      className="absolute left-3 right-3 top-[calc(100%+10px)] z-[80] mx-auto max-w-[1400px] overflow-hidden rounded-[28px] border border-[#E9D5FF] bg-white shadow-[0_24px_80px_rgba(107,33,168,0.18)]"
      role="dialog"
      aria-label="Browse programs"
    >
      <div className="grid max-h-[min(78vh,720px)] grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]">

        {/* Sidebar */}
        <aside className="border-b border-[#E9D5FF] bg-gradient-to-b from-[#FDF4FF] to-[#F5F0FF] p-4 lg:border-b-0 lg:border-r lg:border-r-[#E9D5FF]">
          <p className="px-2 pb-3 text-[11px] font-bold uppercase tracking-widest text-[#9333EA]">
            Browse by Domain
          </p>
          <nav aria-label="Program domains" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {PG_CATEGORIES.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`min-w-[210px] rounded-2xl px-3.5 py-2.5 text-left transition-all duration-200 lg:min-w-0 ${
                    active
                      ? "bg-gradient-to-r from-[#7E22CE] to-[#E91E8C] text-white shadow-[0_8px_24px_rgba(233,30,140,0.35)]"
                      : "text-[#3B0764] hover:bg-white hover:shadow-[0_4px_12px_rgba(107,33,168,0.12)]"
                  }`}
                >
                  <span className="block text-[14px] font-bold leading-5">{item.title}</span>
                  <span
                    className={`mt-0.5 inline-flex text-[11px] leading-4 ${
                      active ? "text-white/80" : "text-[#9333EA]"
                    }`}
                  >
                    {item.subtitle}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Brand accent strip */}
          <div className="mt-5 hidden rounded-2xl bg-gradient-to-br from-[#7E22CE] to-[#E91E8C] p-4 lg:block">
            <p className="text-[13px] font-bold leading-snug text-white">Empowering Education</p>
            <p className="mt-1 text-[11px] text-white/75">Find the right program for your future.</p>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex min-h-0 flex-col p-4 sm:p-5">
          {/* Search + close */}
          <div className="mb-4 flex items-center gap-3">
            <label className="relative min-w-0 flex-1">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C084FC]" />
              <span className="sr-only">Search courses and specializations</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search courses and specializations ..."
                className="h-11 w-full rounded-full border border-[#E9D5FF] bg-[#FDF4FF] pl-10 pr-4 text-sm text-[#3B0764] outline-none ring-[#9333EA] placeholder:text-[#C084FC] focus:border-transparent focus:ring-2"
              />
            </label>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#9333EA] transition hover:bg-[#F3E8FF] hover:text-[#7E22CE]"
              aria-label="Close menu"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Course grid */}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            {visible.length ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {visible.map((course) => {
                  const href = courseFilterHref(course);
                  const specCount = course.specializations.length;
                  const uniCount = course.universityCount;
                  const chip = courseChip(course);
                  return (
                    <article
                      key={`${course.id}-${course.title}`}
                      className="group relative flex flex-col rounded-[22px] border border-[#E9D5FF] bg-white p-4 shadow-[0_4px_14px_rgba(107,33,168,0.06)] transition-all duration-200 hover:-translate-y-1 hover:border-[#C084FC] hover:shadow-[0_12px_32px_rgba(107,33,168,0.14)]"
                    >
                      {chip ? (
                        <span
                          className={`absolute right-3 top-3 inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${chip.className}`}
                        >
                          {chip.label}
                        </span>
                      ) : null}

                      {/* Icon */}
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3E8FF] to-[#FCE7F3] text-[#7E22CE] transition-all group-hover:from-[#7E22CE] group-hover:to-[#E91E8C] group-hover:text-white">
                        <CourseGlyph category={course.category} />
                      </span>

                      <h3 className="mt-3 line-clamp-2 text-[15px] font-bold leading-snug text-[#1E0535]">
                        {courseTitle(course)}
                      </h3>

                      {specCount > 0 ? (
                        <p className="mt-2 text-[12px] font-medium text-[#9333EA]">{specCount}+ Specializations</p>
                      ) : (
                        <p className="mt-2 text-[12px] font-medium text-[#9333EA]">{course.studyMode}</p>
                      )}

                      {typeof uniCount === "number" ? (
                        <Link
                          href={href}
                          onClick={onClose}
                          className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#E91E8C] transition hover:text-[#BE185D]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#E91E8C]" />
                          Compare {uniCount} {uniCount === 1 ? "University" : "Universities"}
                        </Link>
                      ) : (
                        <Link
                          href="/#compare"
                          onClick={onClose}
                          className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#E91E8C] transition hover:text-[#BE185D]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#E91E8C]" />
                          Compare Universities
                        </Link>
                      )}

                      <Link
                        href={href}
                        onClick={onClose}
                        className="mt-3 text-[13px] font-bold text-[#7E22CE] transition hover:text-[#E91E8C]"
                      >
                        View specializations →
                      </Link>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="px-2 py-16 text-center text-sm text-[#C084FC]">
                No courses in this category yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
