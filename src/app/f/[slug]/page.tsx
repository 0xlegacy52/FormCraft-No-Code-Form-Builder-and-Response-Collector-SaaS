"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FileText, Star, ChevronRight, ChevronLeft, Send } from "lucide-react";

interface FormField {
  id: string;
  type: string;
  label: string;
  required: boolean;
  position: number;
  config: {
    placeholder?: string;
    options?: string[];
    minValue?: number;
    maxValue?: number;
    scaleMin?: number;
    scaleMax?: number;
    scaleMinLabel?: string;
    scaleMaxLabel?: string;
    conditionalLogic?: {
      showIf?: { fieldId: string; value: string };
    };
  };
}

interface FormData {
  id: string;
  title: string;
  description: string | null;
  displayMode: string;
  fields: FormField[];
}

function RenderField({
  field,
  value,
  onChange,
}: {
  field: FormField;
  value: string;
  onChange: (val: string) => void;
}) {
  const config = field.config || {};

  switch (field.type) {
    case "short_text":
      return (
        <input
          type="text"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder={config.placeholder || "Type your answer here..."}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "long_text":
      return (
        <textarea
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder={config.placeholder || "Type your answer here..."}
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "email":
      return (
        <input
          type="email"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder={config.placeholder || "name@example.com"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "phone":
      return (
        <input
          type="tel"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder={config.placeholder || "+1 (555) 000-0000"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "url":
      return (
        <input
          type="url"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder={config.placeholder || "https://"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "number":
      return (
        <input
          type="number"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder={config.placeholder || "0"}
          min={config.minValue}
          max={config.maxValue}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "single_choice":
      return (
        <div className="space-y-2">
          {(config.options || []).map((opt, i) => (
            <label
              key={i}
              className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${
                value === opt
                  ? "border-primary-500 bg-primary-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  value === opt ? "border-primary-500" : "border-gray-300"
                }`}
              >
                {value === opt && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
              </div>
              <span className="text-base">{opt}</span>
            </label>
          ))}
        </div>
      );
    case "multiple_choice": {
      const selected = value ? value.split("|||") : [];
      return (
        <div className="space-y-2">
          {(config.options || []).map((opt, i) => {
            const checked = selected.includes(opt);
            return (
              <label
                key={i}
                className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition-all ${
                  checked
                    ? "border-primary-500 bg-primary-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                    checked ? "border-primary-500 bg-primary-500" : "border-gray-300"
                  }`}
                >
                  {checked && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-base">{opt}</span>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={checked}
                  onChange={() => {
                    const newSelected = checked
                      ? selected.filter((s) => s !== opt)
                      : [...selected, opt];
                    onChange(newSelected.join("|||"));
                  }}
                />
              </label>
            );
          })}
        </div>
      );
    }
    case "dropdown":
      return (
        <select
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select an option...</option>
          {(config.options || []).map((opt, i) => (
            <option key={i} value={opt}>{opt}</option>
          ))}
        </select>
      );
    case "date":
      return (
        <input
          type="date"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "time":
      return (
        <input
          type="time"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case "rating": {
      const rating = parseInt(value) || 0;
      return (
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange(String(star))}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={`w-10 h-10 ${
                  star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                }`}
              />
            </button>
          ))}
        </div>
      );
    }
    case "scale": {
      const min = config.scaleMin ?? 1;
      const max = config.scaleMax ?? 10;
      const nums = Array.from({ length: max - min + 1 }, (_, i) => min + i);
      return (
        <div>
          <div className="flex flex-wrap gap-2">
            {nums.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onChange(String(n))}
                className={`w-12 h-12 rounded-xl border-2 font-medium text-base transition-all ${
                  value === String(n)
                    ? "border-primary-500 bg-primary-500 text-white"
                    : "border-gray-200 hover:border-gray-300 text-gray-700"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          {(config.scaleMinLabel || config.scaleMaxLabel) && (
            <div className="flex justify-between mt-2 text-sm text-gray-500">
              <span>{config.scaleMinLabel}</span>
              <span>{config.scaleMaxLabel}</span>
            </div>
          )}
        </div>
      );
    }
    case "yes_no":
      return (
        <div className="flex gap-3">
          {["Yes", "No"].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`flex-1 py-4 rounded-xl border-2 font-medium text-lg transition-all ${
                value === opt
                  ? "border-primary-500 bg-primary-50 text-primary-700"
                  : "border-gray-200 hover:border-gray-300 text-gray-700"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      );
    case "section":
      return <hr className="border-gray-200" />;
    case "statement":
      return null;
    default:
      return (
        <input
          type="text"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}

export default function PublicFormPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [form, setForm] = useState<FormData | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [startTime] = useState(Date.now());

  useEffect(() => {
    fetch(`/api/public/${slug}`)
      .then((r) => {
        if (!r.ok) return r.json().then((d) => { throw new Error(d.error); });
        return r.json();
      })
      .then((d) => setForm(d.form))
      .catch((e) => setFormError(e.message));
  }, [slug]);

  if (formError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50">
        <div className="text-center">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Form Unavailable</h1>
          <p className="text-gray-600">{formError}</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const visibleFields = form.fields.filter((field) => {
    if (!field.config?.conditionalLogic?.showIf) return true;
    const { fieldId, value } = field.config.conditionalLogic.showIf;
    return values[fieldId] === value;
  });

  const inputFields = visibleFields.filter((f) => !["section", "statement"].includes(f.type));

  function validate(): boolean {
    for (const field of inputFields) {
      if (field.required && !values[field.id]) {
        setError(`"${field.label}" is required`);
        return false;
      }
    }
    setError("");
    return true;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/${slug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          values,
          duration: Math.round((Date.now() - startTime) / 1000),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Submission failed");
        return;
      }
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        router.push(`/f/${slug}/thank-you?msg=${encodeURIComponent(data.thankYouMessage || "Thank you!")}`);
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  const isOneAtATime = form.displayMode === "one";
  const currentField = isOneAtATime ? visibleFields[currentStep] : null;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="card p-8 mb-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{form.title}</h1>
          {form.description && <p className="text-gray-600 text-lg">{form.description}</p>}
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}

        {isOneAtATime && currentField ? (
          <div className="card p-8">
            <div className="mb-2 text-sm text-gray-500">
              Question {currentStep + 1} of {visibleFields.length}
            </div>
            <div className="mb-6">
              <div className="w-full bg-gray-200 rounded-full h-1.5 mb-6">
                <div
                  className="bg-primary-600 h-1.5 rounded-full transition-all"
                  style={{ width: `${((currentStep + 1) / visibleFields.length) * 100}%` }}
                />
              </div>
              {currentField.type !== "section" && (
                <h2 className="text-xl font-semibold text-gray-900 mb-1">
                  {currentField.label}
                  {currentField.required && <span className="text-red-500 ml-1">*</span>}
                </h2>
              )}
              {currentField.type === "section" && (
                <h2 className="text-2xl font-bold text-gray-900">{currentField.label}</h2>
              )}
              {currentField.type === "statement" && (
                <p className="text-lg text-gray-700">{currentField.label}</p>
              )}
            </div>
            {!["section", "statement"].includes(currentField.type) && (
              <div className="mb-8">
                <RenderField
                  field={currentField}
                  value={values[currentField.id] || ""}
                  onChange={(val) => setValues({ ...values, [currentField.id]: val })}
                />
              </div>
            )}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                className="btn-secondary gap-1"
                disabled={currentStep === 0}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              {currentStep < visibleFields.length - 1 ? (
                <button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="btn-primary gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button onClick={handleSubmit} className="btn-primary gap-2" disabled={submitting}>
                  <Send className="w-4 h-4" />
                  {submitting ? "Submitting..." : "Submit"}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="card p-8">
            <div className="space-y-8">
              {visibleFields.map((field) => (
                <div key={field.id}>
                  {field.type === "section" ? (
                    <div className="pt-4">
                      <h2 className="text-xl font-bold text-gray-900 mb-1">{field.label}</h2>
                      <hr className="border-gray-200 mt-2" />
                    </div>
                  ) : field.type === "statement" ? (
                    <p className="text-lg text-gray-700">{field.label}</p>
                  ) : (
                    <div>
                      <label className="block text-base font-medium text-gray-900 mb-2">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <RenderField
                        field={field}
                        value={values[field.id] || ""}
                        onChange={(val) => setValues({ ...values, [field.id]: val })}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-8">
              <button onClick={handleSubmit} className="btn-primary gap-2 w-full py-3 text-base" disabled={submitting}>
                <Send className="w-5 h-5" />
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        )}

        <div className="text-center mt-6 text-sm text-gray-400">
          Powered by <span className="font-medium">FormCraft</span>
        </div>
      </div>
    </div>
  );
}
