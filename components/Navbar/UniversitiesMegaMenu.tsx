"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CloseIcon, SearchIcon } from "@/components/icons";
import {
  fetchUniversityMenu,
  specializationCompareHref,
  type UniversityMenuCourse,
} from "@/lib/universityMenu";

type UniversitiesMegaMenuProps = {
  title: string;
  topRated?: boolean;
  onClose: () => void;
};

function SpecGlyph({ index }: { index: number }) {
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
  switch (index % 6) {
    case 1:
      return <svg {...props}><path d="M4 19V5h10l6 7-6 7H4Z" /><path d="M8 9h5M8 13h4" /></svg>;
    case 2:
      return <svg {...props}><circle cx="8" cy="8" r="2.4" /><circle cx="16" cy="9" r="2" /><path d="M4 19c.8-3 2.6-4.5 4.8-4.5S13 16 13.8 19M14.5 15c2-.4 3.8.8 4.7 3.5" /></svg>;
    case 3:
      return <svg {...props}><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M8 20h8M12 16v4" /></svg>;
    case 4:
      return <svg {...props}><path d="M5 20V10M10 20V7M15 20v-8M20 20V4" /></svg>;
    case 5:
      return <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3V21M3.5 12h2.2M18.3 12H21" /></svg>;
    default:
      return (
        <svg {...props}>
          <path d="M3 10.5 12 5l9 5.5-9 5.5L3 10.5Z" />
          <path d="M6.5 12.5v4c0 .8 2.3 2.2 5.5 2.2s5.5-1.4 5.5-2.2v-4" />
        </svg>
      );
  }
}

export function UniversitiesMegaMenu({ title, topRated = false, onClose }: UniversitiesMegaMenuProps) {
  const [courses, setCourses] = useState<UniversityMenuCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchUniversityMenu(topRated)
      .then((rows) => {
        if (cancelled) return;
        setCourses(rows);
        setActiveId(rows[0]?.uuid || "");
      })
      .catch(() => {
        if (!cancelled) setCourses([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [topRated]);

  const visibleCourses = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return courses;
    return courses.filter((course) =>
      `${course.name} ${course.domain} ${course.specializations.map((spec) => spec.name).join(" ")}`
        .toLowerCase()
        .includes(needle),
    );
  }, [courses, query]);

  const active = visibleCourses.find((course) => course.uuid === activeId) || visibleCourses[0];

  return (
    <div
      className="absolute left-3 right-3 top-[calc(100%+10px)] z-[80] mx-auto max-w-[1400px] overflow-hidden rounded-[28px] border border-[#E8EEF8] bg-white shadow-[0_24px_80px_rgba(15,23,42,0.16)]"
      role="dialog"
      aria-label={title}
    >
      <div className="grid max-h-[min(78vh,720px)] grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b border-[#EEF2F7] bg-white p-4 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-start justify-between gap-2">
            <h3 className="text-[18px] font-extrabold tracking-tight text-[#0F172A]">
              {title.startsWith("Discover") ? title : `Discover ${title}`}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] lg:hidden"
              aria-label="Close menu"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          <label className="relative mb-3 block">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <span className="sr-only">Search courses</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search..."
              className="h-11 w-full rounded-full border border-[#E2E8F0] bg-white pl-10 pr-4 text-sm text-[#0F172A] outline-none ring-[#2563EB] placeholder:text-[#94A3B8] focus:ring-2"
            />
          </label>
          <nav aria-label="Courses" className="max-h-[min(58vh,560px)] overflow-y-auto">
            {loading ? (
              <p className="px-2 py-6 text-sm text-[#64748B]">Loading courses…</p>
            ) : visibleCourses.length ? (
              visibleCourses.map((course) => {
                const selected = active?.uuid === course.uuid;
                return (
                  <button
                    key={course.uuid}
                    type="button"
                    onClick={() => setActiveId(course.uuid)}
                    className={`flex w-full items-center gap-2 border-b border-[#F1F5F9] px-3 py-3 text-left transition ${
                      selected ? "bg-[#EEF4FF]" : "hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className={`h-8 w-[3px] shrink-0 rounded-full ${selected ? "bg-[#2563EB]" : "bg-transparent"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-[#0F172A]">
                        {course.name}
                      </span>
                      <span className="mt-0.5 block text-[12px] font-medium text-[#2563EB]">
                        {course.domain}
                      </span>
                    </span>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#94A3B8]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                );
              })
            ) : (
              <p className="px-2 py-6 text-sm text-[#64748B]">No courses found.</p>
            )}
          </nav>
        </aside>

        <div className="flex min-h-0 flex-col p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#94A3B8]" aria-label="Breadcrumb">
              <span>{title.replace(/^Discover\s+/i, "") || "Top Universities"}</span>
              {active ? (
                <>
                  <span aria-hidden>›</span>
                  <span className="font-semibold text-[#2563EB]">{active.name}</span>
                  <span aria-hidden>›</span>
                  <span className="font-semibold text-[#2563EB]">Specializations</span>
                </>
              ) : null}
            </nav>
            <button
              type="button"
              onClick={onClose}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] lg:inline-flex"
              aria-label="Close menu"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pr-1">
            {active?.specializations.length ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {active.specializations.map((spec, index) => (
                  <article
                    key={spec.uuid}
                    className="rounded-[22px] border border-[#EEF2F7] bg-white p-5 shadow-[0_6px_18px_rgba(15,23,42,0.04)]"
                  >
                    <span className="inline-flex text-[#2563EB]">
                      <SpecGlyph index={index} />
                    </span>
                    <h4 className="mt-3 text-[16px] font-bold leading-snug text-[#0F172A]">
                      {spec.name}
                    </h4>
                    <Link
                      href={specializationCompareHref(active.name, spec)}
                      onClick={onClose}
                      className="mt-4 inline-flex items-center gap-2 text-[14px] font-semibold text-[#0F172A]"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                      Compare{" "}
                      <span className="text-[#2563EB]">{spec.university_count}</span>{" "}
                      {spec.university_count === 1 ? "University" : "Universities"}
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <p className="px-2 py-16 text-center text-sm text-[#64748B]">
                {loading ? "Loading specializations…" : "Select a course to see specializations."}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
