/**
 * DefaultLocation Puck Component
 * A fully editable location detail page component for the Puck editor.
 *
 * File: D:\crystalvalet-car-wash\components\puck\DefaultLocation\config.tsx
 */

import { ComponentConfig } from "@measured/puck";
import { normalizeRichContent } from "@/lib/utils/helpers";

// ─────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────
export type DefaultLocationProps = {
    locationName: string;

    // About section
    aboutLabel: string;
    aboutHeading: string;
    description: string;

    // Fallback / no-description text
    noDescriptionText: string;
};

// ─────────────────────────────────────────────
// Render
// ─────────────────────────────────────────────
const DefaultLocation = ({
    locationName,
    aboutLabel,
    aboutHeading,
    description,
    noDescriptionText,
}: DefaultLocationProps) => {
    return (
        <div className="min-h-screen bg-white font-sans antialiased">
            <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
                <article className="w-full min-w-0">

                    <div>
                        <p className="text-sky-500 text-[10px] font-bold tracking-[0.3em] uppercase mb-2">
                            {aboutLabel}
                        </p>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-blue-900 leading-tight mb-4">
                            {aboutHeading}{" "}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-sky-500">
                                {locationName}
                            </span>
                        </h2>
                        <div className="w-10 h-[3px] rounded-full bg-gradient-to-r from-blue-900 to-sky-400 mb-5" />
                        {description ? (
                            <div
                                className="rich-content prose prose-lg max-w-none text-gray-600 leading-8"
                                dangerouslySetInnerHTML={{
                                    __html: normalizeRichContent(description),
                                }}
                            />
                        ) : (
                            <p className="text-gray-600 text-base leading-8">
                                {noDescriptionText}
                            </p>
                        )}
                    </div>
                </article>
            </main>
        </div>
    );
};

// ─────────────────────────────────────────────
// Puck Config
// ─────────────────────────────────────────────
export const DefaultLocationConfig: ComponentConfig<DefaultLocationProps> = {
    label: "Default Location",
    defaultProps: {
        locationName: "New York City",

        // About
        aboutLabel: "About this Location",
        aboutHeading: "Discover",
        description:
            "Welcome to our location. We provide top-quality car wash and detailing services right here in your city.",

        // Fallback
        noDescriptionText:
            "No description has been provided for this location yet. Check back later for more details.",
    },
    fields: {
        locationName: {
            type: "text",
            label: "Location Name",
        },

        // ── About ──
        aboutLabel: {
            type: "text",
            label: "About Section Label",
        },
        aboutHeading: {
            type: "text",
            label: "About Heading (before name)",
        },
        description: {
            type: "textarea",
            label: "Location Description",
        },
        noDescriptionText: {
            type: "textarea",
            label: "Fallback Text (no description)",
        },

    },
    render: (props) => <DefaultLocation {...props} />,
};

export default DefaultLocation;