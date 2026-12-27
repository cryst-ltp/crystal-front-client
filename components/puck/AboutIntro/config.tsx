/**
 * About Intro Puck Component
 * Introduction section for About page
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { RichTextEditor } from "../DefaultSite/config";
import { MediaPickerField } from "../shared/MediapickerField";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export interface AboutIntroProps {
  heading: string;
  descriptionPrimary: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition?: "left" | "right";
  // Editor display options
  headingLevel?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";
  fontSize?: string;
  lineHeight?: string;
  textColor?: string;

  // Journey / Milestones
  showMilestones?: boolean;
  milestonesHeading?: string;
  milestonesSubheading?: string;
  milestones?: {
    year: string;
    title: string;
    description: string;
  }[];

  // Expansion Story
  showExpansion?: boolean;
  expansionHeading?: string;
  expansionText1?: string;
  expansionText2?: string;
  expansionText3?: string;
  expansionImageSrc?: string;
  expansionImageAlt?: string;
}

export const AboutIntroConfig: ComponentConfig<AboutIntroProps> = {
  label: "About Intro",
  fields: {
    // ── Intro section ──────────────────────────────────────────────
    heading: { type: "text" },
    descriptionPrimary: {
      type: "custom",
      render: ({ value, onChange }) => (
        <RichTextEditor
          value={value ?? ""}
          onChange={onChange}
          fontSize={"16px"}
          lineHeight={"1.6"}
          textColor={"#1e293b"}
          headingLevel={"p"}
          alignment={"left"}
        />
      ),
    },

    // Editor controls
    headingLevel: {
      type: "select",
      options: [
        { label: "Paragraph", value: "p" },
        { label: "Heading 1 (H1)", value: "h1" },
        { label: "Heading 2 (H2)", value: "h2" },
        { label: "Heading 3 (H3)", value: "h3" },
        { label: "Heading 4 (H4)", value: "h4" },
        { label: "Heading 5 (H5)", value: "h5" },
        { label: "Heading 6 (H6)", value: "h6" },
      ],
    },

    fontSize: {
      type: "select",
      options: [
        { label: "12px — XS", value: "12px" },
        { label: "14px — Small", value: "14px" },
        { label: "16px — Base", value: "16px" },
        { label: "18px — Medium", value: "18px" },
        { label: "20px — Large", value: "20px" },
        { label: "24px — XL", value: "24px" },
      ],
    },

    lineHeight: {
      type: "select",
      options: [
        { label: "1 — Tight", value: "1" },
        { label: "1.25 — Snug", value: "1.25" },
        { label: "1.4 — Normal", value: "1.4" },
        { label: "1.6 — Relaxed", value: "1.6" },
        { label: "1.8 — Loose", value: "1.8" },
      ],
    },

    textColor: {
      type: "select",
      options: [
        { label: "Slate 900 (Default)", value: "#0f172a" },
        { label: "Blue 700", value: "#1d4ed8" },
        { label: "Green 700", value: "#15803d" },
        { label: "Red 700", value: "#b91c1c" },
        { label: "Orange 600", value: "#ea580c" },
        { label: "Purple 700", value: "#7e22ce" },
        { label: "White", value: "#ffffff" },
      ],
    },

    // imageSrc now uses the Media Library picker instead of a raw text URL
    imageSrc: {
      type: "custom",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value} onChange={onChange} label="Image" />
      ),
    },
    imageAlt: imageAltField(),
    imagePosition: {
      type: "radio",
      options: [
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    },

    // ── Journey / Milestones section ───────────────────────────────
    showMilestones: { type: "radio", options: [{ label: "Show", value: true }, { label: "Hide", value: false }] },
    milestonesHeading: { type: "text" },
    milestonesSubheading: { type: "text" },
    milestones: {
      type: "array",
      arrayFields: {
        year: { type: "text" },
        title: { type: "text" },
        description: { type: "textarea" },
      },
      defaultItemProps: {
        year: "Year",
        title: "Milestone Title",
        description: "Milestone description goes here.",
      },
    },

    // ── Expansion Story section ────────────────────────────────────
    showExpansion: { type: "radio", options: [{ label: "Show", value: true }, { label: "Hide", value: false }] },
    expansionHeading: { type: "text" },
    expansionText1: { type: "textarea" },
    expansionText2: { type: "textarea" },
    expansionText3: { type: "textarea" },
    // expansionImageSrc also uses the Media Library picker
    expansionImageSrc: {
      type: "custom",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value ?? ""} onChange={onChange} label="Expansion Image" />
      ),
    },
    expansionImageAlt: imageAltField("Expansion Image Alt Text"),
  },

  defaultProps: {
    // Intro
    heading: "Excellence Through Training & Quality",
    descriptionPrimary:
      "Crystal Valet Centres was founded in 2006 with a clear mission: to deliver exceptional car valeting services across Ireland. From our humble beginnings operating a handful of sites directly, we quickly recognized that the foundation of success lies in two critical elements — comprehensive training and unwavering quality control.",
    // descriptionSecondary removed — content merged into descriptionPrimary where needed
    imageSrc: "/images/car_01.png",
    imageAlt: "Crystal Valet Team",
    imagePosition: "right",
    // Editor defaults
    headingLevel: "p",
    fontSize: "16px",
    lineHeight: "1.6",
    textColor: "#1e293b",

    // Milestones
    showMilestones: true,
    milestonesHeading: "Our Journey",
    milestonesSubheading: "From a single vision to a nationwide network of excellence",
    milestones: [
      {
        year: "2006",
        title: "Foundation",
        description:
          "Crystal Valet Centres was founded with a vision to revolutionize car valeting services.",
      },
      {
        year: "Phase 1",
        title: "Empowering Teams",
        description:
          "Focus on training and empowering dedicated staff to become their own boss through franchising.",
      },
      {
        year: "Phase 2",
        title: "Nationwide Expansion",
        description:
          "Secured prestigious locations including Dublin Airport, St. Stephen's Green, and Merchant's Quay Cork.",
      },
      {
        year: "Present",
        title: "Industry Leaders",
        description:
          "Exclusive partnerships with Q-Park, APCOA, ParkRite, and premium brands like VW, Audi, and BMW Ireland.",
      },
    ],

    // Expansion
    showExpansion: true,
    expansionHeading: "Nationwide Excellence",
    expansionText1:
      "Our initial phase focused on empowering and training our dedicated staff, helping them transition from employees to successful franchise owners. This people-first approach became the cornerstone of our expansion strategy.",
    expansionText2:
      "As we grew, Crystal Valet secured prestigious addresses across Ireland, including Dublin Airport, St. Stephen's Green, and Merchant's Quay Cork. Our commitment to quality opened doors to exclusive partnerships with Q-Park, APCOA, and ParkRite car parks nationwide.",
    expansionText3:
      "Today, we proudly hold exclusive contracts with premium automotive brands including VW, Audi, and BMW Ireland, serving as their trusted partner for vehicle care and presentation.",
    expansionImageSrc: "/images/card_01.png",
    expansionImageAlt: "Nationwide Presence",
  },

  render: ({
    heading,
    descriptionPrimary,
    imageSrc,
    imageAlt,
    imagePosition = "right",

    showMilestones = true,
    milestonesHeading,
    milestonesSubheading,
    milestones = [],

    showExpansion = true,
    expansionHeading,
    expansionText1,
    expansionText2,
    expansionText3,
    expansionImageSrc,
    expansionImageAlt,
  }) => {
    return (
      <>
        {/* ── Intro Section ─────────────────────────────────────── */}
        <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Text */}
            <div className={imagePosition === "left" ? "order-2" : ""}>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                {heading}
              </h2>
              <div className="space-y-4 text-gray-700 leading-relaxed">
                {descriptionPrimary && (
                  <div dangerouslySetInnerHTML={{ __html: descriptionPrimary }} />
                )}
              </div>
            </div>

            {/* Image */}
            <div className={imagePosition === "left" ? "order-1" : ""}>
              <div className="relative h-96 lg:h-full min-h-[400px] rounded-lg overflow-hidden shadow-2xl">
                <img
                  src={imageSrc}
                  alt={altText(imageAlt)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Journey / Milestones Section ──────────────────────── */}
        {showMilestones && milestones.length > 0 && (
          <div className="bg-gray-50 py-16 sm:py-24">
            <div className="max-w-7xl mx-auto px-4">
              {(milestonesHeading || milestonesSubheading) && (
                <div className="text-center mb-16">
                  {milestonesHeading && (
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                      {milestonesHeading}
                    </h2>
                  )}
                  {milestonesSubheading && (
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                      {milestonesSubheading}
                    </p>
                  )}
                </div>
              )}

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {milestones.map((milestone, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300"
                  >
                    <div className="text-primary font-bold text-lg mb-2">
                      {milestone.year}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {milestone.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {milestone.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Expansion Story Section ───────────────────────────── */}
        {showExpansion && (
          <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Image – always left in expansion */}
              <div className="order-2 lg:order-1 relative h-96 lg:h-full min-h-[400px] rounded-lg overflow-hidden shadow-2xl">
                <img
                  src={expansionImageSrc}
                  alt={altText(expansionImageAlt)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>

              {/* Text */}
              <div className="order-1 lg:order-2">
                {expansionHeading && (
                  <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                    {expansionHeading}
                  </h2>
                )}
                <div className="space-y-4 text-gray-700 leading-relaxed">
                  {expansionText1 && <p>{expansionText1}</p>}
                  {expansionText2 && <p>{expansionText2}</p>}
                  {expansionText3 && <p>{expansionText3}</p>}
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  },
};

export default AboutIntroConfig;