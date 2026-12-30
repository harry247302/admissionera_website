
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const MAX_COMPARE = 3;
const UNIVERSITIES_API =
  "https://backend.admissionera.com/api/academic/universities";
const COURSES_API = "https://backend.admissionera.com/api/academic/courses";

interface University {
  uuid: string;
  name: string;
}

interface Course {
  uuid: string;
  name: string;
}

interface Specialization {
  uuid: string;
  name: string;
}

interface ComparisonItem {
  id: string;
  university: string;
  universityName: string;
  course: string;
  courseName: string;
  specialization: string;
  specializationName: string;
}

const EMPTY_UNIVERSITIES: University[] = [];
const EMPTY_COURSES: Course[] = [];
const EMPTY_SPECIALIZATIONS: Specialization[] = [];

interface CompareEligibilitySectionProps {
  universities?: University[];
  courses?: Course[];
  specializations?: Specialization[];
}

function optionRows(payload: Record<string, unknown> | null) {
  const rows =
    payload?.data ||
    payload?.universities ||
    payload?.courses ||
    payload?.specializations;
  return Array.isArray(rows) ? rows : [];
}

function mapNamedOptions(rows: unknown[]): { uuid: string; name: string }[] {
  const seen = new Set<string>();
  const options: { uuid: string; name: string }[] = [];

  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const record = row as {
      uuid?: string;
      id?: string | number;
      name?: string;
      title?: string;
    };
    const uuid = String(record.uuid || record.id || "").trim();
    const name = String(record.name || record.title || "").trim();
    if (!uuid || !name || seen.has(uuid)) continue;
    seen.add(uuid);
    options.push({ uuid, name });
  }

  return options.sort((a, b) => a.name.localeCompare(b.name));
}

async function fetchUniversities(): Promise<University[]> {
  const options: University[] = [];
  let page = 1;
  let pages = 1;

  while (page <= pages) {
    const res = await fetch(
      `${UNIVERSITIES_API}?status=ACTIVE&limit=100&page=${page}`,
      { headers: { Accept: "application/json" } }
    );
    const payload = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(payload?.message || `Failed to load universities (${res.status})`);
    }

    options.push(...mapNamedOptions(optionRows(payload)));
    pages = Math.max(1, Number(payload?.pagination?.pages) || 1);
    page += 1;
  }

  return mapNamedOptions(options);
}

async function fetchCoursesForUniversity(universityUuid: string): Promise<Course[]> {
  const res = await fetch(
    `${UNIVERSITIES_API}/${encodeURIComponent(universityUuid)}`,
    { headers: { Accept: "application/json" } }
  );
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(payload?.message || `Failed to load courses (${res.status})`);
  }

  const university = payload?.data || payload?.university || payload;
  const courses = Array.isArray(university?.courses) ? university.courses : [];
  return mapNamedOptions(courses);
}

