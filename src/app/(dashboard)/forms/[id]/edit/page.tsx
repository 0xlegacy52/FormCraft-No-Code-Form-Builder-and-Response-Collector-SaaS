"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Plus,
  Trash2,
  Settings,
  Eye,
  Save,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Copy,
  BarChart3,
  Type,
  AlignLeft,
  Mail,
  Phone,
  Link as LinkIcon,
  Hash,
  CircleDot,
  CheckSquare,
  Calendar,
  Clock,
  Star,
  SlidersHorizontal,
  ToggleLeft,
  Heading,
  MessageSquare,
} from "lucide-react";
import { FIELD_TYPES, type FieldType, type FieldConfig, type FormFieldData } from "@/lib/field-types";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Type, AlignLeft, Mail, Phone, Link: LinkIcon, Hash, CircleDot,
  CheckSquare, ChevronDown, Calendar, Clock, Star,
  SlidersHorizontal, ToggleLeft, Heading, MessageSquare,
};

function SortableField({
  field,
  isSelected,
  onSelect,
  onDelete,
}: {
  field: FormFieldData;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: field.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const fieldType = FIELD_TYPES.find((t) => t.type === field.type);
  const Icon = fieldType ? iconMap[fieldType.icon] : Type;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card p-4 cursor-pointer transition-all ${
        isSelected ? "ring-2 ring-primary-500 border-primary-300" : "hover:border-gray-300"
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center gap-3">
        <button {...attributes} {...listeners} className="cursor-grab text-gray-400 hover:text-gray-600">
          <GripVertical className="w-4 h-4" />
        </button>
        {Icon && <Icon className="w-4 h-4 text-gray-500" />}
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-gray-900 truncate block">
            {field.label || "Untitled field"}
          </span>
          <span className="text-xs text-gray-500">{fieldType?.label || field.type}</span>
        </div>
        {field.required && (
          <span className="text-xs text-red-500 font-medium">Required</span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1 text-gray-400 hover:text-red-500 rounded"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function FieldSettingsPanel({
  field,
  allFields,
  onChange,
}: {
  field: FormFieldData;
  allFields: FormFieldData[];
  onChange: (updates: Partial<FormFieldData>) => void;
}) {
  const config = field.config || {};
  const hasOptions = ["single_choice", "multiple_choice", "dropdown"].includes(field.type);
  const hasMinMax = ["number"].includes(field.type);
  const hasScale = ["scale"].includes(field.type);
  const isInput = !["section", "statement"].includes(field.type);
  const otherFields = allFields.filter((f) => f.id !== field.id && !["section", "statement"].includes(f.type));

  function updateConfig(updates: Partial<FieldConfig>) {
    onChange({ config: { ...config, ...updates } });
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
        <input
          type="text"
          className="input-field"
          value={field.label}
          onChange={(e) => onChange({ label: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Field Type</label>
        <select
          className="input-field"
          value={field.type}
          onChange={(e) => onChange({ type: e.target.value as FieldType })}
        >
          {FIELD_TYPES.map((t) => (
            <option key={t.type} value={t.type}>{t.label}</option>
          ))}
        </select>
      </div>

      {isInput && (
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">Required</label>
          <button
            onClick={() => onChange({ required: !field.required })}
            className={`relative w-10 h-6 rounded-full transition-colors ${
              field.required ? "bg-primary-600" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                field.required ? "translate-x-4" : ""
              }`}
            />
          </button>
        </div>
      )}

      {isInput && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Placeholder</label>
          <input
            type="text"
            className="input-field"
            value={config.placeholder || ""}
            onChange={(e) => updateConfig({ placeholder: e.target.value })}
          />
        </div>
      )}

      {hasOptions && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
          <div className="space-y-2">
            {(config.options || ["Option 1", "Option 2"]).map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="text"
                  className="input-field"
                  value={opt}
                  onChange={(e) => {
                    const newOpts = [...(config.options || ["Option 1", "Option 2"])];
                    newOpts[i] = e.target.value;
                    updateConfig({ options: newOpts });
                  }}
                />
                <button
                  onClick={() => {
                    const newOpts = (config.options || ["Option 1", "Option 2"]).filter((_, j) => j !== i);
                    updateConfig({ options: newOpts });
                  }}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              onClick={() => updateConfig({ options: [...(config.options || ["Option 1", "Option 2"]), `Option ${(config.options?.length || 2) + 1}`] })}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              + Add option
            </button>
          </div>
        </div>
      )}

      {hasMinMax && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min Value</label>
            <input
              type="number"
              className="input-field"
              value={config.minValue ?? ""}
              onChange={(e) => updateConfig({ minValue: e.target.value ? Number(e.target.value) : undefined })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Value</label>
            <input
              type="number"
              className="input-field"
              value={config.maxValue ?? ""}
              onChange={(e) => updateConfig({ maxValue: e.target.value ? Number(e.target.value) : undefined })}
            />
          </div>
        </div>
      )}

      {hasScale && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scale Min</label>
              <input
                type="number"
                className="input-field"
                value={config.scaleMin ?? 1}
                onChange={(e) => updateConfig({ scaleMin: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scale Max</label>
              <input
                type="number"
                className="input-field"
                value={config.scaleMax ?? 10}
                onChange={(e) => updateConfig({ scaleMax: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Label</label>
              <input
                type="text"
                className="input-field"
                value={config.scaleMinLabel ?? ""}
                onChange={(e) => updateConfig({ scaleMinLabel: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Label</label>
              <input
                type="text"
                className="input-field"
                value={config.scaleMaxLabel ?? ""}
                onChange={(e) => updateConfig({ scaleMaxLabel: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {isInput && otherFields.length > 0 && (
        <div className="border-t pt-4 mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Conditional Logic</label>
          <div className="space-y-2">
            <select
              className="input-field"
              value={config.conditionalLogic?.showIf?.fieldId || ""}
              onChange={(e) => {
                if (!e.target.value) {
                  updateConfig({ conditionalLogic: undefined });
                } else {
                  updateConfig({
                    conditionalLogic: {
                      showIf: {
                        fieldId: e.target.value,
                        value: config.conditionalLogic?.showIf?.value || "",
                      },
                    },
                  });
                }
              }}
            >
              <option value="">Always show</option>
              {otherFields.map((f) => (
                <option key={f.id} value={f.id}>Show if &quot;{f.label}&quot; equals...</option>
              ))}
            </select>
            {config.conditionalLogic?.showIf?.fieldId && (
              <input
                type="text"
                className="input-field"
                placeholder="Expected value"
                value={config.conditionalLogic.showIf.value || ""}
                onChange={(e) =>
                  updateConfig({
                    conditionalLogic: {
                      showIf: {
                        fieldId: config.conditionalLogic!.showIf!.fieldId,
                        value: e.target.value,
                      },
                    },
                  })
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function FormEditPage() {
  const params = useParams();
  const router = useRouter();
  const formId = params.id as string;

  const [form, setForm] = useState<{ title: string; description: string; slug: string; thankYouMessage: string; status: string; displayMode: string } | null>(null);
  const [fields, setFields] = useState<FormFieldData[]>([]);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/forms/${formId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.form) {
          setForm({
            title: data.form.title,
            description: data.form.description || "",
            slug: data.form.slug,
            thankYouMessage: data.form.thankYouMessage,
            status: data.form.status,
            displayMode: data.form.displayMode,
          });
          setFields(
            data.form.fields.map((f: FormFieldData) => ({
              id: f.id,
              type: f.type,
              label: f.label,
              required: f.required,
              position: f.position,
              config: f.config || {},
            }))
          );
        }
      })
      .finally(() => setLoading(false));
  }, [formId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setFields((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex).map((f, i) => ({ ...f, position: i }));
      });
    }
  }

  function addField(type: FieldType) {
    const fieldType = FIELD_TYPES.find((t) => t.type === type);
    const newField: FormFieldData = {
      id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type,
      label: fieldType?.label || "New Field",
      required: false,
      position: fields.length,
      config: ["single_choice", "multiple_choice", "dropdown"].includes(type)
        ? { options: ["Option 1", "Option 2", "Option 3"] }
        : type === "scale"
        ? { scaleMin: 1, scaleMax: 10 }
        : {},
    };
    setFields([...fields, newField]);
    setSelectedField(newField.id);
  }

  function updateField(id: string, updates: Partial<FormFieldData>) {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  }

  function deleteField(id: string) {
    setFields((prev) => prev.filter((f) => f.id !== id).map((f, i) => ({ ...f, position: i })));
    if (selectedField === id) setSelectedField(null);
  }

  const saveForm = useCallback(async () => {
    if (!form) return;
    setSaving(true);
    try {
      await fetch(`/api/forms/${formId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          thankYouMessage: form.thankYouMessage,
          displayMode: form.displayMode,
        }),
      });
      await fetch(`/api/forms/${formId}/fields`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: fields.map((f, i) => ({ ...f, position: i })) }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }, [form, fields, formId]);

  const selected = fields.find((f) => f.id === selectedField);

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col">
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <input
            type="text"
            className="text-xl font-bold text-gray-900 bg-transparent border-none focus:outline-none focus:ring-0 p-0"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/forms/${formId}/responses`}
            className="btn-secondary gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Responses
          </Link>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`btn-secondary gap-2 ${showSettings ? "bg-gray-100" : ""}`}
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
          <Link href={`/f/${form.slug}`} target="_blank" className="btn-secondary gap-2">
            <Eye className="w-4 h-4" />
            Preview
          </Link>
          <button onClick={saveForm} className="btn-primary gap-2" disabled={saving}>
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : saved ? "Saved!" : "Save"}
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="card p-6 mb-4">
          <h3 className="font-semibold text-gray-900 mb-4">Form Settings</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                className="input-field"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Thank You Message</label>
              <textarea
                className="input-field"
                rows={3}
                value={form.thankYouMessage}
                onChange={(e) => setForm({ ...form, thankYouMessage: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Mode</label>
              <select
                className="input-field"
                value={form.displayMode}
                onChange={(e) => setForm({ ...form, displayMode: e.target.value })}
              >
                <option value="all">All questions at once</option>
                <option value="one">One question at a time</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Share Link</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  className="input-field"
                  readOnly
                  value={typeof window !== "undefined" ? `${window.location.origin}/f/${form.slug}` : `/f/${form.slug}`}
                />
                <button
                  onClick={() => navigator.clipboard.writeText(`${window.location.origin}/f/${form.slug}`)}
                  className="btn-secondary p-2.5"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex gap-4">
        <div className="w-64 flex-shrink-0">
          <div className="card p-4 sticky top-20">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Add Fields</h3>
            <div className="space-y-1 max-h-[60vh] overflow-y-auto">
              {FIELD_TYPES.map((ft) => {
                const Icon = iconMap[ft.icon] || Type;
                return (
                  <button
                    key={ft.type}
                    onClick={() => addField(ft.type as FieldType)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-700 rounded-lg transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    {ft.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          {fields.length === 0 ? (
            <div className="card p-12 text-center">
              <Plus className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No fields yet</h3>
              <p className="text-gray-600">Click a field type on the left to add it to your form.</p>
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {fields.map((field) => (
                    <SortableField
                      key={field.id}
                      field={field}
                      isSelected={selectedField === field.id}
                      onSelect={() => setSelectedField(field.id === selectedField ? null : field.id)}
                      onDelete={() => deleteField(field.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}
        </div>

        <div className="w-80 flex-shrink-0">
          {selected ? (
            <div className="card p-4 sticky top-20">
              <h3 className="font-semibold text-gray-900 mb-4 text-sm">Field Settings</h3>
              <FieldSettingsPanel
                field={selected}
                allFields={fields}
                onChange={(updates) => updateField(selected.id, updates)}
              />
            </div>
          ) : (
            <div className="card p-6 text-center text-gray-500 text-sm">
              Select a field to edit its settings
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
