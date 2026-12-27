import React from 'react';

interface VideoSectionProps {
    videoId?: string;
    title?: string;
    description?: string;
    aspectRatio?: '16/9' | '4/3' | '1/1';
}

const VideoSection: React.FC<VideoSectionProps> = ({
    videoId = 'K7x0nYkdsvY',
    title = 'Featured Video',
    description,
    aspectRatio = '16/9'
}) => {
    const paddingMap = {
        '16/9': '56.25%',
        '4/3': '75%',
        '1/1': '100%'
    };

    return (
        <section id='VideoSection' className="w-full py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                {title && (
                    <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">
                        {title}
                    </h2>
                )}

                {description && (
                    <p className="text-lg text-gray-600 mb-8 text-center max-w-3xl mx-auto">
                        {description}
                    </p>
                )}

                <div className="relative w-full overflow-hidden rounded-lg shadow-2xl bg-gray-900">
                    <div
                        className="relative w-full"
                        style={{ paddingBottom: paddingMap[aspectRatio] }}
                    >
                        <iframe
                            className="absolute top-0 left-0 w-full h-full"
                            src={`https://www.youtube.com/embed/${videoId}?si=cEnze4K4y7JSmaDx`}
                            title="YouTube video player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default VideoSection;