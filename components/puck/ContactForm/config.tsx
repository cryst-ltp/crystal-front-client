"use client";

/**
 * Contact Form Puck Component — Modern UI (High-contrast redesign)
 * - Submit form data to API (POST /contact/)
 * - Uses RTK Query mutation
 * - Full field-level validation with touched state
 */

import { useCreateContactMutation } from "@/lib/redux/api/contactApi";
import { ComponentConfig } from "@measured/puck";
import { useMemo, useRef, useState } from "react";
import { Send } from "lucide-react";
import { headingTagField, resolveHeadingTag, type HeadingTag } from "@/components/puck/shared/headingTag";
import { useFormTracking } from "@/lib/analytics/hooks";

const CONTACT_FORM = { form_id: "contact_general", form_name: "Contact form", form_type: "contact" } as const;

/* ─────────────────────────── TYPES ─────────────────────────── */

export interface ContactInfo {
  phone?: string;
  email?: string;
}

export interface ContactFormField {
  type: "text" | "email" | "tel" | "textarea";
  name: string;
  label: string;
  required?: boolean;
}

export interface ContactFormProps {
  title?: string;
  titleTag?: HeadingTag;
  description?: string;
  contactInfo?: ContactInfo;
  formFields?: ContactFormField[];
  submitText?: string;
}

/* ─────────────────────────── DEFAULTS ─────────────────────────── */

const defaultFields: ContactFormField[] = [
  { type: "text", name: "fullName", label: "Full Name", required: true },
  { type: "email", name: "email", label: "Email", required: true },
  { type: "tel", name: "tel", label: "Phone", required: true },
  { type: "textarea", name: "comment", label: "Message", required: true },
];

/* ─────────────────────────── VALIDATION ─────────────────────────── */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-().]{7,20}$/;

function validateField(field: ContactFormField, value: string): string | undefined {
  const trimmed = value.trim();

  if (field.required && !trimmed) {
    return `${field.label} is required.`;
  }

  if (trimmed) {
    if (field.type === "email" && !EMAIL_REGEX.test(trimmed)) {
      return "Please enter a valid email address.";
    }
    if (field.type === "tel" && !PHONE_REGEX.test(trimmed)) {
      return "Please enter a valid phone number.";
    }
    if (field.type === "text" && trimmed.length < 2) {
      return `${field.label} must be at least 2 characters.`;
    }
    if (field.type === "textarea" && trimmed.length < 10) {
      return `${field.label} must be at least 10 characters.`;
    }
  }

  return undefined;
}

function validateAll(
  fields: ContactFormField[],
  formData: Record<string, string>
): Record<string, string> {
  const errors: Record<string, string> = {};
  fields.forEach((field) => {
    const err = validateField(field, formData[field.name] ?? "");
    if (err) errors[field.name] = err;
  });
  return errors;
}

/* ─────────────────────────── PUCK CONFIG ─────────────────────────── */

export const ContactFormConfig: ComponentConfig<ContactFormProps> = {
  label: "Contact Form",
  fields: {
    title: { type: "text", label: "Title" },
    titleTag: headingTagField,
    description: { type: "textarea", label: "Description" },
  },
  defaultProps: {
    title: "Let's talk",
    titleTag: "h2",
    description:
      "We'd love to hear from you. Send us a message and we'll respond as soon as possible.",
    formFields: defaultFields,
    submitText: "Send message",
    contactInfo: {
      phone: "0123 456 789",
      email: "info@example.com",
    },
  },
  render: (props) => <ContactFormBlock {...props} />,
};

/* ─────────────────────────── COMPONENT ─────────────────────────── */

