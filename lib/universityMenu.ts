const DISCOVER_UNIVERSITIES_API =
  "https://backend.admissionera.com/api/academic/discover-universities";
const COURSES_API = "https://backend.admissionera.com/api/academic/courses";

export type UniversityMenuSpecialization = {
  uuid: string;
  name: string;
  university_count: number;
};

export type UniversityMenuCourse = {
  uuid: string;
  name: string;
  code: string;
  level: string;
  studyMode: string;
  domain: string;
  specializations: UniversityMenuSpecialization[];
};

function domainForLevel(level = "") {
  const key = String(level).toUpperCase();
  if (/(POST|PG|MASTER|MBA)/.test(key)) return "PG Courses";
  if (/(DOCTOR|PH\.D|PHD)/.test(key)) return "Doctorate/Ph.D.";
  if (/(EXECUTIVE|EMBA)/.test(key)) return "Executive Education";
  if (/(CERT|DIPLOMA|10TH|SKILL)/.test(key)) return "Skilling & Certificate";
  if (/(GRAD|UG|12TH|BACHELOR)/.test(key)) return "UG Courses";
  return "PG Courses";
}

async function fallbackFromCourses(): Promise<UniversityMenuCourse[]> {
  const res = await fetch(`${COURSES_API}?status=ACTIVE&limit=100`, {
    headers: { Accept: "application/json" },
  });
  const payload = await res.json().catch(() => null);
  const rows = Array.isArray(payload?.data) ? payload.data : [];

  const courses: UniversityMenuCourse[] = [];
  for (const row of rows.slice(0, 24)) {
    const uuid = String(row?.uuid || "").trim();
    if (!uuid) continue;
    const detailRes = await fetch(`${COURSES_API}/${encodeURIComponent(uuid)}`, {
      headers: { Accept: "application/json" },
    });
    const detail = await detailRes.json().catch(() => null);
    const course = detail?.data || row;
    const specializations = (Array.isArray(course?.specializations) ? course.specializations : [])
      .map((spec: { uuid?: string; name?: string; university_count?: number }) => ({
        uuid: String(spec.uuid || ""),
        name: String(spec.name || "").trim(),
        university_count: Number(spec.university_count) || 0,
      }))
      .filter((spec: UniversityMenuSpecialization) => spec.uuid && spec.name && spec.university_count > 0);

    if (!specializations.length) continue;
    courses.push({
      uuid,
      name: String(course.name || row.name || "").trim(),
      code: String(course.code || row.code || ""),
      level: String(course.level || row.level || ""),
      studyMode: String(course.study_mode || course.studyMode || ""),
      domain: domainForLevel(course.level || row.level),
      specializations,
    });
  }
  return courses;
}

export async function fetchUniversityMenu(topRated = false): Promise<UniversityMenuCourse[]> {
  const url = new URL(DISCOVER_UNIVERSITIES_API);
  if (topRated) url.searchParams.set("topRated", "true");

  try {
    const res = await fetch(url.toString(), { headers: { Accept: "application/json" } });
    const payload = await res.json().catch(() => null);
    if (res.ok && Array.isArray(payload?.courses) && payload.courses.length) {
      return payload.courses as UniversityMenuCourse[];
    }
  } catch {
    /* fall through to existing course APIs */
  }

  return fallbackFromCourses();
}

export function specializationCompareHref(courseName: string, spec: UniversityMenuSpecialization) {
  const params = new URLSearchParams();
  if (courseName) params.set("course", courseName);
  if (spec.uuid) params.set("specialization", spec.uuid);
  return `/courses/filtered?${params.toString()}`;
}
