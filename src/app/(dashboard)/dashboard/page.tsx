"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  FileText,
  BarChart3,
  Eye,
  Copy,
  Trash2,
  MoreVertical,
  ExternalLink,
  Pause,
  Play,
} from "lucide-react";

interface Form {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count: { responses: number };
}

export default function DashboardPage() {
  const router = useRouter();
  const [forms, setForms] = useState<Form[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  useEffect(() => {
    fetchForms();
  }, []);

  async function fetchForms() {
    const res = await fetch("/api/forms");
    const data = await res.json();
    setForms(data.forms || []);
    setLoading(false);
  }

  async function createForm() {
    setCreating(true);
    const res = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Untitled Form" }),
    });
    const data = await res.json();
    if (data.form) router.push(`/forms/${data.form.id}/edit`);
    setCreating(false);
  }

  async function duplicateForm(id: string) {
    await fetch(`/api/forms/${id}/duplicate`, { method: "POST" });
    fetchForms();
    setMenuOpen(null);
  }

  async function deleteForm(id: string) {
    if (!confirm("Are you sure you want to delete this form?")) return;
    await fetch(`/api/forms/${id}`, { method: "DELETE" });
    fetchForms();
    setMenuOpen(null);
  }

  async function toggleStatus(id: string, current: string) {
    const newStatus = current === "active" ? "paused" : "active";
    await fetch(`/api/forms/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchForms();
    setMenuOpen(null);
  }

  const statusColors: Record<string, string> = {
    active: "bg-green-100 text-green-700",
    paused: "bg-yellow-100 text-yellow-700",
    closed: "bg-gray-100 text-gray-600",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Forms</h1>
          <p className="text-gray-600 mt-1">Create and manage your forms</p>
        </div>
        <button onClick={createForm} className="btn-primary gap-2" disabled={creating}>
          <Plus className="w-4 h-4" />
          {creating ? "Creating..." : "New Form"}
        </button>
      </div>

      {forms.length === 0 ? (
        <div className="card p-12 text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No forms yet</h2>
          <p className="text-gray-600 mb-6">Create your first form to start collecting responses.</p>
          <button onClick={createForm} className="btn-primary gap-2" disabled={creating}>
            <Plus className="w-4 h-4" />
            Create your first form
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {forms.map((form) => (
            <div key={form.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <Link
                      href={`/forms/${form.id}/edit`}
                      className="text-lg font-semibold text-gray-900 hover:text-primary-600 truncate"
                    >
                      {form.title}
                    </Link>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[form.status] || statusColors.closed}`}>
                      {form.status}
                    </span>
                  </div>
                  {form.description && (
                    <p className="text-sm text-gray-600 mb-2 truncate">{form.description}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <BarChart3 className="w-3.5 h-3.5" />
                      {form._count.responses} responses
                    </span>
                    <span>Updated {new Date(form.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 ml-4">
                  <Link
                    href={`/forms/${form.id}/edit`}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    title="Edit"
                  >
                    <FileText className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/forms/${form.id}/responses`}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    title="Responses"
                  >
                    <BarChart3 className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/f/${form.slug}`}
                    target="_blank"
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpen(menuOpen === form.id ? null : form.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {menuOpen === form.id && (
                      <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/f/${form.slug}`);
                            setMenuOpen(null);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Copy Share Link
                        </button>
                        <button
                          onClick={() => toggleStatus(form.id, form.status)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          {form.status === "active" ? (
                            <>
                              <Pause className="w-4 h-4" />
                              Pause Form
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4" />
                              Activate Form
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => duplicateForm(form.id)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <Copy className="w-4 h-4" />
                          Duplicate
                        </button>
                        <hr className="my-1" />
                        <button
                          onClick={() => deleteForm(form.id)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
