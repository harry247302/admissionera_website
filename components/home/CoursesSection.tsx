import Image from "next/image";
import Link from "next/link";
import { MapPin, ShieldCheck, Award, Monitor, Layers, Users } from "lucide-react";
import { fetchDiscoveryUniversities, type DiscoveryUniversity } from "@/lib/universities";

async function loadUniversities(): Promise<DiscoveryUniversity[]> {
  try {
    const universities = await fetchDiscoveryUniversities();
    return universities
      .filter((uni) => uni.logo)
      .sort((a, b) => (b.ratings ?? 0) - (a.ratings ?? 0));
  } catch {
    return [];
  }
}

const STATS = [
  { icon: ShieldCheck, label: "UGC-Approved\nUniversities" },
  { icon: Award, label: "NAAC Accredited\nUniversities" },
  { icon: Monitor, label: "100+ Online\nUniversities" },
  { icon: Layers, label: "500+\nPrograms" },
  { icon: Users, label: "Flexible &\nCareer-Focused Learning" },
];

export async function CoursesSection() {
  const universities = await loadUniversities();
  if (!universities.length) return null;

  return (
    <section className="py-10 lg:py-14" aria-labelledby="top-rated-universities-heading">
      <div className="era-shell">

        {/* Heading */}
        <div className="text-center">
          <h2
            id="top-rated-universities-heading"
            className="text-3xl font-extrabold leading-tight tracking-tight text-era-dark sm:text-4xl lg:text-[2.6rem]"
          >
            India&apos;s Leading{" "}
            <span className="bg-gradient-to-r from-[#f8035c] to-[#7c3aed] bg-clip-text text-transparent">
              Top Rated and Popular
            </span>{" "}
            Universities
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500 sm:text-base">
            Explore UGC-approved and NAAC-accredited universities offering a wide range of online and
            distance programs with flexible learning, industry-relevant courses and recognized degrees.
          </p>
        </div>

        {/* Stats bar */}
        <div className="mt-8 flex flex-wrap justify-center gap-px overflow-hidden rounded-2xl border border-purple-100 bg-purple-100 shadow-sm">
          {STATS.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex flex-1 basis-[calc(50%-1px)] items-center gap-3 bg-purple-50 px-5 py-4 sm:basis-auto"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                <Icon className="h-5 w-5 text-[#7c3aed]" aria-hidden />
              </span>
              <p className="whitespace-pre-line text-xs font-semibold leading-snug text-slate-700">
                {label}
              </p>
            </div>
          ))}
        </div>

        {/* Cards grid */}
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {universities.map((uni) => (
            <li key={uni.uuid}>
              <Link
                href={`/universities/${uni.uuid}`}
                aria-label={uni.name}
                className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_rgba(23,19,74,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] focus-visible:ring-offset-2"
              >
                {/* Logo */}
                <div className="flex h-16 items-center justify-center">
                  <Image
                    src={uni.logo}
                    alt={`${uni.name} logo`}
                    width={120}
                    height={64}
                    unoptimized
                    className="max-h-16 w-full object-contain"
                  />
                </div>

                {/* Courses badge */}
                {uni.courseCount > 0 && (
                  <span className="mt-3 inline-block self-start rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                    {uni.courseCount} {uni.courseCount === 1 ? "Course" : "Courses"}
                  </span>
                )}

                {/* Name */}
                <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-snug text-slate-700">
                  {uni.name}
                </p>

                {/* Location */}
                {uni.location && (
                  <p className="mt-1.5 flex items-start gap-1 text-[10px] leading-tight text-slate-400">
                    <MapPin className="mt-px h-3 w-3 shrink-0 text-[#f8035c]" aria-hidden />
                    <span className="line-clamp-1">{uni.location}</span>
                  </p>
                )}
              </Link>

            </li>


          ))}
           <li >
            <Link
              href="/universities"
              className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_rgba(23,19,74,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] focus-visible:ring-offset-2"
              >
              View More Universities <span aria-hidden>→</span>
            </Link>

          </li>
        </ul>
        


      </div>
    </section>
  );
}
