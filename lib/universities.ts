export type UniversityFilterTab =
  | "all"
  | "popular"
  | "government"
  | "private"
  | "international"
  | "state";

export type DiscoveryUniversity = {
  id: string;
  uuid: string;
  name: string;
  shortName: string;
  type: string;
  location: string;
  state: string;
  website: string;
  logo: string;
  banner: string;
  ratings: number | null;
  worldRank: number | null;
  grade: string;
  courseCount: number;
  status: string;
};

const UNIVERSITIES_API_URL =
  "https://backend.admissionera.com/api/academic/universities";
const TOP_RATED_UNIVERSITIES_API_URL =
  "https://backend.admissionera.com/api/academic/top-rated-universities";
const MEDIA_BASE_URL = "https://backend.admissionera.com";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
];

type ApiUniversity = {
  id?: string | number;
  uuid?: string;
  name?: string;
  title?: string;
  code?: string;
  short_name?: string;
  type?: string;
  location?: string;
  website?: string;
  logo?: string;
  banner?: string;
  ratings?: string | number | null;
  world_rank?: number | null;
  grade?: string;
  course_count?: number;
  total?: number;
  status?: string;
  is_deleted?: boolean;
};

export function resolveMediaUrl(path?: string | null) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${MEDIA_BASE_URL}${normalized}`;
}

export function extractState(location = "") {
  if (!location) return "India";
  const normalized = location.replace(/\s+/g, " ").trim();
  const found = INDIAN_STATES.find((state) =>
    new RegExp(`\\b${state.replace(/\s+/g, "\\s+")}\\b`, "i").test(normalized)
  );
  if (found) return found;

  const parts = normalized
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const candidate = parts[parts.length - 2];
    if (candidate && !/^\d+$/.test(candidate) && !/india/i.test(candidate)) {
      return candidate.replace(/\d+/g, "").trim() || "India";
    }
  }
  return parts[0] || "India";
}

function parseRating(value: string | number | null | undefined) {
  if (value == null || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function normalizeType(type = "") {
  return type.trim().toLowerCase();
}

export function mapApiUniversity(row: ApiUniversity): DiscoveryUniversity {
  const location = row.location || "";
  return {
    id: String(row.uuid || row.id || ""),
    uuid: String(row.uuid || row.id || ""),
    name: row.name || row.title || "University",
    shortName: row.short_name || row.code || "",
    type: row.type || "",
    location,
    state: extractState(location),
    website: row.website || "",
    logo: resolveMediaUrl(row.logo),
    banner: resolveMediaUrl(row.banner),
    ratings: parseRating(row.ratings),
    worldRank: row.world_rank ?? null,
    grade: row.grade || "",
    courseCount: Number(row.course_count || row.total || 0),
    status: row.status || "ACTIVE",
  };
}

export async function fetchTopRatedUniversities(): Promise<DiscoveryUniversity[]> {
  const res = await fetch(TOP_RATED_UNIVERSITIES_API_URL, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to load top rated universities");
  }

  const payload = await res.json();
  const rows = (payload?.data || payload?.universities || []) as ApiUniversity[];

  return rows.map(mapApiUniversity).filter((uni) => uni.uuid);
}

export function topUniversityNav(universities: DiscoveryUniversity[] = []) {
  return universities.map((uni) => ({
    label: uni.name,
    href: `/universities/${uni.uuid}`,
  }));
  //   description: [uni.grade ? `Grade ${uni.grade}` : "", uni.location]
  //     .filter(Boolean)
  //     .join(" · "),
  // }));
}

export async function fetchDiscoveryUniversities(): Promise<DiscoveryUniversity[]> {
  const res = await fetch(`${UNIVERSITIES_API_URL}?limit=100`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to load universities");
  }

  const payload = await res.json();
  const rows = (payload?.universities || payload?.data || []) as ApiUniversity[];

  return rows
    .filter((row) => row && row.is_deleted !== true)
    .map(mapApiUniversity)
    .filter((uni) => uni.uuid);
}

export async function fetchAllUniversities(): Promise<DiscoveryUniversity[]> {
  const universities: DiscoveryUniversity[] = [];
  let page = 1;
  let pages = 1;

  while (page <= pages) {
    const res = await fetch(`${UNIVERSITIES_API_URL}?limit=100&page=${page}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(payload?.message || "Failed to load universities");
    }

    const rows = (payload?.universities || payload?.data || []) as ApiUniversity[];
    universities.push(
      ...rows
        .filter((row) => row && row.is_deleted !== true)
        .map(mapApiUniversity)
        .filter((uni) => uni.uuid),
    );

    pages = Math.max(1, Number(payload?.pagination?.pages) || 1);
    page += 1;
  }

  const seen = new Set<string>();
  return universities.filter((uni) => {
    if (seen.has(uni.uuid)) return false;
    seen.add(uni.uuid);
    return true;
  });
}

export type UniversityCardDetails = {
  courses: string[];
  fees: string;
};

