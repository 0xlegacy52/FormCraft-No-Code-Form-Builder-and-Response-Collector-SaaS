"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  BarChart3,
  Table,
  Eye,
  ChevronDown,
  ChevronUp,
  FileText,
  Clock,
  Users,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface Field {
  id: string;
  type: string;
  label: string;
  config: { options?: string[] };
}

interface ResponseValue {
  fieldId: string;
  value: string;
}

interface FormResponse {
  id: string;
  submittedAt: string;
  ipAddress: string;
  userAgent: string;
  duration: number | null;
  values: ResponseValue[];
}

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];

export default function ResponsesPage() {
  const params = useParams();
  const formId = params.id as string;

  const [fields, setFields] = useState<Field[]>([]);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [formTitle, setFormTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"analytics" | "table">("analytics");
  const [selectedResponse, setSelectedResponse] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/forms/${formId}/responses`)
      .then((r) => r.json())
      .then((data) => {
        setFields(data.form?.fields || []);
        setFormTitle(data.form?.title || "");
        setResponses(data.responses || []);
      })
      .finally(() => setLoading(false));
  }, [formId]);

  const stats = useMemo(() => {
    const total = responses.length;
    const durations = responses.filter((r) => r.duration).map((r) => r.duration!);
    const avgDuration = durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;
    const responsesOverTime: Record<string, number> = {};
    responses.forEach((r) => {
      const date = new Date(r.submittedAt).toLocaleDateString();
      responsesOverTime[date] = (responsesOverTime[date] || 0) + 1;
    });
    return {
      total,
      avgDuration,
      responsesOverTime: Object.entries(responsesOverTime).map(([date, count]) => ({ date, count })),
    };
  }, [responses]);

  function getFieldAnalytics(field: Field) {
    const fieldValues = responses.flatMap((r) => r.values.filter((v) => v.fieldId === field.id).map((v) => v.value)).filter(Boolean);

    if (["single_choice", "multiple_choice", "dropdown", "yes_no"].includes(field.type)) {
      const counts: Record<string, number> = {};
      fieldValues.forEach((v) => {
        const parts = v.includes("|||") ? v.split("|||") : [v];
        parts.forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }

    if (["rating", "scale", "number"].includes(field.type)) {
      const nums = fieldValues.map(Number).filter((n) => !isNaN(n));
      if (nums.length === 0) return null;
      return {
        avg: (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1),
        min: Math.min(...nums),
        max: Math.max(...nums),
        median: nums.sort((a, b) => a - b)[Math.floor(nums.length / 2)],
        distribution: (() => {
          const dist: Record<string, number> = {};
          nums.forEach((n) => { dist[String(n)] = (dist[String(n)] || 0) + 1; });
          return Object.entries(dist)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([name, value]) => ({ name, value }));
        })(),
      };
    }

    return { values: fieldValues };
  }

  function exportCSV() {
    const inputFields = fields.filter((f) => !["section", "statement"].includes(f.type));
    const headers = ["Submitted At", "IP Address", "Duration (s)", ...inputFields.map((f) => f.label)];
    const rows = responses.map((r) => [
      new Date(r.submittedAt).toLocaleString(),
      r.ipAddress || "",
      r.duration ? String(r.duration) : "",
      ...inputFields.map((f) => {
        const val = r.values.find((v) => v.fieldId === f.id);
        return val?.value?.replace(/\|\|\|/g, ", ") || "";
      }),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${formTitle || "responses"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const inputFields = fields.filter((f) => !["section", "statement"].includes(f.type));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href={`/forms/${formId}/edit`} className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{formTitle}</h1>
            <p className="text-gray-600">Responses & Analytics</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setView("analytics")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                view === "analytics" ? "bg-white shadow-sm text-gray-900" : "text-gray-600"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Analytics
            </button>
            <button
              onClick={() => setView("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                view === "table" ? "bg-white shadow-sm text-gray-900" : "text-gray-600"
              }`}
            >
              <Table className="w-4 h-4" />
              Table
            </button>
          </div>
          <button onClick={exportCSV} className="btn-secondary gap-2">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-600">Total Responses</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {stats.avgDuration > 0 ? `${Math.floor(stats.avgDuration / 60)}m ${stats.avgDuration % 60}s` : "N/A"}
              </p>
              <p className="text-sm text-gray-600">Avg. Completion Time</p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{inputFields.length}</p>
              <p className="text-sm text-gray-600">Questions</p>
            </div>
          </div>
        </div>
      </div>

      {stats.responsesOverTime.length > 1 && view === "analytics" && (
        <div className="card p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Responses Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={stats.responsesOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {view === "analytics" ? (
        <div className="space-y-6">
          {inputFields.map((field) => {
            const analytics = getFieldAnalytics(field);
            if (!analytics) return null;

            return (
              <div key={field.id} className="card p-6">
                <h3 className="font-semibold text-gray-900 mb-4">{field.label}</h3>

                {Array.isArray(analytics) && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={analytics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie data={analytics} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                          {analytics.map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {"avg" in analytics && (
                  <div>
                    <div className="grid grid-cols-4 gap-4 mb-4">
                      {[
                        { label: "Average", value: analytics.avg },
                        { label: "Min", value: analytics.min },
                        { label: "Max", value: analytics.max },
                        { label: "Median", value: analytics.median },
                      ].map((s) => (
                        <div key={s.label} className="bg-gray-50 rounded-lg p-3 text-center">
                          <p className="text-xl font-bold text-gray-900">{s.value}</p>
                          <p className="text-xs text-gray-600">{s.label}</p>
                        </div>
                      ))}
                    </div>
                    {analytics.distribution && (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={analytics.distribution}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                )}

                {"values" in analytics && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {analytics.values.map((v, i) => (
                      <div key={i} className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
                        {v}
                      </div>
                    ))}
                    {analytics.values.length === 0 && (
                      <p className="text-sm text-gray-500">No responses yet</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card overflow-hidden">
          {responses.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">No responses yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 font-medium text-gray-700">#</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-700">Submitted</th>
                    {inputFields.map((f) => (
                      <th key={f.id} className="text-left px-4 py-3 font-medium text-gray-700 max-w-[200px] truncate">
                        {f.label}
                      </th>
                    ))}
                    <th className="text-left px-4 py-3 font-medium text-gray-700">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {responses.map((r, i) => (
                    <tr
                      key={r.id}
                      className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                      onClick={() => setSelectedResponse(selectedResponse === r.id ? null : r.id)}
                    >
                      <td className="px-4 py-3 text-gray-500">{i + 1}</td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {new Date(r.submittedAt).toLocaleString()}
                      </td>
                      {inputFields.map((f) => {
                        const val = r.values.find((v) => v.fieldId === f.id);
                        return (
                          <td key={f.id} className="px-4 py-3 text-gray-700 max-w-[200px] truncate">
                            {val?.value?.replace(/\|\|\|/g, ", ") || "-"}
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 text-gray-500">
                        {r.duration ? `${r.duration}s` : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
