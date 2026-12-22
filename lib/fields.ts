// Fields of the "New registration" form (copied from the Google Form).
// Edit this list to add/remove questions: answers are stored in the ahbab.details
// JSON column, so no SQL change is needed.
export type Field = {
  key: string;
  label: string;
  type?: "text" | "tel" | "email" | "number" | "date" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  defaultToday?: boolean; // date fields: prefill with today, still editable
};

export const FIELDS: Field[] = [
  { key: "registered_on", label: "Registration date", type: "date", defaultToday: true, required: true },
  { key: "name", label: "Name", required: true },
  { key: "gender", label: "Gender", type: "select", options: ["Male", "Female"], required: true },
  { key: "age", label: "Age", type: "number", required: true },
  { key: "phone", label: "Whatsapp Number", type: "tel", required: true },
  { key: "address", label: "Address", type: "textarea", required: true },
  { key: "heard_from", label: "How did you hear about this course?", required: true },
];
