/**
 * Image Block Puck Component
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { ImageBlockProps } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";
import { MediaPickerField } from "../shared/MediapickerField";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export const ImageBlockConfig: ComponentConfig<ImageBlockProps> = {
  label: "Image",
  fields: {
    src: {
      type: "custom",
      label: "Image",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value ?? ""} onChange={onChange} label="Choose image" />
      ),
    },
    alt: imageAltField(),
    caption: { type: "text", label: "Caption" },
    aspectRatio: {
      type: "select",
      label: "Image shape",
      options: [
        { label: "Auto", value: "auto" },
        { label: "Square (1:1)", value: "square" },
        { label: "Video (16:9)", value: "video" },
        { label: "Portrait (4:5)", value: "portrait" },
      ],
    },
    objectFit: {
      type: "select",
      label: "Image fit",
      options: [
        { label: "Cover", value: "cover" },
        { label: "Contain", value: "contain" },
        { label: "Fill", value: "fill" },
      ],
    },
  },
  defaultProps: {
    src: "",
    alt: "",
    aspectRatio: "auto",
    objectFit: "cover",
  },
  render: (props) => {
    return <ImageBlockComponent {...props} />;
  },
};

function ImageBlockComponent({
  src,
  alt,
  caption,
  aspectRatio = "auto",
  objectFit = "cover",
}: ImageBlockProps) {
  const aspectRatioClasses = {
    square: "aspect-square",
    video: "aspect-video",
    portrait: "aspect-[4/5]",
    auto: "",
  };

  return (
    <section className="py-8 md:py-12 bg-white">
      <div className="container mx-auto px-4">
        <figure className="max-w-5xl mx-auto">
          <div
            className={cn(
              "overflow-hidden rounded-2xl bg-gray-100",
              aspectRatioClasses[aspectRatio]
            )}
          >
            {src ? (
              <img
                src={src}
                alt={altText(alt)}
                className={cn(
                  "w-full",
                  aspectRatio !== "auto" && "h-full",
                  objectFit === "cover" && "object-cover",
                  objectFit === "contain" && "object-contain",
                  objectFit === "fill" && "object-fill"
                )}
              />
            ) : (
              <div className="w-full h-64 md:h-96 bg-gray-200 flex items-center justify-center">
                <svg
                  className="w-16 h-16 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            )}
          </div>
          {caption && (
            <figcaption className="text-center text-gray-500 mt-4">
              {caption}
            </figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}

export default ImageBlockComponent;
