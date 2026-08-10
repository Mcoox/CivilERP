import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";
import { PageHeader, StatusBadge, PrimaryLink } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: { client: true },
  });

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle={`${projects.length} project${projects.length === 1 ? "" : "s"} in your portfolio`}
        action={<PrimaryLink href="/projects/new">+ New Project</PrimaryLink>}
      />
      <div className="p-6">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {projects.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              No projects yet.{" "}
              <Link
                href="/projects/new"
                className="font-medium text-brand-600 hover:text-brand-700"
              >
                Create one
              </Link>
              .
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Code</th>
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Location</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Budget</th>
                  <th className="px-5 py-3 font-medium">Timeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs text-slate-400">
                      {p.code}
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        href={`/projects/${p.id}`}
                        className="font-medium text-slate-900 hover:text-brand-700"
                      >
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{p.client.name}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {p.location ?? "—"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {formatCurrency(p.budget)}
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {formatDate(p.startDate)} → {formatDate(p.endDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
