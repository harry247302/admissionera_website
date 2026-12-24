
"use client";

import { useState } from "react";
import Link from "next/link";

const MAX_COMPARE = 3;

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
  course: string;
  specialization: string;
}

interface CompareEligibilitySectionProps {
  universities?: University[];
  courses?: Course[];
  specializations?: Specialization[];
}

export function CompareEligibilitySection({
  universities = [],
  courses = [],
  specializations = [],
}: CompareEligibilitySectionProps) {
  const [university, setUniversity] = useState("");
  const [course, setCourse] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [selectedItems, setSelectedItems] = useState<ComparisonItem[]>([]);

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
        course,
        specialization,
      },
    ]);

    setUniversity("");
    setCourse("");
    setSpecialization("");
  };

  const removeComparison = (id: string) => {
    setSelectedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const fieldClass =
    "w-full appearance-none rounded-xl border border-[#E5D5F0] bg-white px-4 py-3.5 text-sm text-[#440F76] outline-none transition-all hover:border-[#E51B8A] focus:border-[#440F76] focus:ring-4 focus:ring-[#440F76]/10 disabled:cursor-not-allowed disabled:bg-[#F8F3FB] disabled:text-[#98A2B3]";

  return (
    <section
      aria-labelledby="university-comparison-heading"
      className="w-full py-10 sm:py-14"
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
                  >
                    <option value="">Select university</option>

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
                    disabled={!university}
                  >
                    <option value="">Select course</option>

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
                    disabled={!course}
                  >
                    <option value="">Select specialization</option>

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

            

            {/* COMPARE NOW */}

            <div className="mt-10">

              <Link
                href={
                  selectedItems.length
                    ? `/compare?items=${encodeURIComponent(
                        JSON.stringify(selectedItems)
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
