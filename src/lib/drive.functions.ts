import { createServerFn } from "@tanstack/react-start";

export const listPortfolioMedia = createServerFn({ method: "GET" }).handler(async () => {
  const { getPortfolioMedia } = await import("./drive.server");
  const data = await getPortfolioMedia();
  return {
    reels: data.reels.map(({ id, title, thumbnailLink }) => ({ id, title, thumbnailLink })),
    films: data.films.map(({ id, title, thumbnailLink, parentPath }) => ({
      id,
      title,
      thumbnailLink,
      parentPath,
    })),
    photos: (data.photos ?? []).map(({ id, title, coverId, images }) => ({
      id,
      title,
      coverId,
      images,
    })),
    galleryImageIds: data.galleryImageIds ?? [],
    heroVideoId: data.heroVideoId,
    localHeroVideo: data.localHeroVideo,
    localRealEstateVideo: data.localRealEstateVideo,
    localGalleryImages: data.localGalleryImages ?? [],
    localGradeTiles: data.localGradeTiles ?? [],
    localMagneticReels: data.localMagneticReels ?? [],
    localVerticalCuts: data.localVerticalCuts ?? [],
    localLogos: data.localLogos ?? [],
    error: data.error,
  };
});
