// Fields of the "New registration" form (first copied from the Google Form).
// Edit this list to add/remove questions: answers are stored in the ahbab.details
// JSON column, so no SQL change is needed.
export type Field = {
  key: string;
  label: string;
  type?: "text" | "tel" | "email" | "number" | "date" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  defaultToday?: boolean; // date fields: prefill with today, still editable
  offForm?: boolean; // no longer asked; answers saved earlier stay in the filters and exports
};

export const FIELDS: Field[] = [
  { key: "registered_on", label: "Registration date", type: "date", defaultToday: true },
  { key: "name", label: "Name", required: true },
  { key: "gender", label: "Gender", type: "select", options: ["Male", "Female"], offForm: true },
  { key: "age", label: "Age", type: "number" },
  { key: "phone", label: "Mobile Number", type: "tel", required: true },
  { key: "address", label: "Address", type: "textarea" },
  { key: "heard_from", label: "How did you hear about this course?" },
];

export const FORM_FIELDS = FIELDS.filter((f) => !f.offForm);

// Name, mobile number and address have their own place at the top of the form (app/ahbab/ContactFields.tsx).
// The other questions follow in the order above, with the registration date last, next to the events.
const CONTACT = ["name", "phone", "address"];
const others = FORM_FIELDS.filter((f) => !CONTACT.includes(f.key));
export const OTHER_FIELDS = [...others.filter((f) => f.key !== "registered_on"), ...others.filter((f) => f.key === "registered_on")];
