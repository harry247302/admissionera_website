"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type {
  CourseDetail,
  CourseContentTable,
  CourseContentParagraph,
  CourseSpecialization,
} from "@/lib/courseDiscovery";
import { resolveMediaUrl } from "@/lib/universities";

// ─── Color tokens ─────────────────────────────────────────────────────────────
const C = {
  primary: "#94143C",
  dark: "#4A1028",
  light: "#FFF5F7",
  border: "#EAE5E8",
  text: "#171421",
  muted: "#6B6578",
};

// ─── Icon paths (heroicons outline) ───────────────────────────────────────────
const ICON = {
  degree: "M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.627 48.627 0 0 1 12 20.904a48.627 48.627 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.57 50.57 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5",
  level: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
  monitor: "M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0H3",
  clock: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  globe: "M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5a17.92 17.92 0 0 1-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-.778.1-1.533.284-2.253",
  coin: "M15 8.25H9m6 3H9m3 6-3-3h1.5a3 3 0 1 0 0-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  building: "M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z",
  users: "M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z",
  tag: "M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3ZM6 6h.008v.008H6V6Z",
  list: "M4 6h16M4 12h16M4 18h7",
  shield: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0 1 12 2.944a11.955 11.955 0 0 1-8.618 3.04A12.02 12.02 0 0 0 3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016Z",
  book: "M12 6.253v13m0-13c-2.493-1.046-5-1.5-7-1.5v13c2 0 4.5.454 7 1.5m0-13c2.493-1.046 5-1.5 7-1.5v13c-2 0-4.5.454-7 1.5",
  briefcase: "M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0M12 12.75h.008v.008H12v-.008Z",
  help: "M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z",
  sparkles: "M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z",
  table: "M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0 1 12 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m0 0h7.5",
} as const;

