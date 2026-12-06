import Link from "next/link";
import { FAQAccordion } from "@/components/courses/CourseContentBlocks";
import { Icon } from "@/components/courses/specialization/icons";
import { ShareSaveActions } from "@/components/courses/specialization/SpecializationClient";
import type { CourseFaq } from "@/lib/courseDiscovery";
import {
  excerpt,
  formatSpecializationDuration,
  htmlToText,
  type SpecializationDetail,
} from "@/lib/specializations";

export type SpecializationCourseContext = {
  id: string;
  slug: string;
  name: string;
  code: string;
  studyMode: string;
  overview?: string;
  eligibility?: string;
  careerOpportunities?: string;
  curriculum?: string;
  faqs?: CourseFaq[];
};

type Fact = { icon: "calendar" | "fileText" | "graduationCap" | "monitor"; label: string; value: string };

function programLabel(course: SpecializationCourseContext) {
  return course.code || course.name || "Courses";
}

export function SpecializationDetailPage({
  specialization: spec,
  course,
}: {
  specialization: SpecializationDetail;
  course: SpecializationCourseContext;
}) {
  const parent = programLabel(course);
  const courseKey = course.slug || course.id;
  const courseHref = `/courses/${encodeURIComponent(courseKey)}`;
  const enquireHref = `/tools/course-finder?course=${encodeURIComponent(course.id)}&specialization=${encodeURIComponent(
    spec.slug || spec.uuid
  )}`;

  const duration = formatSpecializationDuration(spec);
  const durationAdjective = duration ? duration.toLowerCase().replace(/^(\S+) (\S+?)s?$/, "$1-$2") : "";
  const isOnline = /online/i.test(course.studyMode || "");
  const modeValue = isOnline ? "Online" : course.studyMode;

  const used = new Set<string>();
  const fromParagraph = (pattern: RegExp) => {
    const match = spec.paragraphs.find((p) => !used.has(p.id) && pattern.test(p.title));
    if (match) used.add(match.id);
    return match?.content ?? "";
  };
  const paraOverview = fromParagraph(/^about|overview/i);
  const paraEligibility = fromParagraph(/eligib/i);
  const paraAdmission = fromParagraph(/admission/i);
  const paraCareers = fromParagraph(/career/i);
  const extraParagraphs = spec.paragraphs.filter((p) => !used.has(p.id));

  const description =
    spec.description ||
    excerpt(paraOverview, 220) ||
    `Build a strong foundation with the ${spec.name} programme. Learn industry-relevant skills, gain practical knowledge and prepare for a successful career.`;
  const overview = spec.overview || spec.description || paraOverview || htmlToText(course.overview);
  const eligibility = spec.eligibility || paraEligibility || htmlToText(course.eligibility);
  const admission = spec.admissionRequirements || paraAdmission;
  const careers = spec.careerOpportunities || paraCareers || htmlToText(course.careerOpportunities);
  const faqs = course.faqs ?? [];

  const candidateFacts: Array<Fact | null> = [
    duration ? { icon: "calendar", label: "Program Duration", value: duration } : null,
    spec.code ? { icon: "fileText", label: "Program Code", value: spec.code } : null,
    spec.shortName ? { icon: "graduationCap", label: "Short Name", value: spec.shortName } : null,
    modeValue ? { icon: "monitor", label: "Learning Mode", value: modeValue } : null,
  ];
  const facts = candidateFacts.filter((fact): fact is Fact => fact !== null);



  const benefits = fromParagraph(/benefit/i);
  const extras = extraParagraphs.filter((p) => p.id !== spec.paragraphs.find((x) => x.content === benefits)?.id);
  const overviewTables = spec.tables;
  const fallbackRows = facts.map((f) => ({ id: f.label, label: f.label, value: f.value }));

  const steps: { icon: "fileText" | "user" | "laptop" | "wallet" | "check" | "bookOpen"; label: string }[] = [
    { icon: "bookOpen", label: "Choose Program & Specialization" },
    { icon: "user", label: "Check Eligibility" },
    { icon: "laptop", label: "Fill Online Application" },
    { icon: "fileText", label: "Upload Documents" },
    { icon: "wallet", label: "Pay Program Fee" },
    { icon: "check", label: "Get Admission Confirmation" },
  ];

  const Heading = ({ children, id }: { children: React.ReactNode; id?: string }) => (
    <h2 id={id} className="flex items-center gap-2 text-2xl font-extrabold tracking-[-0.02em] text-[#4A148C] sm:text-[1.75rem]">
      <span aria-hidden className="inline-block h-7 w-1.5 -skew-x-[20deg] rounded-sm bg-[#E91E63]" />
      {children}
    </h2>
  );
  const Body = ({ children }: { children: React.ReactNode }) => (
    <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-[#2B2250]">{children}</p>
  );
  const labelCell = "bg-gradient-to-r from-[#4A148C] to-[#6A1B9A] px-5 py-3 font-semibold text-white";

  return (
    <main id="main" className="bg-white text-[#14123A]">
      <section className="relative overflow-hidden bg-gradient-to-r from-[#3B0B73] via-[#5B1491] to-[#8E24AA] text-white">
        <div className="pointer-events-none absolute -right-20 -top-10 h-96 w-96 rounded-full bg-[#E91E63]/30 blur-3xl" aria-hidden />
        <div className="era-shell relative pb-8 pt-8">
          <div className="flex items-center justify-between gap-3 text-xs text-white/80">
            <Link href={courseHref} className="hover:underline">← {parent}</Link>
            <ShareSaveActions id={spec.uuid || spec.id} title={spec.name} />
          </div>
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h1 className="flex items-start gap-3 text-4xl font-extrabold leading-tight sm:text-5xl">
                <span aria-hidden className="mt-1 inline-block h-10 w-1.5 -skew-x-[20deg] rounded-sm bg-[#E91E63]" />
                <span>
                  <span className="block text-[#FFD54F]">{spec.name}</span>
                </span>
              </h1>
              {spec.code ? <p className="mt-2 text-lg font-semibold">{course.name || parent} · {spec.code}</p> : null}
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/90 sm:text-base">{description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={enquireHref} className="rounded-full bg-[#E91E63] px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#D81B60]">
                  Apply Now →
                </Link>
                <Link href={enquireHref} className="rounded-full border border-white/50 px-6 py-3 text-sm font-bold text-white hover:bg-white/10">
                  Talk to Counsellor
                </Link>
              </div>
            </div>
            {spec.banner ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={spec.banner} alt={spec.name} className="max-h-64 w-full rounded-2xl object-cover" />
            ) : null}
          </div>
          {facts.length ? (
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/20 pt-5 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col items-center text-center text-sm">
                  <Icon name={f.icon} className="h-7 w-7" />
                  <span className="mt-1 font-semibold">{f.label.replace("Program ", "")}</span>
                  <span className="text-white/90">{f.value}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <div className="era-shell space-y-10 py-10">
        <section id="overview">
          <Heading>About {spec.name}</Heading>
          <Body>
            {overview ||
              `${spec.name} is a${durationAdjective ? ` ${durationAdjective}` : "n"} programme${isOnline ? " delivered online" : ""}. Talk to a counsellor for the latest university-verified details.`}
          </Body>
        </section>

        {overviewTables.length
          ? overviewTables.map((table, ti) => (
              <section key={table.id}>
                <Heading>{table.title && !/^table\s*\d*$/i.test(table.title) ? table.title : ti === 0 ? "Course Overview" : "Details"}</Heading>
                <div className="mt-4 overflow-hidden rounded-xl border border-[#6A1B9A]">
                  <table className="w-full border-collapse text-left text-[15px]">
                    <tbody>
                      {table.rows.map((row) => (
                        <tr key={row.id} className="border-b border-[#D9C7EE] last:border-0">
                          {table.columns.map((col, i) =>
                            i === 0 ? (
                              <th key={col} scope="row" className={`${labelCell} w-1/3`}>{row.cells[col]}</th>
                            ) : (
                              <td key={col} className="px-5 py-3 text-[#2B2250]">{row.cells[col]}</td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))
          : fallbackRows.length ? (
              <section>
                <Heading>Course Overview</Heading>
                <div className="mt-4 overflow-hidden rounded-xl border border-[#6A1B9A]">
                  <table className="w-full text-left text-[15px]">
                    <tbody>
                      {fallbackRows.map((r) => (
                        <tr key={r.id} className="border-b border-[#D9C7EE] last:border-0">
                          <th scope="row" className={`${labelCell} w-1/3`}>{r.label}</th>
                          <td className="px-5 py-3">{r.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

        {benefits ? (
          <section>
            <Heading>Benefits of {spec.name}</Heading>
            <Body>{benefits}</Body>
          </section>
        ) : null}

        {extras.map((p) => (
          <section key={p.id}>
            <Heading>{p.title}</Heading>
            <Body>{p.content}</Body>
          </section>
        ))}

        <section id="eligibility">
          <Heading>Eligibility</Heading>
          <div className="mt-4 flex items-center gap-5 rounded-xl bg-[#F3E8FB] p-4">
            <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border border-[#D9C7EE] bg-white text-[#6A1B9A]">
              <Icon name="graduationCap" className="h-9 w-9" />
            </div>
            <p className="whitespace-pre-line border-l border-[#6A1B9A]/40 pl-5 text-[15px] leading-7 text-[#2B2250]">
              {eligibility || "Eligibility details haven’t been published yet. Talk to a counsellor for verified information."}
            </p>
          </div>
        </section>

        <section id="admission">
          <Heading>Admission Process</Heading>
          <Body>
            {admission ||
              "Choose a university, check eligibility, complete the online application, upload the required documents, pay the applicable fee and complete the verification process."}
          </Body>
          <ol className="mt-5 grid gap-4 rounded-xl bg-[#F3E8FB] p-5 sm:grid-cols-3 lg:grid-cols-6">
            {steps.map((step, i) => (
              <li key={step.label} className="flex flex-col items-center text-center text-sm font-semibold text-[#14123A]">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#8E24AA] to-[#4A148C] text-white shadow-md">
                  <Icon name={step.icon} className="h-6 w-6" />
                </span>
                <span className="mt-2">{step.label}</span>
                <span className="mt-1 text-xs text-[#E91E63]">Step {i + 1}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="careers">
          <Heading>Career Scope</Heading>
          <Body>{careers || "Career outcomes depend on individual skills, experience and employer requirements. Talk to a counsellor for guidance."}</Body>
        </section>

        <section id="faqs" aria-labelledby="faqs-heading">
          <Heading id="faqs-heading">Frequently Asked Questions</Heading>
          <div className="mt-4 max-w-4xl">
            {faqs.length ? (
              <FAQAccordion faqs={faqs} />
            ) : (
              <p className="text-[15px] text-[#2B2250]">
                Have a question about {spec.name}?{" "}
                <Link href={enquireHref} className="font-semibold text-[#4A148C] underline">Ask our counsellors</Link>.
              </p>
            )}
          </div>
        </section>

        <section className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#3B0B73] to-[#6A1B9A] p-6 text-white md:flex-row">
          <div>
            <p className="text-sm font-semibold">Get Expert Guidance for</p>
            <p className="text-2xl font-extrabold text-[#FFD54F]">{spec.name} Admission</p>
          </div>
          <div className="flex gap-6 text-xs font-semibold">
            <span>Free Counselling</span>
            <span>University Selection</span>
            <span>Admission Support</span>
          </div>
          <Link href={enquireHref} className="rounded-full bg-[#E91E63] px-7 py-3 text-sm font-bold hover:bg-[#D81B60]">
            Apply Now →
          </Link>
        </section>
      </div>
    </main>
  );
}
