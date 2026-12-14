import Image from "next/image";
import Link from "next/link";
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

export async function CoursesSection() {
  const universities = await loadUniversities();
  if (!universities.length) return null;

  return (
    <section className="py-10 lg:py-3" aria-labelledby="top-rated-universities-heading">
      <div className="era-shell">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f8035c]">
              <span className="h-1.5 w-1.5 rounded-full bg-pink-600" aria-hidden />
              Top Universities
            </p>
            <h2
              id="top-rated-universities-heading"
              className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-era-dark sm:text-[1.65rem]"
            >
              Top Rated Universities
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore leading universities trusted by thousands of students.
            </p>
          </div>
          <Link
            href="/universities"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-semibold text-red-600 transition hover:gap-2.5 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 sm:mt-5"
          >
            View All Universities <span aria-hidden>→</span>
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
          {universities.map((uni) => (
            <li key={uni.uuid}>
              <Link
                href={`/universities/${uni.uuid}`}
                title={uni.name}
                aria-label={uni.name}
                className="flex aspect-[4/3] items-center justify-center rounded-xl border border-slate-200 bg-white p-3 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_24px_rgba(23,19,74,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-era-primary focus-visible:ring-offset-2"
              >
                <Image
                  src={uni.logo}
                  alt={`${uni.name} logo`}
                  width={120}
                  height={80}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
