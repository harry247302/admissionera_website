import { InnerPage } from "@/components/InnerPage";
import { PROGRAM_LEVEL_NAV, programCategorySlug } from "@/lib/programNav";

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = PROGRAM_LEVEL_NAV.find((item) => programCategorySlug(item.label) === slug);
  const page = category
    ? { title: category.label, description: category.badge }
    : {
        title: "Programs",
        description:
          "Explore undergraduate, postgraduate, online and study-abroad programs on AdmissionEra.",
      };

  return <InnerPage title={page.title} description={page.description} />;
}