function ContactFormBlock({
  title,
  titleTag,
  description,
  contactInfo,
  formFields,
  submitText = "Send message",
}: ContactFormProps) {
  const TitleEl = resolveHeadingTag(titleTag);
  const fields = useMemo(
    () => (formFields?.length ? formFields : defaultFields),
    [formFields]
  );

  const initialValues = useMemo(() => {
    const obj: Record<string, string> = {};
    fields.forEach((f) => (obj[f.name] = ""));
    return obj;
  }, [fields]);

  const initialTouched = useMemo(() => {
    const obj: Record<string, boolean> = {};
    fields.forEach((f) => (obj[f.name] = false));
    return obj;
  }, [fields]);

  const [formData, setFormData] = useState<Record<string, string>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>(initialTouched);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [createContact, { isLoading }] = useCreateContactMutation();
  const {
    viewRef: formViewRef,
    start: trackStart,
    submit: trackSubmit,
    success: trackSuccess,
    error: trackError,
  } = useFormTracking<HTMLElement>(CONTACT_FORM);

  const handleChange = (name: string, value: string) => {
    trackStart();
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    // Live-clear error once the field becomes valid (only after first blur)
    if (touched[name]) {
      const field = fields.find((f) => f.name === name)!;
      const err = validateField(field, value);
      setErrors((prev) => ({ ...prev, [name]: err ?? "" }));
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const field = fields.find((f) => f.name === name)!;
    const err = validateField(field, formData[name] ?? "");
    setErrors((prev) => ({ ...prev, [name]: err ?? "" }));
  };

  const handleSubmit = async () => {
    // Mark every field touched
    const allTouched: Record<string, boolean> = {};
    fields.forEach((f) => (allTouched[f.name] = true));
    setTouched(allTouched);

    const validationErrors = validateAll(fields, formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      trackError("validation");
      return;
    }

    setApiError(null);
    trackSubmit();

    try {
      await createContact({
        type: "general",
        name: formData.fullName?.trim() ?? "",
        phone: formData.tel?.trim() ?? "",
        email: formData.email?.trim() ?? "",
        message: formData.comment?.trim() ?? "",
      }).unwrap();

      trackSuccess();
      setFormData(initialValues);
      setErrors({});
      setTouched(initialTouched);
      setSuccess(true);
      if (successTimer.current) clearTimeout(successTimer.current);
      successTimer.current = setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      trackError("api");
      const msg =
        err?.data?.message ||
        err?.data?.detail ||
        "Failed to send message. Please try again.";
      setApiError(msg);
    }
  };

  const topRowFields = fields.slice(0, 2);
  const restFields = fields.slice(2);

  return (
    <section ref={formViewRef} className="py-10 px-4">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-[3fr_1px_2fr] border border-black/10 rounded-2xl overflow-hidden bg-white shadow-sm">

        {/* ════ LEFT — FORM ════ */}
        <div className="flex flex-col gap-4 p-8 md:p-10">
          <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-gray-700">
            Get in touch
          </p>

          <TitleEl className="text-[2rem] font-bold leading-tight text-black">
            {title}
          </TitleEl>

          <p className="text-sm text-gray-700 leading-relaxed">{description}</p>

          {/* API error banner */}
          {apiError && (
            <div
              role="alert"
              className="flex items-center gap-2 bg-red-50 text-red-800 border border-red-200 rounded-lg px-3.5 py-2.5 text-[13px] font-semibold"
            >
              <WarningIcon />
              {apiError}
            </div>
          )}

          {/* top row — 2 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topRowFields.map((field) => (
              <Field
                key={field.name}
                field={field}
                value={formData[field.name] ?? ""}
                error={touched[field.name] ? errors[field.name] : undefined}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            ))}
          </div>

          {/* remaining fields */}
          {restFields.map((field) => (
            <Field
              key={field.name}
              field={field}
              value={formData[field.name] ?? ""}
              error={touched[field.name] ? errors[field.name] : undefined}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          ))}

          {/* submit */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading}
            className="mt-1 flex items-center justify-center gap-2 w-full py-3 px-5 rounded-lg bg-blue-900 text-white text-sm font-semibold tracking-wide hover:bg-blue-800 active:scale-[0.99] transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          >
            {isLoading ? <SpinnerIcon /> : <Send size={15} strokeWidth={2} />}
            {isLoading ? "Sending…" : submitText}
          </button>

          {/* success banner */}
          {success && (
            <div className="flex items-center gap-2.5 bg-green-50 text-green-800 border border-green-200 rounded-lg px-3.5 py-2.5 text-[13px] font-semibold">
              <CheckIcon />
              Message sent — we'll be in touch soon.
            </div>
          )}
        </div>

        {/* ════ DIVIDER ════ */}
        <div className="hidden md:block bg-black/[0.08]" />

        {/* ════ RIGHT — CONTACT INFO ════ */}
        <div className="p-8 md:p-10 bg-gray-50">
          <div className="flex flex-col h-full">
            <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-gray-700 mb-6">
              Contact info
            </p>

            {contactInfo?.phone && (
              <InfoItem icon={<PhoneIcon />} type="Phone" value={contactInfo.phone} />
            )}
            {contactInfo?.email && (
              <InfoItem icon={<MailIcon />} type="Email" value={contactInfo.email} />
            )}

            <div className="flex-1" />

            <p className="text-xs text-gray-700 leading-relaxed pt-6 border-t border-black/[0.08]">
              We typically reply within one business day. For urgent matters,
              please call directly.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

/* ─────────────────────────── FIELD ─────────────────────────── */

interface FieldProps {
  field: ContactFormField;
  value: string;
  error?: string;
  onChange: (name: string, value: string) => void;
  onBlur: (name: string) => void;
}

function Field({ field, value, error, onChange, onBlur }: FieldProps) {
  const hasError = !!error;

  const baseInput =
    "w-full text-sm text-black bg-white border rounded-lg px-3.5 py-2.5 outline-none transition-all duration-150 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-blue-900/15 focus:border-blue-900/40";

  const inputCn = [
    baseInput,
    hasError
      ? "border-orange-400 ring-2 ring-orange-400/15 bg-orange-50/40"
      : "border-black/20 hover:border-black/30",
  ].join(" ");

  const inputId = `field-${field.name}`;
  const errorId = `field-${field.name}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-[12px] font-semibold tracking-[0.06em] uppercase text-gray-800"
      >
        {field.label}
        {field.required && <span className="text-orange-600 ml-0.5">*</span>}
      </label>

      {field.type === "textarea" ? (
        <textarea
          id={inputId}
          className={`${inputCn} resize-y min-h-[100px] leading-relaxed`}
          value={value}
          rows={4}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => onBlur(field.name)}
        />
      ) : (
        <input
          id={inputId}
          type={field.type}
          className={inputCn}
          value={value}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => onBlur(field.name)}
        />
      )}

      {hasError && (
        <span id={errorId} role="alert" className="text-[12px] text-orange-600 font-medium flex items-center gap-1">
          <span aria-hidden="true">⚠</span>
          {error}
        </span>
      )}
    </div>
  );
}

/* ─────────────────────────── INFO ITEM ─────────────────────────── */

interface InfoItemProps {
  icon: React.ReactNode;
  type: string;
  value: string;
}
const isEmail = (val: string) => /\S+@\S+\.\S+/.test(val);
const isPhone = (val: string) => /^[0-9+\-() ]+$/.test(val);
function InfoItem({ icon, type, value }: InfoItemProps) {
  return (
    <div className="flex items-start gap-3.5 py-4 border-t border-black/[0.08] first:border-t-0">
      <div className="w-9 h-9 rounded-lg bg-white border border-black/15 flex items-center justify-center shrink-0 text-blue-900">
        {icon}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-[12px] font-semibold tracking-[0.06em] uppercase text-gray-700">
          {type}
        </span>
        <span className="text-sm text-black font-medium">
          <a
            href={
              isEmail(value)
                ? `mailto:${value}`
                : isPhone(value)
                  ? `tel:${value}`
                  : "#"
            }
            className="text-blue-900 hover:underline"
          >
            {value}
          </a>
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────── ICONS ─────────────────────────── */

const PhoneIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 5.53 5.53l1.62-1.62a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
);

const MailIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const WarningIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const SpinnerIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    className="animate-spin"
  >
    <path d="M12 2a10 10 0 0 1 10 10" />
  </svg>
);

export default ContactFormConfig;