"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui";

export default function NewClientPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    const res = await fetch("/api/clients", {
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

    router.push("/clients");
    router.refresh();
  }

  return (
    <div>
      <PageHeader title="New Client" subtitle="Add an organization to your CRM." />
      <div className="p-6">
        <Link
          href="/clients"
          className="text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          ← Back to clients
        </Link>
        <form
          onSubmit={handleSubmit}
          className="mt-4 max-w-2xl space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          {error ? (
            <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}
          <Field label="Client name" required>
            <input
              name="name"
              required
              placeholder="e.g. Riverside County Public Works"
              className="input"
            />
          </Field>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Contact name">
              <input name="contactName" placeholder="Jane Doe" className="input" />
            </Field>
            <Field label="Email">
              <input
                name="email"
                type="email"
                placeholder="jane@example.com"
                className="input"
              />
            </Field>
            <Field label="Phone">
              <input name="phone" placeholder="+1 (555) 000-0000" className="input" />
            </Field>
            <Field label="Address">
              <input name="address" placeholder="City, State" className="input" />
            </Field>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? "Saving…" : "Save client"}
            </button>
            <Link
              href="/clients"
              className="text-sm font-medium text-slate-500 hover:text-slate-700"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
      <style>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid rgb(203 213 225);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus {
          border-color: rgb(37 99 235);
          box-shadow: 0 0 0 3px rgb(37 99 235 / 0.15);
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      {children}
    </label>
  );
}
