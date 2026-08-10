import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import NewProjectForm from "./NewProjectForm";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const clients = await prisma.client.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <PageHeader
        title="New Project"
        subtitle="Create a new construction project and assign it to a client."
      />
      <div className="p-6">
        <Link
          href="/projects"
          className="mb-4 inline-block text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          ← Back to projects
        </Link>
        <NewProjectForm clients={clients} />
      </div>
    </div>
  );
}
