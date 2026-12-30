import { InnerPage } from "@/components/InnerPage";

export default function ContactPage() {
  return (
    <InnerPage
      title="Contact AdmissionEra"
      description="Reach the AdmissionEra team for counselling, university comparisons, or partnership queries. We typically reply within one business day."
    >
      <div className="mt-8 max-w-xl space-y-3 text-base leading-7 text-muted">
        <p>
          Email{" "}
          <a className="font-semibold text-brand hover:underline" href="mailto:hello@admissionera.com">
            hello@admissionera.com
          </a>
        </p>
        <p>
          Compare programs on the{" "}
          <a className="font-semibold text-brand hover:underline" href="/compare">
            university comparison
          </a>{" "}
          page, or browse{" "}
          <a className="font-semibold text-brand hover:underline" href="/universities">
            universities
          </a>{" "}
          and{" "}
          <a className="font-semibold text-brand hover:underline" href="/programs">
            programs
          </a>
          .
        </p>
      </div>
    </InnerPage>
  );
}
