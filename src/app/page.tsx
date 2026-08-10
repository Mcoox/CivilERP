import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";
import { PageHeader, StatCard, StatusBadge, PrimaryLink } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [projects, clientCount] = await Promise.all([
    prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      include: { client: true },
    }),
    prisma.client.count(),
  ]);

  const activeProjects = projects.filter(
    (p) => p.status === "IN_PROGRESS",
  ).length;
  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const recent = projects.slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Portfolio overview for your civil engineering projects."
        action={<PrimaryLink href="/projects/new">+ New Project</PrimaryLink>}
      />
      <div className="p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Projects" value={String(projects.length)} />
          <StatCard label="Active Projects" value={String(activeProjects)} />
          <StatCard label="Clients" value={String(clientCount)} />
          <StatCard
            label="Portfolio Value"
            value={formatCurrency(totalBudget)}
            hint="Sum of all project budgets"
          />
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Projects
            </h2>
            <Link
              href="/projects"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              No projects yet. Create your first project to get started.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Budget</th>
                  <th className="px-5 py-3 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link
                        href={`/projects/${p.id}`}
                        className="font-medium text-slate-900 hover:text-brand-700"
                      >
                        {p.name}
                      </Link>
                      <div className="text-xs text-slate-400">{p.code}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{p.client.name}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {formatCurrency(p.budget)}
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {formatDate(p.updatedAt)}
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
