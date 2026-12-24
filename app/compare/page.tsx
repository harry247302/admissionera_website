"use client";

import Image from "next/image";
import { Suspense, useState, useEffect, useRef, useCallback, type SVGProps } from "react";
import { useSearchParams } from "next/navigation";
import { resolveMediaUrl } from "@/lib/universities";

const UNIVERSITIES_API = "https://backend.admissionera.com/api/academic/universities";
const COMPARISON_API = "https://backend.admissionera.com/api/academic/comparision";

const B = {
  purple: "#59159A",
  pink: "#E91E75",
  lavender: "#F5EEFC",
  text: "#21152D",
  muted: "#6B6578",
  border: "#E8DCFC",
  white: "#FFFFFF",
  grad: "linear-gradient(90deg,#59159A 0%,#9B1FBB 48%,#E91E75 100%)",
};

type UniPickerItem = { uuid: string; title: string; logo: string | null; total: number };

type ComparisonUni = {
  uuid: string;
  name: string;
  short_name: string | null;
  logo: string | null;
  location: string | null;
  website: string | null;
  ratings: number | null;
  grade: string | null;
  world_rank: number | null;
  approvals: { id: number; name: string }[];
  total_courses: number;
  total_specializations: number;
  total_fee_records: number;
  fee_summary: { level: string; min_fee: number; max_fee: number; currency: string }[];
  total_companies: number;
  highest_package: number | null;
  average_package: number | null;
  placement_percentage: number | null;
};

function Svg({ d, ...p }: { d: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d={d} />
    </svg>
  );
}

