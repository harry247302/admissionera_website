import type {
  CourseContentParagraph,
  CourseContentTable,
  CourseDetail,
  CourseFaq,
  CourseSpecialization,
  CourseUniversity,
} from "@/lib/courseDiscovery";

type Raw = Record<string, unknown>;

/** Safe string: null / undefined / "null" become "". */
function str(value: unknown): string {
  if (value == null) return "";
  const s = String(value).trim();
  return s.toLowerCase() === "null" || s.toLowerCase() === "undefined" ? "" : s;
}

function pick(row: Raw, ...keys: string[]): string {
  for (const key of keys) {
    const v = str(row[key]);
    if (v) return v;
  }
  return "";
}

function formatLabel(value: string) {
  if (!value) return "";
  return value
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function bySort<T extends { sort_order: number }>(items: T[]) {
  return [...items].sort((a, b) => a.sort_order - b.sort_order);
}

function asArray(value: unknown): Raw[] {
  return Array.isArray(value) ? (value.filter((v) => v && typeof v === "object") as Raw[]) : [];
}

function parseContent(raw: unknown): Record<string, string> {
  let obj: unknown = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      return raw.trim() ? { Details: raw } : {};
    }
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj as Raw)) {
    out[k] = v == null ? "" : typeof v === "string" ? v : String(v);
  }
  return out;
}

/**
 * Maps the backend (snake_case) course payload to the frontend CourseDetail model.
 * No course-specific defaults are injected: missing values become "" / [].
 */
export function normalizeCourseDetail(row: Raw = {}): CourseDetail {
  const faqs: CourseFaq[] = asArray(row.faqs)
    .map((f, i) => ({
      id: str(f.id) || `faq-${i}`,
      question: str(f.question),
      answer: str(f.answer),
      display: (f.display ?? f.sort_order ?? f.display_order) as string | number | undefined,
      is_active: f.is_active === false || f.is_deleted === true ? false : true,
    }))
    .filter((f) => f.is_active !== false && f.question);

  faqs.sort((a, b) => (Number(a.display) || 0) - (Number(b.display) || 0));

  const paragraphs: CourseContentParagraph[] = bySort(
    asArray(row.course_content_paragraphs ?? row.paragraphs).map((p, i) => ({
      id: str(p.id) || `para-${i}`,
      title: str(p.title),
      content: str(p.content),
      sort_order: Number(p.sort_order) || i,
    })),
  );

  const rawTables = asArray(row.specialization_content_tables ?? row.course_content_tables ?? row.tables);
  const tables: CourseContentTable[] = bySort(
    rawTables.map((t, ti) => ({
      id: str(t.id) || `table-${ti}`,
      title: str(t.title),
      sort_order: Number(t.sort_order) || ti,
      rows: bySort(
        asArray(t.rows).map((r, ri) => ({
          id: str(r.id) || `row-${ti}-${ri}`,
          label: str(r.label),
          content: parseContent(r.content),
          sort_order: Number(r.sort_order) || ri,
        })),
      ),
    })),
  );

  const specializations: CourseSpecialization[] = asArray(row.specializations)
    .filter((s) => s.name || s.uuid)
    .map((s) => ({
      id: str(s.id ?? s.uuid),
      uuid: str(s.uuid),
      name: str(s.name),
      slug: str(s.slug),
      code: str(s.code),
      shortName: pick(s, "short_name", "shortName"),
      description: str(s.description),
      universityCount:
        s.university_count != null && Number.isFinite(Number(s.university_count))
          ? Number(s.university_count)
          : undefined,
    }));

  // const universities: UniversityDetail[] = asArray(row.universities).map((u) => ({
  //   code: str(u.code),
  //   uuid: str(u.uuid),
  //   name: str(u.name),
  //   shortName: pick(u, "short_name", "shortName"),
  //   logo: str(u.logo),
  //   isActive: u.is_active === false || u.is_deleted === true ? false : true,
  // }));

  const universities: CourseUniversity[] = asArray(row.universities)
    .map((u) => ({
      code: str(u.code),
      uuid: str(u.uuid),
      name: str(u.name),
      shortName: pick(u, "short_name", "shortName"),
      logo: str(u.logo),
      isActive: !(u.is_active === false || u.is_deleted === true),
    }))
    .filter((u) => u.isActive && u.name);

  const level = pick(row, "level");

  return {
    id: pick(row, "uuid", "id"),
    slug: str(row.slug),
    name: pick(row, "name", "degree", "code") || "Course",
    code: str(row.code),
    degree: str(row.degree),
    level: formatLabel(level) || level,
    description: str(row.description),
    overview: str(row.overview),
    eligibility: str(row.eligibility),
    curriculum: str(row.curriculum),
    careerOpportunities: pick(row, "careerOpportunities", "career_opportunities"),
    department: str(row.department),
    faculty: str(row.faculty),
    studyMode: formatLabel(pick(row, "studyMode", "study_mode")),
    attendanceMode: formatLabel(pick(row, "attendanceMode", "attendance_mode")),
    language: str(row.language),
    currency: str(row.currency),
    duration: str(row.duration),
    status: str(row.status) || (row.is_active === false ? "INACTIVE" : "ACTIVE"),
    universityName: pick(row, "universityName", "university_name"),
    universityCode: pick(row, "universityCode", "university_code"),
    banner: pick(row, "banner", "cover", "image", "hero_image"),
    faqs,
    paragraphs,
    universities: universities || [] as CourseUniversity[],
    tables,
    specializations,
    // universities,
  };
}
