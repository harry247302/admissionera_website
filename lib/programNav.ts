import { PG_CATEGORIES } from "@/components/home/pg-courses/categories";
import {
  type CourseLevel,
  type DiscoveryCourse,
} from "@/lib/courseDiscovery";
import { courseFilterHref } from "@/lib/courseFilters";

export const PROGRAM_LEVEL_NAV: {
  label: string;
  badge: string;
  level: CourseLevel;
  icon: "cap" | "book" | "cert" | "diploma" | "guide";
  heading: string;
}[] = [
  { label: "PG Courses", badge: "After Graduation", level: "Post Graduation", icon: "cap", heading: "Post Graduation" },
  { label: "UG Courses", badge: "After 12th", level: "Graduation", icon: "book", heading: "Under Graduation" },
  { label: "Certificate", badge: "Skill Programs", level: "Certificate", icon: "cert", heading: "Certificate" },
  { label: "Diploma", badge: "After 12th", level: "Diploma", icon: "diploma", heading: "Diploma" },
  { label: "Counselling Courses", badge: "Career Guidance", level: "After 10th", icon: "guide", heading: "Counselling" },
  { label: "Executive Education", badge: "Working Professionals & CXOs", level: "Post Graduation", icon: "cap", heading: "Executive Education" },
  { label: "Doctorate/Ph.D.", badge: "Get Dr. Title (After UG + Work Ex)", level: "Doctorate / Ph.D.", icon: "cap", heading: "Doctorate/Ph.D." },
  { label: "Gen AI/Agentic AI", badge: "Get Gen AI/Agentic AI Title (After UG + Work Ex)", level: "Certificate", icon: "cert", heading: "Gen AI/Agentic AI" },
  { label: "Skilling & Certificate", badge: "Get Skilling & Certificate Title (After UG + Work Ex)", level: "Certificate", icon: "cert", heading: "Skilling & Certificate" },
];

export function programCategorySlug(label: string) {
  return label
    .toLowerCase()
    .replace(/ph\.d\.?/g, "phd")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function courseLabel(course: DiscoveryCourse) {
  return course.code ? `${course.studyMode} ${course.code}` : course.title;
}

function uniqueCourses(courses: DiscoveryCourse[]) {
  const seen = new Set<string>();
  return courses.filter((course) => {
    const key = `${course.title}|${course.level}|${course.studyMode}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function exploreProgramNav(courses: DiscoveryCourse[] = []) {
  return PG_CATEGORIES.map((category) => {
    const matches = uniqueCourses(courses.filter(category.match));

    return {
      label: category.title,
      href: `/programs/${category.id}`,
      description: category.subtitle,
      children: matches.map((course) => ({
        label: courseLabel(course),
        href: courseFilterHref(course),
        description:
          typeof course.universityCount === "number"
            ? `${course.universityCount} ${course.universityCount === 1 ? "University" : "Universities"}`
            : course.badge,
      })),
    };
  });
}
