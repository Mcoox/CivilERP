"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { PROJECT_STATUSES, statusMeta } from "@/lib/format";

type ClientOption = { id: string; name: string };

export default function NewProjectForm({
  clients,
}: {
  clients: ClientOption[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      setSubmitting(false);
      return;
    }

    const project = await res.json();
    router.push(`/projects/${project.id}`);
    router.refresh();
  }

  if (clients.length === 0) {
    return (
      <div className="max-w-2xl rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        You need at least one client before creating a project.{" "}
        <Link href="/clients/new" className="font-medium underline">
          Add a client
        </Link>
        .
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {error ? (
        <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Project name<span className="text-rose-500"> *</span>
        </span>
        <input
          name="name"
          required
          placeholder="e.g. Downtown Transit Hub"
          className="input"
        />
      </label>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Client<span className="text-rose-500"> *</span>
          </span>
          <select name="clientId" required className="input" defaultValue="">
            <option value="" disabled>
              Select a client…
            </option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Status
          </span>
          <select name="status" className="input" defaultValue="PLANNING">
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusMeta(s).label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Budget (USD)
          </span>
          <input
            name="budget"
            type="number"
            min="0"
            step="1000"
            placeholder="0"
            className="input"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Location
          </span>
          <input name="location" placeholder="City, State" className="input" />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Start date
          </span>
          <input name="startDate" type="date" className="input" />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700">
            Target completion
          </span>
          <input name="endDate" type="date" className="input" />
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-slate-700">
          Description
        </span>
        <textarea
          name="description"
          rows={3}
          placeholder="Scope of work…"
          className="input"
        />
      </label>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting ? "Creating…" : "Create project"}
        </button>
        <Link
          href="/projects"
          className="text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          Cancel
        </Link>
      </div>

      <style>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid rgb(203 213 225);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
          background: white;
        }
        .input:focus {
          border-color: rgb(37 99 235);
          box-shadow: 0 0 0 3px rgb(37 99 235 / 0.15);
        }
      `}</style>
    </form>
  );
}