async function fetchSpecializationsForCourse(courseUuid: string): Promise<Specialization[]> {
  const res = await fetch(`${COURSES_API}/${encodeURIComponent(courseUuid)}`, {
    headers: { Accept: "application/json" },
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(payload?.message || `Failed to load specializations (${res.status})`);
  }

  const course = payload?.data || payload?.course || payload;
  return mapNamedOptions(
    Array.isArray(course?.specializations) ? course.specializations : []
  );
}

export function CompareEligibilitySection({
  universities: initialUniversities = EMPTY_UNIVERSITIES,
  courses: initialCourses = EMPTY_COURSES,
  specializations: initialSpecializations = EMPTY_SPECIALIZATIONS,
}: CompareEligibilitySectionProps) {
  const [university, setUniversity] = useState("");
  const [course, setCourse] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [selectedItems, setSelectedItems] = useState<ComparisonItem[]>([]);

  const [universities, setUniversities] = useState<University[]>(initialUniversities);
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [specializations, setSpecializations] = useState<Specialization[]>(initialSpecializations);
  const [loadingUniversities, setLoadingUniversities] = useState(!initialUniversities.length);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingSpecializations, setLoadingSpecializations] = useState(false);

  useEffect(() => {
    if (initialUniversities.length) return;

    let cancelled = false;
    setLoadingUniversities(true);

    fetchUniversities()
      .then((rows) => {
        if (!cancelled) setUniversities(rows);
      })
      .catch(() => {
        if (!cancelled) setUniversities([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingUniversities(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialUniversities.length]);

  useEffect(() => {
    if (!university) {
      setCourses(EMPTY_COURSES);
      return;
    }

    let cancelled = false;
    setLoadingCourses(true);
    setCourses([]);

    fetchCoursesForUniversity(university)
      .then((rows) => {
        if (!cancelled) setCourses(rows);
      })
      .catch(() => {
        if (!cancelled) setCourses([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCourses(false);
      });

    return () => {
      cancelled = true;
    };
  }, [university]);

  useEffect(() => {
    if (!course) {
      setSpecializations(EMPTY_SPECIALIZATIONS);
      return;
    }

    let cancelled = false;
    setLoadingSpecializations(true);
    setSpecializations([]);

    fetchSpecializationsForCourse(course)
      .then((rows) => {
        if (!cancelled) setSpecializations(rows);
      })
      .catch(() => {
        if (!cancelled) setSpecializations([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSpecializations(false);
      });

    return () => {
      cancelled = true;
    };
  }, [course]);

  const addComparison = () => {
    if (!university || !course || !specialization) return;

    const duplicate = selectedItems.some(
      (item) =>
        item.university === university &&
        item.course === course &&
        item.specialization === specialization
    );

    if (duplicate || selectedItems.length >= MAX_COMPARE) return;

    setSelectedItems((prev) => [
      ...prev,
      {
        id: `${university}-${course}-${specialization}`,
        university,
        universityName: universities.find((item) => item.uuid === university)?.name || university,
        course,
        courseName: courses.find((item) => item.uuid === course)?.name || course,
        specialization,
        specializationName:
          specializations.find((item) => item.uuid === specialization)?.name || specialization,
      },
    ]);

    setUniversity("");
    setCourse("");
    setSpecialization("");
  };

  const removeComparison = (id: string) => {
    setSelectedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const canAdd =
    Boolean(university && course && specialization) &&
    selectedItems.length < MAX_COMPARE;

  const fieldClass =
    "w-full appearance-none rounded-xl border border-[#E5D5F0] bg-white px-4 py-3.5 text-sm text-[#440F76] outline-none transition-all hover:border-[#E51B8A] focus:border-[#440F76] focus:ring-4 focus:ring-[#440F76]/10 disabled:cursor-not-allowed disabled:bg-[#F8F3FB] disabled:text-[#98A2B3]";

  return (
    <section
      id="compare"
      aria-labelledby="university-comparison-heading"
      className="w-full scroll-mt-[88px] py-10 sm:py-14"
    >
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-3xl border border-[#E8D5F0] bg-white shadow-[0_15px_50px_rgba(68,15,118,0.08)] lg:grid-cols-2">

          {/* LEFT IMAGE SECTION */}

          <div className="relative min-h-[250px]">
            <img
              src="/assets/admissionera/comparision.png"
              alt="University campus and students"
              className="object-cover"
            />
          </div>

          {/* RIGHT FORM SECTION */}

          <div className="flex flex-col p-6 sm:p-9 lg:p-11">

            {/* HEADER */}

            <div className="mb-8">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#E51B8A]">
                Compare & Discover
              </span>

              <h3
                id="university-comparison-heading"
                className="mt-2 text-2xl font-extrabold tracking-tight text-[#440F76] sm:text-3xl"
              >
                Compare Universities
              </h3>
            </div>

            {/* THREE FIELDS */}

            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                {/* UNIVERSITY */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#440F76]">
                    University Name
                  </label>

                  <select
                    value={university}
                    onChange={(e) => {
                      setUniversity(e.target.value);
                      setCourse("");
                      setSpecialization("");
                    }}
                    className={fieldClass}
                    disabled={loadingUniversities}
                  >
                    <option value="">
                      {loadingUniversities ? "Loading universities..." : "Select university"}
                    </option>

                    {universities.map((item) => (
                      <option key={item.uuid} value={item.uuid}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* COURSE */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#440F76]">
                    Course Name
                  </label>

                  <select
                    value={course}
                    onChange={(e) => {
                      setCourse(e.target.value);
                      setSpecialization("");
                    }}
                    className={fieldClass}
                    disabled={!university || loadingCourses}
                  >
                    <option value="">
                      {!university
                        ? "Select university first"
                        : loadingCourses
                          ? "Loading courses..."
                          : courses.length
                            ? "Select course"
                            : "No courses found"}
                    </option>

                    {courses.map((item) => (
                      <option key={item.uuid} value={item.uuid}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SPECIALIZATION */}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#440F76]">
                    Specialization
                  </label>

                  <select
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className={fieldClass}
                    disabled={!course || loadingSpecializations}
                  >
                    <option value="">
                      {!course
                        ? "Select course first"
                        : loadingSpecializations
                          ? "Loading specializations..."
                          : specializations.length
                            ? "Select specialization"
                            : "No specializations found"}
                    </option>

                    {specializations.map((item) => (
                      <option key={item.uuid} value={item.uuid}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* SELECTED COMPARISONS */}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={addComparison}
                disabled={!canAdd}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-all ${
                  canAdd
                    ? "bg-[#E51B8A] text-white hover:bg-[#C41778]"
                    : "cursor-not-allowed bg-[#F3E8F8] text-[#BBA9CC]"
                }`}
              >
                Add to compare
              </button>
              <span className="text-xs font-medium text-[#7A6A8A]">
                {selectedItems.length}/{MAX_COMPARE} selected
              </span>
            </div>

            {selectedItems.length > 0 && (
              <ul className="mt-4 space-y-2">
                {selectedItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#E5D5F0] bg-[#FCFAFD] px-4 py-3"
                  >
                    <p className="text-sm text-[#440F76]">
                      <span className="font-semibold">{item.universityName}</span>
                      <span className="text-[#7A6A8A]"> · {item.courseName} · {item.specializationName}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => removeComparison(item.id)}
                      className="shrink-0 text-xs font-bold uppercase tracking-wide text-[#E51B8A]"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* COMPARE NOW */}

            <div className="mt-10">

              <Link
                href={
                  selectedItems.length
                    ? `/compare?ids=${encodeURIComponent(
                        [...new Set(selectedItems.map((item) => item.university))].join(",")
                      )}`
                    : "#"
                }
                aria-disabled={!selectedItems.length}
                onClick={(e) => {
                  if (!selectedItems.length) e.preventDefault();
                }}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white transition-all ${
                  selectedItems.length
                    ? "bg-[#440F76] shadow-lg shadow-purple-900/10 hover:bg-[#350B5D]"
                    : "cursor-not-allowed bg-[#BBA9CC]"
                }`}
              >
                Compare Now

                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    d="M5 12h14m-7-7 7 7-7 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

              </Link>

            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