const DEGREE_SHORT_NAMES: [RegExp, string][] = [
  [/bachelor of commerce/i, "B.Com"],
  [/bachelor of arts/i, "B.A."],
  [/bachelor of science/i, "B.Sc"],
  [/bachelor of technology/i, "B.Tech"],
  [/master of commerce/i, "M.Com"],
  [/master of arts/i, "M.A."],
  [/master of science/i, "M.Sc"],
  [/master of technology/i, "M.Tech"],
];

export function shortCourseName(name = "", code = "") {
  if (code.trim()) return code.trim();
  const cleaned = name.replace(/\bonline\b|\bdistance\b/gi, "").replace(/\s+/g, " ").trim();
  const known = DEGREE_SHORT_NAMES.find(([pattern]) => pattern.test(cleaned));
  if (known) return known[1];
  const initials = cleaned
    .split(" ")
    .filter((word) => /^[A-Z]/.test(word) && !/^(of|in|and|with|the)$/i.test(word))
    .map((word) => word[0])
    .join("");
  return initials.length >= 2 && initials.length <= 5 ? initials : cleaned;
}

export function formatInrShort(amount: number) {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number.isInteger(lakhs) ? lakhs : lakhs.toFixed(1).replace(/\.0$/, "")}L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

type ApiUniversityCourse = {
  uuid?: string;
  name?: string;
  code?: string;
  fees?: { amount?: number | string | null }[];
};

export type BlogUniversityCourse = {
  universityUuid: string;
  universityName: string;
  courseUuid: string;
  courseName: string;
  fees: string;
};

function formatCourseFees(fees: ApiUniversityCourse["fees"]) {
  const amounts = (fees || [])
    .map((fee) => Number(fee.amount))
    .filter((amount) => Number.isFinite(amount) && amount > 0);

  if (!amounts.length) return "—";
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  return min === max ? formatInrShort(min) : `${formatInrShort(min)} - ${formatInrShort(max)}`;
}

export async function fetchUniversityCoursesTable(
  universities: { uuid: string; name: string }[],
): Promise<BlogUniversityCourse[]> {
  const rows = await Promise.all(
    universities.map(async (university) => {
      const res = await fetch(`${UNIVERSITIES_API_URL}/${encodeURIComponent(university.uuid)}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!res.ok) return [] as BlogUniversityCourse[];

      const payload = await res.json().catch(() => null);
      const detail = payload?.university || payload?.data || payload;
      const courses = (detail?.courses || []) as ApiUniversityCourse[];

      return courses
        .map((course) => {
          const courseUuid = String(course.uuid || "").trim();
          const courseName = String(course.name || "").trim();
          if (!courseUuid || !courseName) return null;
          return {
            universityUuid: university.uuid,
            universityName: university.name,
            courseUuid,
            courseName,
            fees: formatCourseFees(course.fees),
          };
        })
        .filter((row): row is BlogUniversityCourse => Boolean(row));
    }),
  );

  return rows.flat();
}

export async function fetchUniversityCardDetails(uuid: string): Promise<UniversityCardDetails> {
  const res = await fetch(`${UNIVERSITIES_API_URL}/${encodeURIComponent(uuid)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) return { courses: [], fees: "" };

  const payload = await res.json();
  const university = payload?.university || payload?.data || payload;
  const courses = (university?.courses || []) as ApiUniversityCourse[];

  const names = Array.from(
    new Set(courses.map((course) => shortCourseName(course.name, course.code)).filter(Boolean))
  );
  const amounts = courses
    .flatMap((course) => course.fees || [])
    .map((fee) => Number(fee.amount))
    .filter((amount) => Number.isFinite(amount) && amount > 0);

  let fees = "";
  if (amounts.length) {
    const min = Math.min(...amounts);
    const max = Math.max(...amounts);
    fees = min === max ? formatInrShort(min) : `${formatInrShort(min)} - ${formatInrShort(max)}`;
  }

  return { courses: names, fees };
}

export function filterUniversities(
  universities: DiscoveryUniversity[],
  tab: UniversityFilterTab,
  search: string
) {
  const query = search.trim().toLowerCase();

  return universities.filter((uni) => {
    if (query) {
      const haystack = [uni.name, uni.shortName, uni.state, uni.location, uni.type]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    const type = normalizeType(uni.type);
    const inIndia = /india/i.test(uni.location) || INDIAN_STATES.some((state) =>
      new RegExp(`\\b${state}\\b`, "i").test(uni.location)
    );

    switch (tab) {
      case "popular":
        return (uni.ratings != null && uni.ratings >= 4) || uni.worldRank != null;
      case "government":
        return /gov|government|central|public|state university/.test(type);
      case "private":
        if (/international|abroad/.test(type)) return false;
        if (/gov|government|central|public/.test(type)) return false;
        return !type || /private|deemed/.test(type) || inIndia;
      case "international":
        return /international|abroad|foreign/.test(type) || !inIndia;
      case "state":
        return inIndia && uni.state !== "India";
      case "all":
      default:
        return true;
    }
  });
}
