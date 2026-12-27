/**
 * Enquiry Form Puck Component
 * Agent/Franchise enquiry form for Enquiries page
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { useState } from "react";
import {
  Check,
  Mail,
  Phone,
  User,
  MessageSquare,
  Send,
  Loader2,
} from "lucide-react";
import { useCreateContactMutation } from "@/lib/redux/api/contactApi";
import { useFormTracking } from "@/lib/analytics/hooks";

const ENQUIRY_FORMS = {
  agent: { form_id: "enquiry_agent", form_name: "Agent enquiry", form_type: "enquiry" },
  franchise: { form_id: "enquiry_franchise", form_name: "Franchise enquiry", form_type: "enquiry" },
} as const;

export interface BenefitItem {
  id: string;
  text: string;
}

export interface EnquiryFormProps {
  title: string;
  subtitle?: string;
  agentTitle: string;
  franchiseTitle: string;
  agentBenefits: BenefitItem[];
  franchiseBenefits: BenefitItem[];
  recipientEmail?: string;
}

// ─── Validation helpers ───────────────────────────────────────────────────────

interface FormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Accepts formats like: +353 01 234 5678 | 0831234567 | +1-800-555-0199
const PHONE_REGEX = /^[+]?[\d\s\-().]{7,20}$/;

function validateForm(data: FormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.name.trim()) {
    errors.name = "Name is required.";
  } else if (data.name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters.";
  }

  if (!data.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!EMAIL_REGEX.test(data.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!data.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_REGEX.test(data.phone.trim())) {
    errors.phone = "Please enter a valid phone number.";
  }

  if (!data.message.trim()) {
    errors.message = "Message is required.";
  } else if (data.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters.";
  }

  return errors;
}

// ─── Sub-component: Field Error ───────────────────────────────────────────────

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
      <span aria-hidden="true">⚠</span>
      {message}
    </p>
  );
}

// ─── Component Config ─────────────────────────────────────────────────────────

export const EnquiryFormConfig: ComponentConfig<EnquiryFormProps> = {
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    agentTitle: { type: "text" },
    franchiseTitle: { type: "text" },
    agentBenefits: {
      type: "array",
      getItemSummary: (item) => item.text?.substring(0, 30) || "Benefit",
      arrayFields: {
        id: { type: "text" },
        text: { type: "textarea" },
      },
    },
    franchiseBenefits: {
      type: "array",
      getItemSummary: (item) => item.text?.substring(0, 30) || "Benefit",
      arrayFields: {
        id: { type: "text" },
        text: { type: "textarea" },
      },
    },
    recipientEmail: { type: "text" },
  },
  defaultProps: {
    title: "Crystal Valet Centre",
    subtitle:
      "Irish owned and operated with over 5 decades of combined experience. We built this business from the ground up — and we're here to help you do the same.",
    agentTitle: "What We Offer You",
    franchiseTitle: "What We Offer You",
    agentBenefits: [
      { id: "agent-1", text: "Marketing support by in-house digital expert" },
      {
        id: "agent-2",
        text: "Fully transactional website rated 1st in Ireland under vehicles auxiliary services",
      },
      { id: "agent-3", text: "Same day / night before special offers" },
      { id: "agent-4", text: 'Offer "Raining Days Discounts"' },
      { id: "agent-5", text: "Facebook promotions" },
      { id: "agent-6", text: "Coupon promotions" },
      { id: "agent-7", text: "Gift Voucher Sales delivered in PDF or Post" },
      {
        id: "agent-8",
        text: "Credit/Debit Card, PayPal, and ApplePay facilities available to you",
      },
    ],
    franchiseBenefits: [
      {
        id: "franchise-1",
        text: "A fully operational training centre (private, closed to the public)",
      },
      {
        id: "franchise-2",
        text: "A fully operational training centre (open to the public)",
      },
      { id: "franchise-3", text: "Training by Certified valeting experts" },
      { id: "franchise-4", text: "Health and Safety Training" },
      { id: "franchise-5", text: "Accounts Training" },
      { id: "franchise-6", text: "Un-matched Operational systems" },
      { id: "franchise-7", text: "Pre-approved high volume sites nationwide" },
      { id: "franchise-8", text: "Low start-up cost" },
      {
        id: "franchise-9",
        text: "Financial support pre-approved in principle for any potential franchisee with 3 major banks",
      },
      {
        id: "franchise-10",
        text: "All valeting requirements supplied (power-washers, vacuums, chemicals, etc.) from trusted and vetted partners of Crystal Valet Centre's",
      },
      {
        id: "franchise-11",
        text: "Marketing support by in-house digital expert",
      },
      {
        id: "franchise-12",
        text: "Fully transactional website rated 1st in Ireland under vehicles auxiliary services",
      },
      { id: "franchise-13", text: "Facebook promotions" },
      { id: "franchise-14", text: "Coupon promotions" },
      {
        id: "franchise-15",
        text: "Ongoing technical, operational, and sales support",
      },
    ],
    recipientEmail: "info@crystalvalet.ie",
  },

  render: ({
    title,
    subtitle,
    agentTitle,
    franchiseTitle,
    agentBenefits,
    franchiseBenefits,
  }) => {
    const [activeTab, setActiveTab] = useState<"agent" | "franchise">("agent");
    const [formData, setFormData] = useState<FormData>({
      name: "",
      email: "",
      phone: "",
      message: "",
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [touched, setTouched] = useState<Record<keyof FormData, boolean>>({
      name: false,
      email: false,
      phone: false,
      message: false,
    });
    const [submitted, setSubmitted] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const [createContact, { isLoading }] = useCreateContactMutation();
    const tracking = useFormTracking<HTMLDivElement>(ENQUIRY_FORMS[activeTab]);

    // Validate a single field on blur
    const handleBlur = (field: keyof FormData) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const fieldErrors = validateForm(formData);
      setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }));
    };

    // Update field value and clear its error if it becomes valid
    const handleChange = (field: keyof FormData, value: string) => {
      tracking.start();
      const updated = { ...formData, [field]: value };
      setFormData(updated);

      // Live-clear error once the user fixes the field (only if already touched)
      if (touched[field]) {
        const fieldErrors = validateForm(updated);
        setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }));
      }
    };

    const handleTabSwitch = (tab: "agent" | "franchise") => {
      setActiveTab(tab);
      setSubmitted(false);
      setApiError(null);
      // Reset validation state on tab switch so the new form feels fresh
      setErrors({});
      setTouched({ name: false, email: false, phone: false, message: false });
    };

    const handleSubmit = async () => {
      // Mark all fields as touched so errors are shown
      setTouched({ name: true, email: true, phone: true, message: true });

      const validationErrors = validateForm(formData);
      setErrors(validationErrors);

      // Abort if there are any validation errors
      if (Object.keys(validationErrors).length > 0) {
        tracking.error("validation");
        return;
      }

      setApiError(null);
      tracking.submit();

      const type =
        activeTab === "agent" ? "agent_enquires" : "franchise_enquires";

      try {
        await createContact({
          type,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          message: formData.message.trim(),
        }).unwrap();

        tracking.success();
        setSubmitted(true);
        setFormData({ name: "", email: "", phone: "", message: "" });
        setErrors({});
        setTouched({ name: false, email: false, phone: false, message: false });

        setTimeout(() => {
          setSubmitted(false);
        }, 5000);
      } catch (error: any) {
        tracking.error("api");
        setApiError(
          error?.data?.message || "Something went wrong. Please try again."
        );
      }
    };

    const benefits = activeTab === "agent" ? agentBenefits : franchiseBenefits;
    const formTitle = activeTab === "agent" ? agentTitle : franchiseTitle;

    // Helper: field border class based on error state
    const fieldClass = (field: keyof FormData) =>
      `w-full pl-11 pr-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-sm sm:text-base outline-none ${touched[field] && errors[field]
        ? "border-red-400 focus:ring-red-400 bg-red-50"
        : "border-gray-300 focus:ring-red-500"
      }`;

    return (
      <div ref={tracking.viewRef} className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-6 py-6 sm:py-8 lg:py-10">
          {/* Header */}
          <div className="text-center mt-16 mb-8 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 sm:mb-4">
              {title}
            </h1>
            {subtitle && (
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
                {subtitle}
              </p>
            )}
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8 sm:mb-12">
            <div className="inline-flex rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => handleTabSwitch("agent")}
                className={`px-4 sm:px-8 cursor-pointer py-2 sm:py-3 rounded-md text-sm sm:text-base font-medium transition-all ${activeTab === "agent"
                  ? "bg-primary text-white shadow-md"
                  : "text-gray-600 hover:text-gray-900"
                  }`}
              >
                Agent Enquiries
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch("franchise")}
                className={`px-4 sm:px-8 cursor-pointer py-2 sm:py-3 rounded-md text-sm sm:text-base font-medium transition-all ${activeTab === "franchise"
                  ? "bg-primary text-white shadow-md"
                  : "text-gray-600 hover:text-gray-900"
                  }`}
              >
                Franchise Enquiries
              </button>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
            {/* Benefits Section */}
            <div className="p-6 sm:p-8 lg:p-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">
                {formTitle}
              </h2>
              <ul className="space-y-3 sm:space-y-4">
                {benefits.map((benefit) => (
                  <li key={benefit.id} className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      <Check className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                    </div>
                    <span className="text-sm sm:text-base text-gray-700 leading-relaxed">
                      {benefit.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Form */}
            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 lg:p-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">
                Please fill in the contact form
              </h2>

              {submitted ? (
                /* ── Success State ── */
                <div className="text-center py-12 sm:py-16">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                    <Check className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2 sm:mb-3">
                    Thank you for your enquiry!
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    We'll get back to you as soon as possible.
                  </p>
                </div>
              ) : (
                /* ── Form ── */
                <div className="space-y-5 sm:space-y-6">
                  {/* API Error Banner */}
                  {apiError && (
                    <div
                      role="alert"
                      className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3"
                    >
                      {apiError}
                    </div>
                  )}

                  {/* Name */}
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User
                        className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${touched.name && errors.name
                          ? "text-red-400"
                          : "text-gray-400"
                          }`}
                      />
                      <input
                        id="enquiry-name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        onBlur={() => handleBlur("name")}
                        aria-invalid={!!(touched.name && errors.name)}
                        aria-describedby={
                          touched.name && errors.name
                            ? "enquiry-name-error"
                            : undefined
                        }
                        className={fieldClass("name")}
                        placeholder="Your full name"
                      />
                    </div>
                    <FieldError message={touched.name ? errors.name : undefined} />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail
                        className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${touched.email && errors.email
                          ? "text-red-400"
                          : "text-gray-400"
                          }`}
                      />
                      <input
                        id="enquiry-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        onBlur={() => handleBlur("email")}
                        aria-invalid={!!(touched.email && errors.email)}
                        aria-describedby={
                          touched.email && errors.email
                            ? "enquiry-email-error"
                            : undefined
                        }
                        className={fieldClass("email")}
                        placeholder="your.email@example.com"
                      />
                    </div>
                    <FieldError
                      message={touched.email ? errors.email : undefined}
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${touched.phone && errors.phone
                          ? "text-red-400"
                          : "text-gray-400"
                          }`}
                      />
                      <input
                        id="enquiry-phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        onBlur={() => handleBlur("phone")}
                        aria-invalid={!!(touched.phone && errors.phone)}
                        aria-describedby={
                          touched.phone && errors.phone
                            ? "enquiry-phone-error"
                            : undefined
                        }
                        className={fieldClass("phone")}
                        placeholder="+353 (0)1 234 5678"
                      />
                    </div>
                    <FieldError
                      message={touched.phone ? errors.phone : undefined}
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Message <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <MessageSquare
                        className={`absolute left-3 top-4 w-5 h-5 ${touched.message && errors.message
                          ? "text-red-400"
                          : "text-gray-400"
                          }`}
                      />
                      <textarea
                        id="enquiry-message"
                        rows={4}
                        value={formData.message}
                        onChange={(e) =>
                          handleChange("message", e.target.value)
                        }
                        onBlur={() => handleBlur("message")}
                        aria-invalid={!!(touched.message && errors.message)}
                        aria-describedby={
                          touched.message && errors.message
                            ? "enquiry-message-error"
                            : undefined
                        }
                        className={`${fieldClass("message")} resize-none`}
                        placeholder="Tell us about your enquiry..."
                      />
                    </div>
                    <FieldError
                      message={touched.message ? errors.message : undefined}
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 sm:py-4 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Send Enquiry
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
};

export default EnquiryFormConfig;