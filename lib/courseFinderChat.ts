import { courseFilterHref } from "@/lib/courseFilters";
import {
  DISCOVERY_COURSES,
  formatFee,
  type CourseLevel,
  type DiscoveryCourse,
  type StudyMode,
} from "@/lib/courseDiscovery";
import { HOME_PG_COURSES } from "@/lib/homeCourseCatalog";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[4-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type CourseFinderMatch = {
  id: string;
  title: string;
  level: string;
  studyMode: string;
  location: string;
  feeLabel: string;
  href: string;
  why: string;
};

export type CourseFinderReply = {
  text: string;
  matches: CourseFinderMatch[];
  suggestions: string[];
};

type Intent = {
  query: string;
  levels: CourseLevel[];
  studyModes: StudyMode[];
  location: string;
  budget: number | null;
  terms: string[];
};

const LEVEL_HINTS: Array<[RegExp, CourseLevel]> = [
  [/\b(phd|doctorate|ph\.?d)\b/i, "Doctorate / Ph.D."],
  [/\b(pg|mba|mca|mcom|msc|post[\s-]?grad|after graduation|working professional)\b/i, "Post Graduation"],
  [/\b(ug|bba|bca|bcom|bsc|btech|b\.tech|bachelor|graduation|after 12|12th|intermediate)\b/i, "Graduation"],
  [/\b(after 10|10th)\b/i, "After 10th"],
  [/\bdiploma\b/i, "Diploma"],
  [/\bcertificate\b/i, "Certificate"],
];

const MODE_HINTS: Array<[RegExp, StudyMode]> = [
  [/\bonline|distance\b/i, "Online"],
  [/\bhybrid\b/i, "Hybrid"],
  [/\boffline|campus|classroom\b/i, "Offline"],
];

const LOCATION_HINTS = [
  "delhi",
  "noida",
  "gurgaon",
  "mumbai",
  "bangalore",
  "bengaluru",
  "pune",
  "hyderabad",
  "chennai",
  "kolkata",
  "jaipur",
  "lucknow",
  "online",
];

function parseBudget(text: string) {
  const lakh = text.match(/₹?\s*(\d+(?:\.\d+)?)\s*(lakh|lakhs|lacs|lac|l)\b/i);
  if (lakh) return Math.round(Number(lakh[1]) * 100000);
  const thousand = text.match(/₹?\s*(\d+(?:\.\d+)?)\s*(k|thousand)\b/i);
  if (thousand) return Math.round(Number(thousand[1]) * 1000);
  const rupees = text.match(/₹\s*(\d[\d,]*)/);
  if (rupees) return Number(rupees[1].replace(/,/g, ""));
  return null;
}

function parseIntent(message: string): Intent {
  const query = message.trim();
  const levels = LEVEL_HINTS.filter(([pattern]) => pattern.test(query)).map(([, level]) => level);
  const studyModes = MODE_HINTS.filter(([pattern]) => pattern.test(query)).map(([, mode]) => mode);
  const location =
    LOCATION_HINTS.find((city) => query.toLowerCase().includes(city)) || "";
  const terms = query
    .toLowerCase()
    .replace(/[^a-z0-9+\s.]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !["the", "and", "for", "with", "want", "need", "looking", "study", "course", "courses"].includes(word));

  return {
    query,
    levels: [...new Set(levels)],
    studyModes: [...new Set(studyModes)],
    location,
    budget: parseBudget(query),
    terms,
  };
}

function courseHref(course: DiscoveryCourse) {
  if (UUID_PATTERN.test(course.id)) return `/courses/${course.id}`;
  return courseFilterHref(course);
}

function scoreCourse(course: DiscoveryCourse, intent: Intent) {
  const haystack = [
    course.title,
    course.description,
    course.category,
    course.level,
    course.studyMode,
    course.location,
    course.code,
    ...(course.specializations || []),
    ...(course.keywords || []),
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  const why: string[] = [];

  for (const term of intent.terms) {
    if (haystack.includes(term)) score += 8;
  }
  if (intent.levels.length && intent.levels.includes(course.level)) {
    score += 18;
    why.push(course.level);
  }
  if (intent.studyModes.length && intent.studyModes.includes(course.studyMode)) {
    score += 14;
    why.push(course.studyMode);
  }
  if (intent.location && course.location.toLowerCase().includes(intent.location)) {
    score += 10;
    why.push(course.location);
  }
  if (intent.budget && course.fee > 0 && course.fee <= intent.budget) {
    score += 12;
    why.push(`within ${formatFee(intent.budget)}`);
  } else if (intent.budget && course.fee > intent.budget) {
    score -= 8;
  }
  if (course.popularity) score += Math.min(course.popularity / 20, 6);

  return { score, why };
}

export function mergeCourseCatalog(live: DiscoveryCourse[]) {
  const seen = new Set<string>();
  const merged: DiscoveryCourse[] = [];
  for (const course of [...live, ...HOME_PG_COURSES, ...DISCOVERY_COURSES]) {
    const key = `${course.title}|${course.level}|${course.studyMode}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(course);
  }
  return merged;
}

export function replyToCourseQuery(message: string, catalog: DiscoveryCourse[]): CourseFinderReply {
  const intent = parseIntent(message);
  if (intent.query.length < 2) {
    return {
      text: "Tell me a bit more — for example your stream, budget, city, or whether you prefer online study.",
      matches: [],
      suggestions: ["Online MBA under ₹2 lakh", "BCA after 12th", "Courses in Delhi", "Working professional PG"],
    };
  }

  const ranked = catalog
    .map((course) => {
      const { score, why } = scoreCourse(course, intent);
      return { course, score, why };
    })
    .filter((item) => item.score >= 10)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  if (!ranked.length) {
    return {
      text: `I couldn’t find a close match for “${intent.query}”. Try a course name, level, or city and I’ll search again.`,
      matches: [],
      suggestions: ["Online MBA", "Undergraduate BCA", "After 12th commerce", "Compare universities"],
    };
  }

  const summary = [
    intent.levels[0],
    intent.studyModes[0],
    intent.location ? intent.location.replace(/\b\w/g, (letter) => letter.toUpperCase()) : "",
    intent.budget ? `budget ${formatFee(intent.budget)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    text: summary
      ? `Here are programs that fit ${summary}. Tap a course to see matching universities.`
      : "Here are programs that look like a strong fit. Tap one to explore universities and fees.",
    matches: ranked.map(({ course, why }) => ({
      id: course.id,
      title: course.title,
      level: course.level,
      studyMode: course.studyMode,
      location: course.location,
      feeLabel: course.fee > 0 ? formatFee(course.fee) : "",
      href: courseHref(course),
      why: why.slice(0, 3).join(" · ") || course.category,
    })),
    suggestions: ["Show online options", "After graduation", "Lower fees", "Talk to a counsellor"],
  };
}

export const COURSE_FINDER_STARTERS = [
  "I scored 78% in 12th commerce and want to study in Delhi under ₹1.5 lakh",
  "Online MBA for working professionals",
  "BCA after 12th, online",
  "Which PG courses fit a commerce graduate?",
];
