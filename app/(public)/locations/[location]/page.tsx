"use client";

import { useParams } from "next/navigation";
import {
  useGetLocationQuery,
  useGetLocationPageQuery,
  useGetLocationsWithPagesQuery,
} from "@/lib/redux/api/locationsApi";
import { normalizeRichContent } from "@/lib/utils/helpers";
import { PuckRenderer } from "@/components/puck/PuckRenderer";
import PageDataLayer from "@/components/analytics/PageDataLayer";

const LocationPage = ({
  locationSlug,
  skipCustomPage = false,
}: {
  locationSlug?: string;
  /** Server already checked: there is no custom Puck page for this location. */
  skipCustomPage?: boolean;
} = {}) => {
  const params = useParams();
  const slug = locationSlug || (params?.location as string);

  const { data, isLoading, error } = useGetLocationQuery(slug);
  const {
    data: locationsWithPagesResponse,
    isLoading: isLocationPagesLoading,
    isError: isLocationPagesError,
  } = useGetLocationsWithPagesQuery(undefined, { skip: skipCustomPage });
  const location = data?.data;
  const locationPages = locationsWithPagesResponse?.data.find(
    (entry) => entry.url_prefix.toLowerCase() === slug?.toLowerCase()
  )?.pages;
  const parentPage = locationPages?.find(
    (page) => page.slug.toLowerCase() === slug?.toLowerCase()
  );
  const {
    data: locationPageResponse,
    isLoading: isPuckPageLoading,
    isError: isPuckPageError,
  } = useGetLocationPageQuery(parentPage?.id ?? 0, {
    skip: skipCustomPage || !parentPage,
  });
  const puckPage = locationPageResponse?.data.page;

  // Don't decide between the custom page and the default layout until we know
  // whether a custom page exists — otherwise the default layout flashes first.
  const isResolvingCustomPage =
    !skipCustomPage &&
    (isLocationPagesLoading || (!!parentPage && isPuckPageLoading && !isPuckPageError));

  const hasCustomPage = puckPage?.source === "location" && !!puckPage.content;
  const locationName: string | undefined = location?.name;
  const analytics = (
    <PageDataLayer
      ready={hasCustomPage || (!isLoading && !isResolvingCustomPage)}
      page_type="location"
      page_id={hasCustomPage ? puckPage?.id : location?.id}
      page_template={hasCustomPage ? "cms" : "app"}
      content_type="location"
      page_category={locationName}
      breadcrumb={["Home", "Locations", locationName ?? slug]}
      location={
        locationName
          ? { location_id: location?.id != null ? String(location.id) : undefined, location_name: locationName, location_slug: slug }
          : undefined
      }
    />
  );

  /* ── Custom Puck page (render as soon as it's ready) ── */
  if (hasCustomPage) {
    return (
      <>
        {analytics}
        <PuckRenderer data={puckPage!.content} />
      </>
    );
  }

  /* ── Loading ── */
  if (isLoading || isResolvingCustomPage) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        {analytics}
        <div className="w-10 h-10 rounded-full border-4 border-blue-100 border-t-blue-800 animate-spin" />
        <p className="text-blue-900 font-semibold text-sm tracking-widest uppercase">
          Loading location…
        </p>
      </div>
    );
  }

  /* ── Error ── */
  if (error || !location) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        {analytics}
        <span className="text-5xl">⚠️</span>
        <p className="text-blue-900 font-bold text-xl">Unable to load location.</p>
        <p className="text-slate-400 text-sm">Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      {analytics}

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <article className="w-full min-w-0">
          {(isLocationPagesError || (parentPage && isPuckPageError)) && (
            <p role="status" className="mb-4 text-sm text-amber-700">
              The custom location design is unavailable. Showing the standard layout.
            </p>
          )}

            {/* About */}
            <div>
              <p className="text-sky-500 text-[10px] font-bold tracking-[0.3em] uppercase mb-2">
                About this Location
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-blue-900 leading-tight mb-4">
                Discover{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-800 to-sky-500">
                  {location.name}
                </span>
              </h2>
              <div className="w-10 h-[3px] rounded-full bg-gradient-to-r from-blue-900 to-sky-400 mb-5" />
              {location.description ? (
                <div
                  className="rich-content prose prose-lg max-w-none text-gray-600 leading-8"
                  dangerouslySetInnerHTML={{
                    __html: normalizeRichContent(location.description),
                  }}
                />
              ) : (
                <p className="text-gray-600 text-base leading-8">
                  No description has been provided for this location yet. Check back later for more details about this destination.
                </p>
              )}
            </div>


        </article>
      </main>
    </div>
  );
};

export default LocationPage;