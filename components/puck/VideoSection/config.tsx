/**
 * Video Section Puck Component
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { VideoSectionProps } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";

export const VideoSectionConfig: ComponentConfig<VideoSectionProps> = {
  fields: {
    videoUrl: { type: "text" },
    title: { type: "text" },
    subtitle: { type: "text" },
    thumbnail: { type: "text" },
    overlayColor: { type: "text" },
    showPlayButton: {
      type: "radio",
      options: [{ label: "Yes", value: true }, { label: "No", value: false }],
    },
  },
  defaultProps: {
    videoUrl: "",
    title: "See Our Work in Action",
    subtitle: "Watch how we transform vehicles",
    showPlayButton: true,
  },
  render: (props) => {
    return <VideoSectionComponent {...props} />;
  },
};

function VideoSectionComponent({
  videoUrl,
  title,
  subtitle,
  thumbnail,
  overlayColor = "bg-black/60",
  showPlayButton = true,
}: VideoSectionProps) {
  return (
    <section className="py-16 md:py-24 bg-gray-900">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4">
            {title}
          </h2>
          {subtitle && (
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Video Container */}
        <div className="relative max-w-5xl mx-auto aspect-video rounded-2xl overflow-hidden bg-gray-800">
          {videoUrl ? (
            <iframe
              src={videoUrl}
              title="Video"
              className="absolute inset-0 w-full h-full"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          ) : (
            <div className={cn("absolute inset-0 flex items-center justify-center", thumbnail ? "bg-cover bg-center" : "bg-gradient-to-br from-red-600 to-red-800")}
              style={thumbnail ? { backgroundImage: `url(${thumbnail})` } : undefined}
            >
              <div className={cn("absolute inset-0", overlayColor)} />
              
              {showPlayButton && (
                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-4 mx-auto">
                    <svg
                      className="w-10 h-10 text-white ml-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                    </svg>
                  </div>
                  <p className="text-white font-medium">Play Video</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default VideoSectionComponent;
