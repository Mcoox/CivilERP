import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, PrimaryLink } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { projects: true } } },
  });

  return (
    <div>
      <PageHeader
        title="Clients"
        subtitle={`${clients.length} client${clients.length === 1 ? "" : "s"}`}
        action={<PrimaryLink href="/clients/new">+ New Client</PrimaryLink>}
      />
      <div className="p-6">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {clients.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              No clients yet.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Contact</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Projects</th>
                  <th className="px-5 py-3 font-medium">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {c.name}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {c.contactName ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {c.email ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {c.phone ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {c._count.projects}
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {formatDate(c.createdAt)}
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
