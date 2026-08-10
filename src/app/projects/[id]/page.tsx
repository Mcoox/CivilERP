import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { client: true, milestones: { orderBy: { createdAt: "asc" } } },
  });

  if (!project) notFound();

  const completed = project.milestones.filter((m) => m.completed).length;
  const progress =
    project.milestones.length > 0
      ? Math.round((completed / project.milestones.length) * 100)
      : 0;

  return (
    <div>
      <PageHeader
        title={project.name}
        subtitle={`${project.code} · ${project.client.name}`}
        action={<StatusBadge status={project.status} />}
      />
      <div className="p-6">
        <Link
          href="/projects"
          className="text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          ← Back to projects
        </Link>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900">Overview</h2>
              <p className="mt-2 text-sm text-slate-600">
                {project.description ?? "No description provided."}
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-400">Budget</dt>
                  <dd className="font-medium text-slate-900">
                    {formatCurrency(project.budget)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Location</dt>
                  <dd className="font-medium text-slate-900">
                    {project.location ?? "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Start date</dt>
                  <dd className="font-medium text-slate-900">
                    {formatDate(project.startDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Target completion</dt>
                  <dd className="font-medium text-slate-900">
                    {formatDate(project.endDate)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Milestones
                </h2>
                <span className="text-xs text-slate-500">
                  {completed}/{project.milestones.length} complete
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <ul className="mt-4 space-y-2">
                {project.milestones.length === 0 ? (
                  <li className="text-sm text-slate-500">
                    No milestones recorded.
                  </li>
                ) : (
                  project.milestones.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center gap-3 rounded-lg border border-slate-100 px-3 py-2 text-sm"
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                          m.completed
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {m.completed ? "✓" : ""}
                      </span>
                      <span
                        className={
                          m.completed
                            ? "text-slate-500 line-through"
                            : "text-slate-800"
                        }
                      >
                        {m.title}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          <div>
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900">Client</h2>
              <p className="mt-2 font-medium text-slate-900">
                {project.client.name}
              </p>
              {project.client.contactName ? (
                <p className="text-sm text-slate-600">
                  {project.client.contactName}
                </p>
              ) : null}
              {project.client.email ? (
                <p className="text-sm text-slate-500">{project.client.email}</p>
              ) : null}
              {project.client.phone ? (
                <p className="text-sm text-slate-500">{project.client.phone}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
