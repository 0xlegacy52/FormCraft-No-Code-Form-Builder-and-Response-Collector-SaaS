export const FIELD_TYPES = [
  { type: "short_text", label: "Short Text", icon: "Type" },
  { type: "long_text", label: "Long Text", icon: "AlignLeft" },
  { type: "email", label: "Email", icon: "Mail" },
  { type: "phone", label: "Phone", icon: "Phone" },
  { type: "url", label: "URL", icon: "Link" },
  { type: "number", label: "Number", icon: "Hash" },
  { type: "single_choice", label: "Single Choice", icon: "CircleDot" },
  { type: "multiple_choice", label: "Multiple Choice", icon: "CheckSquare" },
  { type: "dropdown", label: "Dropdown", icon: "ChevronDown" },
  { type: "date", label: "Date", icon: "Calendar" },
  { type: "time", label: "Time", icon: "Clock" },
  { type: "rating", label: "Rating", icon: "Star" },
  { type: "scale", label: "Scale", icon: "SlidersHorizontal" },
  { type: "yes_no", label: "Yes / No", icon: "ToggleLeft" },
  { type: "section", label: "Section Heading", icon: "Heading" },
  { type: "statement", label: "Statement", icon: "MessageSquare" },
] as const;

export type FieldType = (typeof FIELD_TYPES)[number]["type"];

export interface FieldConfig {
  placeholder?: string;
  options?: string[];
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
  scaleMin?: number;
  scaleMax?: number;
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
  regex?: string;
  conditionalLogic?: {
    showIf?: {
      fieldId: string;
      value: string;
    };
  };
}

export interface FormFieldData {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  position: number;
  config: FieldConfig;
}