function Spinner({ color = B.purple }: { color?: string }) {
  return (
    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="3" strokeOpacity="0.2" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function PickerCard({ uni, selected, disabled, onToggle }: {
  uni: UniPickerItem;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const logoSrc = resolveMediaUrl(uni.logo);
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled && !selected}
      className="flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
      style={{ borderColor: selected ? B.purple : B.border, background: selected ? B.lavender : B.white }}
    >
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border bg-white" style={{ borderColor: B.border }}>
        {logoSrc ? (
          <Image src={logoSrc} alt="" fill className="object-contain p-0.5" unoptimized />
        ) : (
          <div className="flex h-full w-full items-center justify-center" style={{ background: B.lavender }}>
            <Svg d="m12 3 10 5-10 5L2 8l10-5Z" className="h-4 w-4" style={{ color: B.purple }} />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold" style={{ color: B.text }}>{uni.title}</p>
        <p className="text-[11px]" style={{ color: B.muted }}>{uni.total} course fees</p>
      </div>
      <div
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition"
        style={{ borderColor: selected ? B.purple : B.border, background: selected ? B.purple : "transparent" }}
      >
        {selected && <Svg d="M5 13l4 4L19 7" className="h-3 w-3 text-white" />}
      </div>
    </button>
  );
}

function CompRow({ label, values }: { label: string; values: (string | number | null | undefined)[] }) {
  return (
    <tr className="border-b" style={{ borderColor: B.border }}>
      <td className="whitespace-nowrap py-3 pl-5 pr-4 text-[12.5px] font-semibold" style={{ color: B.muted }}>{label}</td>
      {values.map((v, i) => (
        <td key={i} className="px-4 py-3 text-center text-[13px] font-bold" style={{ color: v != null ? B.text : B.muted }}>
          {v ?? "—"}
        </td>
      ))}
    </tr>
  );
}

function SectionRow({ label, count }: { label: string; count: number }) {
  return (
    <tr style={{ background: B.lavender }}>
      <td colSpan={count + 1} className="pl-5 py-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: B.purple }}>
        {label}
      </td>
    </tr>
  );
}

function ComparePageContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<UniPickerItem[]>([]);
  const [loadingPicker, setLoadingPicker] = useState(false);
  const [selected, setSelected] = useState<UniPickerItem[]>([]);
  const [comparison, setComparison] = useState<ComparisonUni[] | null>(null);
  const [comparing, setComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoTriggered = useRef(false);

  const fetchUniversities = useCallback(async (q: string) => {
    setLoadingPicker(true);
    try {
      const url = new URL(UNIVERSITIES_API);
      if (q) url.searchParams.set("search", q);
      url.searchParams.set("limit", "24");
      const res = await fetch(url.toString(), { headers: { Accept: "application/json" } });
      const data = await res.json();
      if (data.success && Array.isArray(data.comparison?.universities)) setResults(data.universities);
    } catch {
      /* silent */
    } finally {
      setLoadingPicker(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchUniversities(search), search ? 400 : 0);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search, fetchUniversities]);

  // Auto-trigger comparison when arriving with ?ids= from the compare cart
  useEffect(() => {
    if (autoTriggered.current) return;
    const idsParam = searchParams.get("ids");
    if (!idsParam) return;
    const ids = idsParam.split(",").map(s => s.trim()).filter(Boolean);
    if (ids.length < 2) return;
    autoTriggered.current = true;

    setComparing(true);
    setCompareError(null);
    fetch(`${COMPARISON_API}?ids=${encodeURIComponent(ids.join(","))}`, {
      headers: { Accept: "application/json" },
    })
      .then(r => r.json())
      .then(data => {
        if (data.success && Array.isArray(data.comparison?.universities)) {
          setComparison(data.comparison.universities);
          // Pre-populate selected from the returned data so the panel reflects state
          setSelected(
            data.comparison.universities.map((u: { uuid: string; name: string; logo?: string | null }) => ({
              uuid: u.uuid,
              title: u.name,
              logo: u.logo ?? null,
              total: 0,
            }))
          );
        } else {
          setCompareError(data.message || "Comparison failed.");
        }
      })
      .catch(() => setCompareError("Network error. Please try again."))
      .finally(() => setComparing(false));
  }, [searchParams]);

  function toggleSelect(uni: UniPickerItem) {
    setSelected(prev =>
      prev.some(u => u.uuid === uni.uuid)
        ? prev.filter(u => u.uuid !== uni.uuid)
        : prev.length < 4 ? [...prev, uni] : prev
    );
  }

  async function handleCompare() {
    if (selected.length < 2) return;
    setComparing(true);
    setCompareError(null);
    setComparison(null);
    try {
      const ids = selected.map(u => u.uuid).join(",");
      const res = await fetch(`${COMPARISON_API}?ids=${encodeURIComponent(ids)}`, {
        headers: { Accept: "application/json" },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.comparison?.universities)) {
        setComparison(data.comparison.universities);
      } else {
        setCompareError(data.message || "Comparison failed.");
      }
    } catch {
      setCompareError("Network error. Please try again.");
    } finally {
      setComparing(false);
    }
  }

  function fmtFeeRange(uni: ComparisonUni) {
    if (!uni.fee_summary?.length) return null;
    const nums = uni.fee_summary.flatMap(f => [f.min_fee, f.max_fee]).filter(n => n > 0);
    if (!nums.length) return null;
    const fmt = (n: number) => `₹${new Intl.NumberFormat("en-IN").format(n)}`;
    return `${fmt(Math.min(...nums))} – ${fmt(Math.max(...nums))}`;
  }

  function fmtPkg(n: number | null) {
    return n ? `₹${new Intl.NumberFormat("en-IN").format(n)} LPA` : null;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page header */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold sm:text-4xl" style={{ color: B.text }}>
          Compare Universities
        </h1>
        <p className="mt-2 text-[15px]" style={{ color: B.muted }}>
          Select 2–4 universities to compare rankings, fees, courses, and placements side by side.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        {/* ═══ University picker ═══ */}
        <div className="rounded-[20px] border p-5" style={{ borderColor: B.border, background: B.white }}>
          <h2 className="mb-4 text-[15px] font-bold" style={{ color: B.text }}>
            Search Universities
          </h2>

          <div className="relative mb-4">
            <Svg
              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0Z"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: B.muted }}
            />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or location…"
              className="h-11 w-full rounded-xl border pl-10 pr-4 text-[13px] outline-none focus:ring-2"
              style={{ borderColor: B.border, color: B.text }}
            />
          </div>

          {loadingPicker ? (
            <div className="flex items-center justify-center gap-2 py-12" style={{ color: B.muted }}>
              <Spinner />
              <span className="text-sm">Loading…</span>
            </div>
          ) : results.length === 0 ? (
            <p className="py-12 text-center text-sm" style={{ color: B.muted }}>No universities found.</p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {results.map(uni => (
                <PickerCard
                  key={uni.uuid}
                  uni={uni}
                  selected={selected.some(u => u.uuid === uni.uuid)}
                  disabled={selected.length >= 4}
                  onToggle={() => toggleSelect(uni)}
                />
              ))}
            </div>
          )}
          {selected.length >= 4 && (
            <p className="mt-3 text-center text-xs font-medium" style={{ color: B.pink }}>
              Maximum 4 universities selected.
            </p>
          )}
        </div>

        {/* ═══ Selected panel + compare button ═══ */}
        <div className="lg:sticky lg:top-6">
          <div className="rounded-[20px] border p-5" style={{ borderColor: B.border, background: B.white }}>
            <h2 className="mb-3 text-[15px] font-bold" style={{ color: B.text }}>
              Selected ({selected.length}/4)
            </h2>

            {selected.length === 0 ? (
              <p className="text-[13px]" style={{ color: B.muted }}>
                Pick at least 2 universities from the search results.
              </p>
            ) : (
              <div className="space-y-2">
                {selected.map(uni => {
                  const logoSrc = resolveMediaUrl(uni.logo);
                  return (
                    <div key={uni.uuid} className="flex items-center gap-2 rounded-xl border px-3 py-2" style={{ borderColor: B.border }}>
                      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border bg-white" style={{ borderColor: B.border }}>
                        {logoSrc ? (
                          <Image src={logoSrc} alt="" fill className="object-contain p-0.5" unoptimized />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center" style={{ background: B.lavender }}>
                            <Svg d="m12 3 10 5-10 5L2 8l10-5Z" className="h-3 w-3" style={{ color: B.purple }} />
                          </div>
                        )}
                      </div>
                      <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold" style={{ color: B.text }}>
                        {uni.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSelect(uni)}
                        aria-label="Remove"
                        className="shrink-0 rounded-full p-0.5 transition hover:bg-red-50"
                      >
                        <Svg d="M18 6 6 18M6 6l12 12" className="h-3.5 w-3.5" style={{ color: B.muted }} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              disabled={selected.length < 2 || comparing}
              onClick={handleCompare}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-bold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
              style={{ background: B.grad }}
            >
              {comparing ? (
                <>
                  <Spinner color="white" />
                  Comparing…
                </>
              ) : (
                <>
                  Compare Now
                  <Svg d="M5 12h14M13 6l6 6-6 6" className="h-4 w-4" />
                </>
              )}
            </button>

            {selected.length < 2 && (
              <p className="mt-2 text-center text-[11px]" style={{ color: B.muted }}>
                Select at least 2 universities to compare
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ═══ Error state ═══ */}
      {compareError && (
        <div className="mt-8 rounded-[20px] border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-bold text-red-700">Comparison failed</p>
          <p className="mt-1 text-sm text-red-500">{compareError}</p>
        </div>
      )}

      {/* ═══ Comparison table ═══ */}
      {comparison && comparison.length >= 2 && (
        <div className="mt-10 overflow-hidden rounded-[24px] border" style={{ borderColor: B.border }}>
          {/* University header */}
          <div
            className="grid border-b p-5 gap-3"
            style={{
              gridTemplateColumns: `180px repeat(${comparison.length}, 1fr)`,
              borderColor: B.border,
              background: B.lavender,
            }}
          >
            <div />
            {comparison.map(uni => {
              const logoSrc = resolveMediaUrl(uni.logo);
              return (
                <div key={uni.uuid} className="flex flex-col items-center gap-2 text-center">
                  <div className="relative h-14 w-14 overflow-hidden rounded-xl border-2 bg-white" style={{ borderColor: B.border }}>
                    {logoSrc ? (
                      <Image src={logoSrc} alt="" fill className="object-contain p-1" unoptimized />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center" style={{ background: B.lavender }}>
                        <Svg d="m12 3 10 5-10 5L2 8l10-5Z" className="h-5 w-5" style={{ color: B.purple }} />
                      </div>
                    )}
                  </div>
                  <p className="text-[13px] font-extrabold leading-tight" style={{ color: B.text }}>
                    {uni.short_name || uni.name}
                  </p>
                  {uni.location && (
                    <p className="text-[11px]" style={{ color: B.muted }}>{uni.location}</p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Table rows */}
          <div className="overflow-x-auto bg-white">
            <table className="w-full min-w-[600px]">
              <tbody>
                <SectionRow label="Overview" count={comparison.length} />
                <CompRow label="World Rank" values={comparison.map(u => u.world_rank ? `#${u.world_rank}` : null)} />
                <CompRow label="Grade" values={comparison.map(u => u.grade)} />
                <CompRow label="Rating" values={comparison.map(u => u.ratings ? `${u.ratings} / 5` : null)} />
                <CompRow label="Location" values={comparison.map(u => u.location)} />

                <SectionRow label="Academics" count={comparison.length} />
                <CompRow label="Total Courses" values={comparison.map(u => u.total_courses || null)} />
                <CompRow label="Specializations" values={comparison.map(u => u.total_specializations || null)} />
                <CompRow
                  label="Approvals"
                  values={comparison.map(u => u.approvals?.length ? u.approvals.map(a => a.name).join(", ") : null)}
                />

                <SectionRow label="Fees" count={comparison.length} />
                <CompRow label="Fee Range" values={comparison.map(fmtFeeRange)} />
                <CompRow label="Fee Records" values={comparison.map(u => u.total_fee_records || null)} />

                <SectionRow label="Placements" count={comparison.length} />
                <CompRow label="Highest Package" values={comparison.map(u => fmtPkg(u.highest_package))} />
                <CompRow label="Avg Package" values={comparison.map(u => fmtPkg(u.average_package))} />
                <CompRow
                  label="Placement %"
                  values={comparison.map(u => u.placement_percentage != null ? `${u.placement_percentage}%` : null)}
                />
                <CompRow label="Companies" values={comparison.map(u => u.total_companies || null)} />
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}


export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-gray-500">
            Loading university comparison...
          </p>
        </div>
      }
    >
      <ComparePageContent />
    </Suspense>
  );
}