const CAREER_ICONS = [
  "M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0H3",
  "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z",
  "M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 2.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125m16.5 2.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125",
  "M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0 0 21 18V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v12a2.25 2.25 0 0 0 2.25 2.25Z",
  "M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z",
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function stripTags(v?: string | null) {
  return String(v || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeText(v?: string | null) {
  return stripTags(v).toLowerCase();
}

function slugify(v: string) {
  return stripTags(v)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function splitCareerRoles(raw = "") {
  const text = String(raw)
    .replace(/\\n/g, "\n")
    .replace(/<\/(li|p|div|ul|ol|br)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ");
  return text
    .split(/\n+/)
    .map((l) => l.replace(/^\d+\.\s*/, "").replace(/^[-•*]\s*/, "").trim())
    .filter((l) => l.length > 2)
    .flatMap((l) => l.split(/,\s*/))
    .map((s) => s.trim())
    .filter((s) => s && !/more\.?$/i.test(s) && s.length < 70)
    .slice(0, 16);
}

function firstSentence(text = "") {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const m = clean.match(/^(.{40,}?[.!?])\s/);
  return m?.[1] || (clean.length > 220 ? `${clean.slice(0, 217).trimEnd()}…` : clean);
}

function findTableValue(tables: CourseContentTable[], labels: string[]) {
  for (const t of tables) {
    for (const row of t.rows || []) {
      const label = (row.label || "").toLowerCase();
      if (labels.some((l) => label.includes(l.toLowerCase()))) {
        const v = Object.values(row.content || {}).find((x) => x && String(x).trim());
        if (v) return stripTags(String(v));
      }
    }
  }
  return "";
}

function shortLabel(course: Pick<CourseDetail, "name" | "code">) {
  return course.code || course.name;
}

function looksLikeHtml(value: string) {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

function sanitizeHtml(value: string) {
  return String(value || "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "");
}

function parseRichLines(content = "") {
  const norm = String(content).replace(/\r\n/g, "\n").replace(/\\n/g, "\n").trim();
  if (!norm) return [];
  return norm
    .split(/\n+/)
    .map((l) => l.replace(/^[-•*]\s*/, "").replace(/^\d+\.\s*/, "").trim())
    .filter((l) => l.length > 2);
}

function RichHtml({ content, className = "" }: { content?: string | null; className?: string }) {
  const raw = String(content || "").replace(/\\n/g, "\n").trim();
  if (!raw) return null;

  if (looksLikeHtml(raw)) {
    return (
      <div
        className={`blog-content min-w-0 max-w-full overflow-x-auto [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full ${className}`}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(raw) }}
      />
    );
  }

  return (
    <div className={`blog-content space-y-3 ${className}`}>
      {parseRichLines(raw).map((line, index) => (
        <p key={index}>{line}</p>
      ))}
    </div>
  );
}

// ─── Tiny SVG Icons ───────────────────────────────────────────────────────────
const SvgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8 as number,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as true,
};

function Ico({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return (
    <svg {...SvgProps} className={className}>
      <path d={d} />
    </svg>
  );
}

function CheckCircleIco({ className = "h-5 w-5" }) {
  return (
    <svg {...SvgProps} className={className}>
      <circle cx="12" cy="12" r="8" />
      <path d="m8.5 12 2.3 2.3L15.5 9.5" />
    </svg>
  );
}

function ChevronDown({ className = "h-4 w-4" }) {
  return <Ico d="m6 9 6 6 6-6" className={className} />;
}

// ─── Dynamic page model ───────────────────────────────────────────────────────
type Fact = { key: string; label: string; value: string; icon: string };

/** Single source for hero row, feature cards and the highlights sidebar. */
function buildFacts(course: CourseDetail): Fact[] {
  const duration = course.duration || findTableValue(course.tables, ["duration"]);
  const fee = findTableValue(course.tables, ["fee", "tuition"]);
  const facts: Fact[] = [
    { key: "degree", label: "Degree", value: course.degree, icon: ICON.degree },
    { key: "level", label: "Level", value: course.level, icon: ICON.level },
    { key: "department", label: "Department", value: course.department, icon: ICON.building },
    { key: "faculty", label: "Faculty", value: course.faculty, icon: ICON.users },
    { key: "code", label: "Course Code", value: course.code, icon: ICON.tag },
    { key: "studyMode", label: "Study Mode", value: course.studyMode, icon: ICON.monitor },
    { key: "attendanceMode", label: "Attendance Mode", value: course.attendanceMode, icon: ICON.users },
    { key: "language", label: "Language", value: course.language, icon: ICON.globe },
    { key: "duration", label: "Duration", value: duration, icon: ICON.clock },
    { key: "fee", label: "Fee", value: fee, icon: ICON.coin },
    { key: "currency", label: "Currency", value: course.currency, icon: ICON.coin },
  ];
  return facts.filter((f) => f.value && f.value.trim());
}

type SectionKind = "content" | "table" | "specializations" | "faqs";
type PageSection = {
  id: string;
  label: string;
  icon: string;
  kind: SectionKind;
  paragraph?: CourseContentParagraph;
  table?: CourseContentTable;
  text?: string;
};

function iconForTitle(title: string) {
  const t = title.toLowerCase();
  if (/eligib|requirement/.test(t)) return ICON.shield;
  if (/career|job|placement|scope/.test(t)) return ICON.briefcase;
  if (/curricul|syllabus|semester|subject|structure|learning/.test(t)) return ICON.book;
  if (/benefit|feature|highlight/.test(t)) return ICON.sparkles;
  if (/faq|question/.test(t)) return ICON.help;
  return ICON.list;
}

function buildSections(course: CourseDetail): PageSection[] {
  const sections: PageSection[] = [];
  const usedIds = new Set<string>();
  const seenText = new Set<string>();
  const uniqueId = (base: string) => {
    let id = base || "section";
    let n = 2;
    while (usedIds.has(id)) id = `${base}-${n++}`;
    usedIds.add(id);
    return id;
  };

  const paragraphs = course.paragraphs.filter((p) => stripTags(p.content));
  const titles = paragraphs.map((p) => stripTags(p.title).toLowerCase());
  const hasTitle = (re: RegExp) => titles.some((t) => re.test(t));

  // Fallback top-level text sections — only when no paragraph already covers the topic.
  const fallbackText: Array<{ label: string; text: string; skip: boolean }> = [
    {
      label: "Overview",
      text: course.overview || course.description,
      skip: hasTitle(/about|overview|introduction/),
    },
  ];
  const addText = (label: string, text: string) => {
    const key = normalizeText(text);
    if (!key || seenText.has(key)) return;
    seenText.add(key);
    sections.push({
      id: uniqueId(slugify(label)),
      label,
      icon: iconForTitle(label),
      kind: "content",
      text,
    });
  };

  // Paragraph content is registered first so fallbacks never duplicate it.
  paragraphs.forEach((p) => seenText.add(normalizeText(p.content)));
  fallbackText.forEach((f) => !f.skip && addText(f.label, f.text));

  const seenParas = new Set<string>();
  paragraphs.forEach((p) => {
    const key = normalizeText(p.content);
    if (seenParas.has(key)) return;
    seenParas.add(key);
    const label = stripTags(p.title) || "Details";
    sections.push({
      id: uniqueId(slugify(label) || `section-${p.id}`),
      label,
      icon: iconForTitle(label),
      kind: "content",
      paragraph: p,
    });
  });

  if (!hasTitle(/eligib/)) addText("Eligibility", course.eligibility);
  if (!course.tables.length && !hasTitle(/curricul|syllabus/)) addText("Curriculum", course.curriculum);

  course.tables
    .filter((t) => t.rows.length)
    .forEach((t) => {
      const label = stripTags(t.title) || "Details";
      sections.push({
        id: uniqueId(`table-${slugify(label) || t.id}`),
        label,
        icon: iconForTitle(label) === ICON.list ? ICON.table : iconForTitle(label),
        kind: "table",
        table: t,
      });
    });

  if (course.specializations.length) {
    sections.push({
      id: uniqueId("specializations"),
      label: "Specializations",
      icon: ICON.sparkles,
      kind: "specializations",
    });
  }
  if (course.faqs.some((f) => f.is_active !== false)) {
    sections.push({ id: uniqueId("faqs"), label: "FAQ", icon: ICON.help, kind: "faqs" });
  }
  return sections;
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex min-w-0 items-start gap-2 text-[1.15rem] font-extrabold leading-snug tracking-tight text-[#171421] sm:items-center sm:gap-3 sm:text-[1.3rem] lg:text-2xl">
      <span
        className="mt-1 inline-block h-5 w-1 shrink-0 rounded-full sm:mt-0 sm:h-6"
        style={{ background: C.primary }}
        aria-hidden
      />
      <span className="min-w-0 break-words">{children}</span>
    </h2>
  );
}

function SectionCard({ id, title, children }: { id: string; title: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-36 sm:scroll-mt-40">
      <div className="rounded-2xl border bg-white p-4 sm:p-6" style={{ borderColor: C.border }}>
        <SectionHeading>{title}</SectionHeading>
        <div className="mt-4">{children}</div>
      </div>
    </section>
  );
}

function ContentSection({ section }: { section: PageSection }) {
  const content = section.paragraph?.content ?? section.text ?? "";
  return (
    <SectionCard id={section.id} title={section.label}>
      <RichHtml content={content} />
    </SectionCard>
  );
}

function FeatureCards({ facts }: { facts: Fact[] }) {
  if (!facts.length) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      {facts.map((f) => (
        <div
          key={f.key}
          className="flex min-w-0 flex-col items-center rounded-2xl p-4 text-center"
          style={{ background: C.light, border: `1px solid ${C.border}` }}
        >
          <span
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ background: `${C.primary}18`, color: C.primary }}
          >
            <Ico d={f.icon} className="h-5 w-5" />
          </span>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>
            {f.label}
          </p>
          <p className="mt-1 break-words text-sm font-extrabold" style={{ color: C.text }}>
            {f.value}
          </p>
        </div>
      ))}
    </div>
  );
}

function DynamicTable({ table }: { table: CourseContentTable }) {
  const rows = useMemo(() => [...table.rows].sort((a, b) => a.sort_order - b.sort_order), [table.rows]);
  const cols = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => Object.keys(r.content || {}).forEach((k) => set.add(k)));
    return [...set];
  }, [rows]);
  const hasLabels = rows.some((r) => r.label?.trim());
  if (!rows.length) return null;

  const th = "whitespace-nowrap px-3 py-3 text-left font-bold text-white sm:px-4";
  return (
    <div className="overflow-hidden rounded-2xl border" style={{ borderColor: C.border }}>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr style={{ background: C.primary }}>
              {!hasLabels && <th className={th}>S. No.</th>}
              {hasLabels && <th className={th}>&nbsp;</th>}
              {cols.map((col) => (
                <th key={col} className={th}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={row.id} style={{ background: idx % 2 === 0 ? "white" : C.light }}>
                {hasLabels ? (
                  <td className="px-3 py-3 align-top font-semibold sm:px-4" style={{ color: C.text }}>
                    {stripTags(row.label) || "—"}
                  </td>
                ) : (
                  <td className="whitespace-nowrap px-3 py-3 font-medium sm:px-4" style={{ color: C.muted }}>
                    {idx + 1}
                  </td>
                )}
                {cols.map((col) => {
                  const val = String(row.content?.[col] ?? "").trim();
                  return (
                    <td key={col} className="max-w-[280px] px-3 py-3 align-top sm:max-w-none sm:px-4" style={{ color: C.text }}>
                      {val ? <RichHtml content={val} /> : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TableSection({ section }: { section: PageSection }) {
  if (!section.table) return null;
  return (
    // <SectionCard id={/section.id} title={section.label}>
      <DynamicTable table={section.table} />
    // </SectionCard>
  );
}

function SpecializationsSection({
  section,
  course,
}: {
  section: PageSection;
  course: CourseDetail;
}) {
  const base = course.slug || course.id;
  return (
    <SectionCard id={section.id} title={section.label}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {course.specializations.map((spec: CourseSpecialization) => {
          const target = spec.slug || spec.uuid || spec.id;
          const body = (
            <>
              <div className="flex items-start gap-3">
                <span
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: `${C.primary}18`, color: C.primary }}
                >
                  <Ico d={ICON.sparkles} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="break-words text-[14px] font-extrabold leading-snug" style={{ color: C.text }}>
                    {spec.name}
                  </p>
                  {(spec.shortName || spec.code) && (
                    <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>
                      {[spec.shortName, spec.code].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              </div>
              {stripTags(spec.description) && (
                <p className="mt-3 line-clamp-3 text-[13px] leading-6" style={{ color: C.muted }}>
                  {stripTags(spec.description)}
                </p>
              )}
              {target && base && (
                <span className="mt-3 inline-block text-[13px] font-bold" style={{ color: C.primary }}>
                  View details →
                </span>
              )}
            </>
          );
          const cls = "block min-w-0 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md";
          return target && base ? (
            <Link
              key={spec.id || spec.uuid}
              href={`/courses/${encodeURIComponent(base)}/${encodeURIComponent(target)}`}
              className={cls}
              style={{ borderColor: C.border, background: C.light }}
            >
              {body}
            </Link>
          ) : (
            <div key={spec.id || spec.name} className={cls} style={{ borderColor: C.border, background: C.light }}>
              {body}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function CourseHero({ course, facts }: { course: CourseDetail; facts: Fact[] }) {
  const banner = resolveMediaUrl(course.banner) || "/hero/slide-2.png";
  const about = course.description || course.overview || "";
  const lead = firstSentence(stripTags(about));
  const displayTitle = course.code
    ? course.name.replace(new RegExp(`\\s*\\(${course.code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\)`), "").trim()
    : course.name;
  const codeHighlight = course.code ? `(${course.code})` : "";
  const badge = [course.studyMode, course.attendanceMode].filter(Boolean).join(" · ") || course.level || course.degree;
  const heroKeys = ["degree", "level", "studyMode", "attendanceMode", "duration", "language"];
  const heroFacts = heroKeys
    .map((k) => facts.find((f) => f.key === k))
    .filter((f): f is Fact => Boolean(f));
  const bannerTag = course.department || course.faculty;

  return (
    <section
      className="relative overflow-hidden text-white"
      style={{ background: `linear-gradient(135deg, ${C.dark} 0%, ${C.primary} 60%, #c0244f 100%)` }}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-10" style={{ background: "white" }} aria-hidden />
      <div className="pointer-events-none absolute -bottom-16 right-[30%] h-48 w-48 rounded-full opacity-10" style={{ background: "white" }} aria-hidden />

      <div className="era-shell relative py-6 sm:py-8 lg:py-10">
        <nav className="mb-4 flex min-w-0 flex-wrap items-center gap-1.5 text-[12px] text-white/70 sm:mb-5 sm:text-[13px]" aria-label="Breadcrumb">
          <Link href="/" className="shrink-0 transition hover:text-white">Home</Link>
          <span aria-hidden>›</span>
          <Link href="/programs" className="shrink-0 transition hover:text-white">Courses</Link>
          <span aria-hidden>›</span>
          <span className="min-w-0 truncate font-semibold text-white">{shortLabel(course)}</span>
        </nav>

        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(260px,420px)] lg:gap-10">
          <div className="min-w-0">
            {badge && (
              <span
                className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest"
                style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)" }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden />
                {badge}
              </span>
            )}

            <h1 className="break-words text-[1.6rem] font-extrabold leading-[1.15] tracking-[-0.03em] text-white sm:text-[2.2rem] lg:text-[2.75rem]">
              {displayTitle}{" "}
              {codeHighlight && <span style={{ color: "#fbbf24" }}>{codeHighlight}</span>}
            </h1>

            {lead && (
              <p className="mt-3 max-w-xl text-[14px] leading-6 text-white/80 sm:mt-4 sm:text-[15px] sm:leading-7">{lead}</p>
            )}

            {heroFacts.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[13px] font-medium text-white/90">
                {heroFacts.map((f) => (
                  <span key={f.key} className="inline-flex items-center gap-2" title={f.label}>
                    <Ico d={f.icon} className="h-4 w-4 text-white/70" />
                    {f.value}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
              <Link
                href="/tools/course-finder"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold transition hover:-translate-y-0.5 sm:w-auto"
                style={{ color: C.primary }}
              >
                Apply Now →
              </Link>
              <Link
                href="/tools/course-finder"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
              >
                <Ico d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" className="h-4 w-4" />
                Download Brochure
              </Link>
            </div>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl sm:rounded-[1.5rem] lg:aspect-auto lg:h-[360px]">
            <Image
              src={banner}
              alt={course.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 420px"
              className="object-cover object-top"
              unoptimized={banner.startsWith("http")}
            />
            {bannerTag && (
              <div
                className="absolute left-4 top-4 inline-flex max-w-[85%] items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold text-white shadow-lg backdrop-blur-sm"
                style={{ background: "rgba(74,16,40,0.85)" }}
              >
                <Ico d={ICON.building} className="h-4 w-4 shrink-0" />
                <span className="truncate">{bannerTag}</span>
              </div>
            )}
            <div
              className="absolute inset-x-0 bottom-0 h-24"
              style={{ background: `linear-gradient(to top, ${C.dark}, transparent)` }}
              aria-hidden
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Course Navigation Tabs ───────────────────────────────────────────────────
function CourseNavigation({ items, activeSection }: { items: PageSection[]; activeSection: string }) {
  if (items.length < 1) return null;
  return (
    <nav
      className="sticky top-[64px] z-30 w-full border-b bg-white/95 shadow-sm backdrop-blur-md sm:top-[72px] lg:top-[78px]"
      style={{ borderColor: C.border }}
      aria-label="Course sections"
    >
      <div className="era-shell">
        <div className="-mx-1 flex overflow-x-auto [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
          {items.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                className="relative flex shrink-0 snap-start items-center gap-1.5 whitespace-nowrap px-3 py-3 text-[13px] font-semibold transition sm:gap-2 sm:px-5 sm:py-4 sm:text-sm"
                style={{
                  color: active ? C.primary : C.muted,
                  background: active ? C.light : "transparent",
                  borderBottom: active ? `2px solid ${C.primary}` : "2px solid transparent",
                }}
              >
                <Ico d={tab.icon} className="h-4 w-4" />
                {tab.label}
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

// ─── Enquiry form ─────────────────────────────────────────────────────────────
function AdmissionForm({ courseName, courseId }: { courseName: string; courseId: string }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", university: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setTimeout(() => setStatus("success"), 1200);
  }

  return (
    <div
      className="rounded-2xl p-4 shadow-[0_8px_30px_rgba(148,20,60,0.12)] sm:p-6"
      style={{ background: `linear-gradient(160deg, ${C.dark} 0%, ${C.primary} 100%)` }}
      data-course-id={courseId || undefined}
    >
      <h3 className="text-base font-extrabold text-white">Apply for {courseName}</h3>
      <p className="mt-1 text-[13px] text-white/70">Fill in your details and get admission guidance from our experts.</p>

      {status === "success" ? (
        <div className="mt-5 rounded-xl bg-white/10 p-5 text-center">
          <CheckCircleIco className="mx-auto h-10 w-10 text-green-300" />
          <p className="mt-3 font-bold text-white">Thank you! We&apos;ll reach out soon.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-3" noValidate>
          <input type="hidden" name="course" value={courseName} />
          <input type="hidden" name="course_uuid" value={courseId} />
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
              <Ico d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" className="h-4 w-4 text-white/50" />
            </span>
            <input
              name="name"
              type="text"
              required
              placeholder="Your Name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-10 pr-4 text-sm text-white placeholder-white/50 focus:border-white/60 focus:outline-none"
            />
          </div>

          <div className="flex min-w-0 gap-2">
            <span className="inline-flex shrink-0 items-center rounded-xl border border-white/20 bg-white/10 px-3 text-sm font-semibold text-white/70">
              +91
            </span>
            <div className="relative min-w-0 flex-1">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
                <Ico d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" className="h-4 w-4 text-white/50" />
              </span>
              <input
                name="phone"
                type="tel"
                placeholder="Enter Mobile Number"
                value={form.phone}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-10 pr-4 text-sm text-white placeholder-white/50 focus:border-white/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
              <Ico d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" className="h-4 w-4 text-white/50" />
            </span>
            <input
              name="email"
              type="email"
              placeholder="Enter Email Address"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-xl border border-white/20 bg-white/10 py-3 pl-10 pr-4 text-sm text-white placeholder-white/50 focus:border-white/60 focus:outline-none"
            />
          </div>

          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2">
              <Ico d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" className="h-4 w-4 text-white/50" />
            </span>
            <select
              name="university"
              value={form.university}
              onChange={handleChange}
              className="w-full appearance-none rounded-xl border border-white/20 bg-white/10 py-3 pl-10 pr-8 text-sm text-white/80 focus:border-white/60 focus:outline-none"
            >
              <option value="" className="text-black">Select University</option>
              <option value="any" className="text-black">Any University</option>
            </select>
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">
              <ChevronDown className="h-4 w-4 text-white/50" />
            </span>
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="mt-2 w-full rounded-xl bg-white py-3 text-sm font-extrabold transition hover:opacity-90 disabled:opacity-60"
            style={{ color: C.primary }}
          >
            {status === "loading" ? "Submitting…" : "Apply Now →"}
          </button>
        </form>
      )}
    </div>
  );
}

// ─── Course Highlights sidebar ────────────────────────────────────────────────
function CourseHighlights({ facts }: { facts: Fact[] }) {
  if (!facts.length) return null;
  return (
    <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: C.border, background: C.light }}>
      <h3 className="mb-4 text-base font-extrabold" style={{ color: C.text }}>Course Highlights</h3>
      <ul className="space-y-3">
        {facts.map((row) => (
          <li key={row.key} className="flex min-w-0 items-start gap-3 text-sm sm:items-center">
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{ background: `${C.primary}18`, color: C.primary }}
            >
              <Ico d={row.icon} className="h-4 w-4" />
            </span>
            <span className="w-[5.5rem] shrink-0 font-medium sm:w-[6.5rem]" style={{ color: C.muted }}>{row.label}</span>
            <span className="min-w-0 break-words font-semibold sm:ml-auto sm:text-right" style={{ color: C.text }}>{row.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Career Opportunities sidebar ────────────────────────────────────────────
function CareerSidebar({ roles }: { roles: string[] }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? roles : roles.slice(0, 8);

  return (
    <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: C.border }}>
      <h3 className="mb-4 text-base font-extrabold" style={{ color: C.text }}>Career Opportunities</h3>
      <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
        {visible.map((role, i) => (
          <div
            key={`${role}-${i}`}
            className="flex items-center gap-2.5 rounded-xl p-2.5 text-[13px] font-semibold"
            style={{ background: C.light, color: C.text }}
          >
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{ background: `${C.primary}18`, color: C.primary }}
            >
              <Ico d={CAREER_ICONS[i % CAREER_ICONS.length]} className="h-4 w-4" />
            </span>
            <span className="line-clamp-2 leading-tight">{role}</span>
          </div>
        ))}
      </div>
      {roles.length > 8 ? (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="mt-4 w-full text-sm font-bold transition hover:underline"
          style={{ color: C.primary }}
        >
          {showAll ? "Show less ↑" : "View More Opportunities →"}
        </button>
      ) : null}
    </div>
  );
}

// ─── FAQ Accordion (burgundy theme) ──────────────────────────────────────────
function BurgundyFAQ({ faqs }: { faqs: CourseDetail["faqs"] }) {
  const active = faqs.filter((f) => f?.is_active !== false);
  const [openId, setOpenId] = useState<string | null>(active[0]?.id ?? null);
  if (!active.length) return null;

  return (
    <div className="space-y-3">
      {active.map((faq, idx) => {
        const open = openId === faq.id;
        return (
          <article
            key={faq.id}
            className="overflow-hidden rounded-2xl border transition"
            style={{ borderColor: open ? C.primary : C.border, background: "white" }}
          >
            <button
              type="button"
              className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left sm:gap-4 sm:px-5 sm:py-4"
              onClick={() => setOpenId(open ? null : faq.id)}
              aria-expanded={open}
            >
              <span className="min-w-0 text-[14px] font-semibold leading-6 sm:text-[15px]" style={{ color: C.text }}>
                <span className="mr-1.5 font-bold" style={{ color: C.primary }}>Q{idx + 1}.</span>
                {stripTags(faq.question).replace(/^Q\d+\.\s*/i, "")}
              </span>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg font-bold transition"
                style={{ background: open ? C.primary : C.light, color: open ? "white" : C.primary }}
              >
                {open ? "−" : "+"}
              </span>
            </button>
            <div
              className="grid transition-[grid-template-rows] duration-300"
              style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <div className="px-4 pb-4 pr-10 sm:px-5 sm:pb-5 sm:pr-12">
                  <RichHtml content={faq.answer} />
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function CourseProgramPage({ course }: { course: CourseDetail }) {
  const facts = useMemo(() => buildFacts(course), [course]);
  const sections = useMemo(() => buildSections(course), [course]);
  const careerRoles = useMemo(
    () => splitCareerRoles(course.careerOpportunities || findTableValue(course.tables, ["career"])),
    [course.careerOpportunities, course.tables],
  );
  const activeFaqs = useMemo(() => course.faqs.filter((f) => f?.is_active !== false), [course.faqs]);
  const [activeSection, setActiveSection] = useState(sections[0]?.id ?? "");

  // Scroll-spy over whichever sections are actually rendered.
  const sectionKey = sections.map((s) => s.id).join("|");
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    sectionKey.split("|").filter(Boolean).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id); },
        { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 },
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [sectionKey]);

  return (
    <main id="main" style={{ background: "#F9F9FB", color: C.text }}>
      <CourseHero course={course} facts={facts} />
      <CourseNavigation items={sections} activeSection={activeSection} />

      <div className="era-shell py-5 sm:py-8 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,320px)] lg:gap-7 xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* ════════ LEFT COLUMN ════════ */}
          <div className="order-2 min-w-0 space-y-6 sm:space-y-10 lg:order-1">
            {/* {facts.length > 0 && (
              <section>
                <div className="rounded-2xl border bg-white p-4 sm:p-6" style={{ borderColor: C.border }}>
                  <SectionHeading>Key Features of {shortLabel(course)}</SectionHeading>
                  <div className="mt-5">
                    <FeatureCards facts={facts} />
                  </div>
                </div>
              </section>
            )} */}

            {sections.map((section) => {
              switch (section.kind) {
                case "content":
                  return <ContentSection key={section.id} section={section} />;
                case "table":
                  return <TableSection key={section.id} section={section} />;
                case "specializations":
                  return <SpecializationsSection key={section.id} section={section} course={course} />;
                case "faqs":
                  return (
                    <SectionCard key={section.id} id={section.id} title="Frequently Asked Questions">
                      <BurgundyFAQ faqs={activeFaqs} />
                    </SectionCard>
                  );
              }
            })}
          </div>

          {/* ════════ RIGHT SIDEBAR ════════ */}
          <aside className="order-1 space-y-5 lg:sticky lg:top-[168px] lg:order-2 lg:self-start">
            <AdmissionForm courseName={course.name} courseId={course.id} />
            <CourseHighlights facts={facts} />
            {careerRoles.length > 0 && (
              <section id="careers" className="scroll-mt-36 sm:scroll-mt-40">
                <CareerSidebar roles={careerRoles} />
              </section>
            )}
          </aside>
        </div>
      </div>

      {/* ── Bottom CTA ── */}
      <section
        className="relative overflow-hidden py-10 text-white sm:py-14"
        style={{ background: `linear-gradient(135deg, ${C.dark} 0%, ${C.primary} 60%, #c0244f 100%)` }}
      >
        <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full opacity-10" style={{ background: "white" }} aria-hidden />
        <div className="pointer-events-none absolute -bottom-10 right-0 h-40 w-40 rounded-full opacity-10" style={{ background: "white" }} aria-hidden />
        <div className="era-shell relative flex flex-col items-stretch gap-5 text-center sm:items-center sm:gap-6 sm:flex-row sm:justify-between sm:text-left">
          <div className="min-w-0">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 sm:h-14 sm:w-14">
              <Ico d={ICON.degree} className="h-7 w-7 text-white" />
            </div>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
              Ready to Start Your {shortLabel(course)} Journey?
            </h2>
            <p className="mt-2 max-w-xl text-[14px] text-white/80 sm:text-base">
              Get expert guidance, compare universities and apply for {course.name} today!
            </p>
          </div>
          <Link
            href="/tools/course-finder"
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-8 text-sm font-extrabold transition hover:-translate-y-0.5 hover:shadow-lg sm:w-auto"
            style={{ color: C.primary }}
          >
            Apply Now →
          </Link>
        </div>
      </section>
    </main>
  );
}
