// Server-only Google Drive helpers. Do NOT import from client bundles.
// Uses Lovable connector gateway for auth.
import fs from "node:fs";
import path from "node:path";

const GATEWAY = "https://connector-gateway.lovable.dev/google_drive";
const ROOT_FOLDER_ID = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || "1yX4A5BARJCJuKczzbOIuyrrQiURUUO3x";
const REELS_FOLDER_ID = process.env.GOOGLE_DRIVE_REELS_FOLDER_ID || "";
const PHOTOS_FOLDER_ID = process.env.GOOGLE_DRIVE_PHOTOS_FOLDER_ID || "1U-K3uECO9HFM9x3RYFM4rYAMVQmnaQ0I";
const GALLERY_FOLDER_ID = process.env.GOOGLE_DRIVE_GALLERY_FOLDER_ID || "1Ooc4BUMJNzDnOHPqY3oiNczcTalXf0Pr";
const HERO_FOLDER_ID = process.env.GOOGLE_DRIVE_HERO_FOLDER_ID || "1yX4A5BARJCJuKczzbOIuyrrQiURUUO3x";
const REELS_PATH_PREFIX = "Client Work/JW Goa";

export type DriveVideo = {
  id: string;
  name: string;
  title: string;
  parentPath: string;
  thumbnailLink?: string;
};

export type DrivePhotoFolder = {
  id: string;
  title: string;
  coverId?: string;
  images: { id: string; name: string; title: string }[];
};

export type GradeItem = {
  n: string;
  label: string;
  before: string;
  after: string;
};

export type PortfolioMedia = {
  reels: DriveVideo[];
  films: DriveVideo[];
  photos: DrivePhotoFolder[];
  galleryImageIds: string[];
  heroVideoId?: string;
  localHeroVideo?: string;
  localRealEstateVideo?: string;
  localGalleryImages?: string[];
  localPhotos?: DrivePhotoFolder[];
  localGradeTiles?: GradeItem[];
  localMagneticReels?: { cover: string; label: string; videoSrc?: string; images: { src: string; alt?: string; caption?: string; videoSrc?: string }[] }[];
  localVerticalCuts?: { id: string; title: string; tag: string; src: string; videoSrc: string }[];
  localLogos?: string[];
  fetchedAt: number;
  error?: string;
};

type CacheEntry = { data: PortfolioMedia; ids: Set<string> };
let cache: CacheEntry | null = null;
const TTL_MS = 2 * 60 * 1000; // 2 minutes auto-sync cache TTL

function authHeaders() {
  const lk = process.env.LOVABLE_API_KEY;
  const ck = process.env.GOOGLE_DRIVE_API_KEY;
  if (!lk || !ck) throw new Error("Drive connector env not configured");
  return {
    Authorization: `Bearer ${lk}`,
    "X-Connection-Api-Key": ck,
  };
}

async function listPublicFolderHtml(folderId: string) {
  try {
    const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${folderId}`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return [];
    const html = await res.text();

    const files: { id: string; name: string; mimeType: string; thumbnailLink?: string }[] = [];
    const entryRegex = /id="entry-([A-Za-z0-9_-]+)"[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
    let match;

    while ((match = entryRegex.exec(html)) !== null) {
      const id = match[1];
      const name = match[2];
      const entryChunk = html.substring(match.index, match.index + 800);
      const isFolder = entryChunk.includes("drive-sprite-folder");
      const isVideo = entryChunk.includes("video") || Boolean(name.match(/\.(mp4|mov|webm|m4v)$/i));

      files.push({
        id,
        name,
        mimeType: isFolder
          ? "application/vnd.google-apps.folder"
          : isVideo
          ? "video/mp4"
          : "image/jpeg",
        thumbnailLink: `https://lh3.googleusercontent.com/d/${id}=s800`,
      });
    }

    return files;
  } catch (err) {
    console.error(`Failed to fetch public folder ${folderId}:`, err);
    return [];
  }
}

async function listFolder(folderId: string) {
  const lk = process.env.LOVABLE_API_KEY;
  const ck = process.env.GOOGLE_DRIVE_API_KEY;

  if (lk && ck) {
    try {
      const q = encodeURIComponent(`'${folderId}' in parents and trashed=false`);
      const fields = encodeURIComponent("files(id,name,mimeType,thumbnailLink)");
      const url = `${GATEWAY}/drive/v3/files?q=${q}&fields=${fields}&pageSize=1000`;
      const res = await fetch(url, { headers: authHeaders(), signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        const body = (await res.json()) as {
          files?: { id: string; name: string; mimeType: string; thumbnailLink?: string }[];
        };
        return body.files ?? [];
      }
    } catch (err) {
      console.warn(`Gateway fetch failed for ${folderId}, using public fallback:`, err);
    }
  }

  return await listPublicFolderHtml(folderId);
}

function cleanTitle(name: string) {
  return name.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/[_-]+/g, " ").trim();
}

const STATIC_MANIFEST: Record<string, string[]> = {
  "Logos": [
    "/Logos/jw_marriott.JPG",
    "/Logos/hyatt_regency.png",
    "/Logos/acid moons .png",
    "/Logos/mark_weins.jpg",
    "/Logos/the-kin-hotel.JPG",
    "/Logos/channels4_profile (1).jpg",
    "/Logos/channels4_profile.jpg",
    "/Logos/Screenshot 2026-07-28 131329.png",
  ],
  "logos": [
    "/Logos/jw_marriott.JPG",
    "/Logos/hyatt_regency.png",
    "/Logos/acid moons .png",
    "/Logos/mark_weins.jpg",
    "/Logos/the-kin-hotel.JPG",
    "/Logos/channels4_profile (1).jpg",
    "/Logos/channels4_profile.jpg",
    "/Logos/Screenshot 2026-07-28 131329.png",
  ],
  "Hero_video": ["/Hero_video/hero_video.mp4"],
  "Hero video": ["/Hero_video/hero_video.mp4"],
  "real_estate": ["/real_estate/Real Estate.mp4"],
  "real estate": ["/real_estate/Real Estate.mp4"],
  "Real_Estate": ["/real_estate/Real Estate.mp4"],
  "Magnetic_Bar": [
    "/Magnetic_Bar/Agua Walkthrough.mov",
    "/Magnetic_Bar/JW Kitchen Final.mov",
    "/Magnetic_Bar/Reel 2.mp4",
    "/Magnetic_Bar/Satya_Edit_9X16.mp4",
    "/Magnetic_Bar/Sunday Brunch Easter.mp4",
  ],
  "Magnetic Bar": [
    "/Magnetic_Bar/Agua Walkthrough.mov",
    "/Magnetic_Bar/JW Kitchen Final.mov",
    "/Magnetic_Bar/Reel 2.mp4",
    "/Magnetic_Bar/Satya_Edit_9X16.mp4",
    "/Magnetic_Bar/Sunday Brunch Easter.mp4",
  ],
  "Vertical_Cuts": [
    "/Vertical_Cuts/Asilio 13th November Final.mp4",
    "/Vertical_Cuts/Diwali Box - Master.mp4",
    "/Vertical_Cuts/Easter - Final Cut.mp4",
    "/Vertical_Cuts/Edward Maya x Asilo.mp4",
    "/Vertical_Cuts/Goan Affair Recap.mp4",
    "/Vertical_Cuts/JW x Avinash BTS.mp4",
    "/Vertical_Cuts/Levo Reel.mp4",
    "/Vertical_Cuts/Mango Menu - Final Cut.mp4",
    "/Vertical_Cuts/Reel 1_Master.mp4",
    "/Vertical_Cuts/Reel 4 - Food Scroll_Master.mp4",
    "/Vertical_Cuts/Sunday Brunch Easter.mp4",
  ],
  "Vertical_Cuts_thumbs": [
    "/Vertical_Cuts_thumbs/Asilio 13th November Final.jpg",
    "/Vertical_Cuts_thumbs/Diwali Box - Master.jpg",
    "/Vertical_Cuts_thumbs/Easter - Final Cut.jpg",
    "/Vertical_Cuts_thumbs/Edward Maya x Asilo.jpg",
    "/Vertical_Cuts_thumbs/Goan Affair Recap.jpg",
    "/Vertical_Cuts_thumbs/JW x Avinash BTS.jpg",
    "/Vertical_Cuts_thumbs/Levo Reel.jpg",
    "/Vertical_Cuts_thumbs/Mango Menu - Final Cut.jpg",
    "/Vertical_Cuts_thumbs/Reel 1_Master.jpg",
    "/Vertical_Cuts_thumbs/Reel 4 - Food Scroll_Master.jpg",
    "/Vertical_Cuts_thumbs/Sunday Brunch Easter.jpg",
  ],
  "Photos_thumbs": [
    "/Photos_thumbs/DSC08348.jpg",
    "/Photos_thumbs/DSC09028.jpg",
    "/Photos_thumbs/DSC_0425.jpg",
    "/Photos_thumbs/DSC_0427.jpg",
    "/Photos_thumbs/DSC_0429.jpg",
    "/Photos_thumbs/DSC_0437.jpg",
    "/Photos_thumbs/DSC_3615.jpg",
    "/Photos_thumbs/DSC_4479.NEF.jpg",
    "/Photos_thumbs/DSC_4617-Enhanced.jpg",
    "/Photos_thumbs/DSC_4867.NEF.jpg",
    "/Photos_thumbs/DSC_4933.NEF.jpg",
    "/Photos_thumbs/DSC_5029.NEF.jpg",
    "/Photos_thumbs/DSC_5411_1.jpg",
    "/Photos_thumbs/DSC_5467.jpg",
    "/Photos_thumbs/DSC_5534.jpg",
    "/Photos_thumbs/DSC_5542.jpg",
    "/Photos_thumbs/DSC_5639.jpg",
    "/Photos_thumbs/DSC_5728.jpg",
    "/Photos_thumbs/DSC_5785.NEF.jpg",
    "/Photos_thumbs/DSC_5804.jpg",
    "/Photos_thumbs/DSC_5894.jpg",
    "/Photos_thumbs/DSC_6027.jpg",
    "/Photos_thumbs/DSC_9681.jpg",
    "/Photos_thumbs/DSC_9838.jpg",
    "/Photos_thumbs/IMG20210518053502.jpg",
    "/Photos_thumbs/LRM_EXPORT_20181212_205744.jpg",
    "/Photos_thumbs/LRM_EXPORT_20181212_205828.jpg",
    "/Photos_thumbs/LRM_EXPORT_20181212_205939.jpg",
    "/Photos_thumbs/NNB_0118.jpg",
    "/Photos_thumbs/NNB_0142.jpg",
    "/Photos_thumbs/NNB_3230.jpg",
    "/Photos_thumbs/NNB_5375-2.jpg",
    "/Photos_thumbs/NNB_5376-2.jpg",
    "/Photos_thumbs/NNB_5381.jpg",
    "/Photos_thumbs/NNB_5389-2.jpg",
    "/Photos_thumbs/NNB_5403-2.jpg",
    "/Photos_thumbs/NNB_5403.jpg",
    "/Photos_thumbs/NNB_5432-2.jpg",
    "/Photos_thumbs/NNB_5433.jpg",
    "/Photos_thumbs/NNB_5464.jpg",
    "/Photos_thumbs/NNB_5467.jpg",
    "/Photos_thumbs/NNB_7051 (1).jpg",
    "/Photos_thumbs/NNB_7060.jpg",
    "/Photos_thumbs/NNB_7163 (1).jpg",
    "/Photos_thumbs/NNB_7172 (1).jpg",
    "/Photos_thumbs/NNB_7180 (1).jpg",
    "/Photos_thumbs/NNB_7207.jpg",
    "/Photos_thumbs/NNB_7210.jpg",
    "/Photos_thumbs/NNB_7218.jpg",
    "/Photos_thumbs/PSX_20191108_175000.jpg",
    "/Photos_thumbs/PSX_20200716_213809 (1)1.jpg",
    "/Photos_thumbs/PSX_20200716_214348.jpg",
    "/Photos_thumbs/PSX_20200725_222618.jpg",
    "/Photos_thumbs/PSX_20200731_223514.jpg",
    "/Photos_thumbs/PSX_20201114_214019.jpg",
    "/Photos_thumbs/PSX_20201115_104109.jpg",
    "/Photos_thumbs/PSX_20201115_104354.jpg",
    "/Photos_thumbs/PSX_20201115_193457.jpg",
    "/Photos_thumbs/PSX_20210214_175307.jpg",
    "/Photos_thumbs/PSX_20211205_225814.jpg",
    "/Photos_thumbs/PSX_20211206_235414.jpg",
    "/Photos_thumbs/PSX_20211207_000337.jpg",
    "/Photos_thumbs/PSX_20211209_211715.jpg",
  ],
};

const STATIC_SUBFOLDERS_MANIFEST: Record<string, Record<string, string[]>> = {
  "Before_After": {
    "V1": [
      "/Before_After/V1/Still 2026-07-26 212641_2.11.3.jpg",
      "/Before_After/V1/Still 2026-07-26 212641_2.11.4.jpg",
    ],
    "V2": [
      "/Before_After/V2/Still 2026-07-26 213041_1.38.2.jpg",
      "/Before_After/V2/Still 2026-07-26 213041_1.38.3.jpg",
    ],
    "V3": [
      "/Before_After/V3/Still 2026-07-26 213419_1.27.2.jpg",
      "/Before_After/V3/Still 2026-07-26 213419_1.27.1.jpg",
    ],
  },
};

function getLocalFiles(folderName: string): string[] {
  try {
    const candidates = [
      path.join(process.cwd(), "public", folderName),
      path.join(process.cwd(), ".output", "public", folderName),
    ];
    for (const targetDir of candidates) {
      if (fs.existsSync(targetDir)) {
        const files = fs
          .readdirSync(targetDir)
          .filter((file) => !file.startsWith(".") && file !== ".gitkeep")
          .map((file) => `/${folderName}/${file}`);
        if (files.length > 0) return files;
      }
    }
  } catch {}
  return STATIC_MANIFEST[folderName] || [];
}

function getLocalSubfolderFiles(parentFolder: string): Record<string, string[]> {
  try {
    const candidates = [
      path.join(process.cwd(), "public", parentFolder),
      path.join(process.cwd(), ".output", "public", parentFolder),
    ];
    for (const parentDir of candidates) {
      if (fs.existsSync(parentDir)) {
        const result: Record<string, string[]> = {};
        const entries = fs.readdirSync(parentDir, { withFileTypes: true });

        for (const entry of entries) {
          if (entry.isDirectory() && !entry.name.startsWith(".")) {
            const subDir = path.join(parentDir, entry.name);
            const files = fs
              .readdirSync(subDir)
              .filter((f) => !f.startsWith(".") && f !== ".gitkeep")
              .sort()
              .map((f) => `/${parentFolder}/${entry.name}/${f}`);
            if (files.length > 0) {
              result[entry.name] = files;
            }
          }
        }
        if (Object.keys(result).length > 0) return result;
      }
    }
  } catch {}
  return STATIC_SUBFOLDERS_MANIFEST[parentFolder] || {};
}

function getLocalGradeTiles(): GradeItem[] {
  const subfolders = getLocalSubfolderFiles("Before_After");
  const result: GradeItem[] = [];

  const keys = Object.keys(subfolders).sort(); // ["V1", "V2", "V3"]
  keys.forEach((key, index) => {
    const files = subfolders[key];
    if (files && files.length >= 2) {
      const isSwapped = key.toUpperCase() === "V3";
      result.push({
        n: `0${index + 1}`,
        label: key.toUpperCase(),
        before: files[isSwapped ? 1 : 0],
        after: files[isSwapped ? 0 : 1],
      });
    } else if (files && files.length === 1) {
      result.push({
        n: `0${index + 1}`,
        label: key.toUpperCase(),
        before: files[0],
        after: files[0],
      });
    }
  });

  return result;
}

function getLocalMagneticReels() {
  const files = [...getLocalFiles("Magnetic_Bar"), ...getLocalFiles("Magnetic Bar")];
  return files.map((file, idx) => {
    const filename = path.basename(file);
    const label = cleanTitle(filename).toUpperCase();
    const isVideo = /\.(mp4|mov|webm|m4v)$/i.test(filename);

    return {
      cover: file,
      label: label || `REEL 0${idx + 1}`,
      videoSrc: isVideo ? file : undefined,
      images: [
        {
          src: file,
          alt: label,
          caption: label,
          videoSrc: isVideo ? file : undefined,
        },
      ],
    };
  });
}

function getLocalVerticalCuts() {
  const files = getLocalFiles("Vertical_Cuts").filter((f) =>
    /\.(mp4|mov|webm|m4v)$/i.test(f)
  );
  const thumbFiles = getLocalFiles("Vertical_Cuts_thumbs").filter((f) =>
    /\.(jpg|jpeg|png|webp)$/i.test(f)
  );

  return files.map((file, i) => {
    const filename = file.split("/").pop() || "";
    const stem = filename.substring(0, filename.lastIndexOf("."));
    const cleanTitle = stem.replace(/_/g, " ").trim();

    const matchingThumb = thumbFiles.find((t) => t.includes(stem));
    const poster = matchingThumb || file;

    return {
      id: String(i + 1).padStart(2, "0"),
      title: cleanTitle,
      tag: "VERTICAL CUT",
      src: poster,
      videoSrc: file,
      poster: poster,
    };
  });
}

function getLocalLogos() {
  return [
    ...getLocalFiles("Logos"),
    ...getLocalFiles("logos"),
    ...getLocalFiles("Client_Logos"),
  ].filter((f) => /\.(png|jpg|jpeg|svg|webp|avif)$/i.test(f));
}

async function walk(): Promise<PortfolioMedia> {
  const reels: DriveVideo[] = [];
  const films: DriveVideo[] = [];
  const photos: DrivePhotoFolder[] = [];
  const galleryImageIds: string[] = [];
  let heroVideoId: string | undefined;

  // Local codebase asset scans
  const heroVideos = [...getLocalFiles("Hero_video"), ...getLocalFiles("Hero video")];
  const localHeroVideo = heroVideos.length > 0 ? heroVideos[0] : undefined;

  const realEstateVideos = [...getLocalFiles("real_estate"), ...getLocalFiles("real estate"), ...getLocalFiles("Real_Estate")];
  const localRealEstateVideo = realEstateVideos.length > 0 ? realEstateVideos[0] : undefined;

  const rawPhotos = [
    ...getLocalFiles("Photos"),
    ...getLocalFiles("photos"),
  ].filter((f) => /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(f));

  const thumbFiles = getLocalFiles("Photos_thumbs").filter((f) =>
    /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(f)
  );

  // Map every photo in Photos to its optimized thumbnail if available, otherwise raw file
  const localGalleryImages = rawPhotos.length > 0 
    ? rawPhotos.map((raw) => {
        const filename = raw.split("/").pop() || "";
        const stem = filename.substring(0, filename.lastIndexOf("."));
        const matchingThumb = thumbFiles.find((t) => t.includes(stem));
        return matchingThumb || raw;
      })
    : (thumbFiles.length > 0 ? thumbFiles : []);

  // Fetch hero background video from the dedicated hero folder
  if (HERO_FOLDER_ID) {
    try {
      const heroFiles = await listFolder(HERO_FOLDER_ID);
      const firstVideo = heroFiles.find((f) => f.mimeType.startsWith("video/"));
      if (firstVideo) heroVideoId = firstVideo.id;
    } catch (err) {
      console.error("Failed to list HERO_FOLDER_ID:", err);
    }
  }

  // Fetch gallery images from the dedicated gallery folder
  if (GALLERY_FOLDER_ID) {
    try {
      const galleryFiles = await listFolder(GALLERY_FOLDER_ID);
      for (const f of galleryFiles) {
        if (f.mimeType.startsWith("image/")) {
          galleryImageIds.push(f.id);
        }
      }
    } catch (err) {
      console.error("Failed to list GALLERY_FOLDER_ID:", err);
    }
  }

  // If a specific PHOTOS_FOLDER_ID is provided, fetch photos/folders directly
  if (PHOTOS_FOLDER_ID) {
    try {
      const items = await listFolder(PHOTOS_FOLDER_ID);
      const directImages: { id: string; name: string; title: string }[] = [];

      for (const item of items) {
        if (item.mimeType === "application/vnd.google-apps.folder") {
          const subFiles = await listFolder(item.id);
          const images = subFiles
            .filter((f) => f.mimeType.startsWith("image/") || f.mimeType.startsWith("video/"))
            .map((f) => ({ id: f.id, name: f.name, title: cleanTitle(f.name) }));

          if (images.length > 0) {
            photos.push({
              id: item.id,
              title: cleanTitle(item.name),
              coverId: images[0]?.id,
              images,
            });
          }
        } else if (item.mimeType.startsWith("image/") || item.mimeType.startsWith("video/")) {
          directImages.push({ id: item.id, name: item.name, title: cleanTitle(item.name) });
        }
      }

      if (directImages.length > 0) {
        for (let i = 0; i < directImages.length; i += 5) {
          const chunk = directImages.slice(i, i + 5);
          photos.push({
            id: chunk[0].id,
            title: chunk[0].title,
            coverId: chunk[0].id,
            images: chunk,
          });
        }
      }
    } catch (err) {
      console.error("Failed to list PHOTOS_FOLDER_ID:", err);
    }
  }

  // If a specific REELS_FOLDER_ID is provided, fetch reels directly from that folder
  if (REELS_FOLDER_ID) {
    try {
      const reelFiles = await listFolder(REELS_FOLDER_ID);
      for (const f of reelFiles) {
        if (f.mimeType.startsWith("video/")) {
          reels.push({
            id: f.id,
            name: f.name,
            title: cleanTitle(f.name),
            parentPath: "Reels",
            thumbnailLink: f.thumbnailLink,
          });
        }
      }
    } catch (err) {
      console.error("Failed to list REELS_FOLDER_ID:", err);
    }
  }

  const queue: { id: string; path: string }[] = [{ id: ROOT_FOLDER_ID, path: "" }];

  while (queue.length) {
    const { id, path } = queue.shift()!;
    let files;
    try {
      files = await listFolder(id);
    } catch (err) {
      console.error(err);
      continue;
    }
    for (const f of files) {
      const childPath = path ? `${path}/${f.name}` : f.name;
      if (f.mimeType === "application/vnd.google-apps.folder") {
        queue.push({ id: f.id, path: childPath });
      } else if (f.mimeType.startsWith("video/")) {
        const video: DriveVideo = {
          id: f.id,
          name: f.name,
          title: cleanTitle(f.name),
          parentPath: path,
          thumbnailLink: f.thumbnailLink,
        };
        if (path === REELS_PATH_PREFIX || path.startsWith(REELS_PATH_PREFIX + "/")) {
          if (!REELS_FOLDER_ID) reels.push(video);
        } else {
          films.push(video);
        }
      }
    }
  }

  const localGradeTiles = getLocalGradeTiles();
  const localMagneticReels = getLocalMagneticReels();
  const localVerticalCuts = getLocalVerticalCuts();
  const localLogos = getLocalLogos();

  return {
    reels,
    films,
    photos,
    galleryImageIds,
    heroVideoId,
    localHeroVideo,
    localRealEstateVideo,
    localGalleryImages: localGalleryImages.length > 0 ? localGalleryImages : undefined,
    localGradeTiles: localGradeTiles.length > 0 ? localGradeTiles : undefined,
    localMagneticReels: localMagneticReels.length > 0 ? localMagneticReels : undefined,
    localVerticalCuts: localVerticalCuts.length > 0 ? localVerticalCuts : undefined,
    localLogos: localLogos.length > 0 ? localLogos : undefined,
    fetchedAt: Date.now(),
  };
}

export async function getPortfolioMedia(): Promise<PortfolioMedia> {
  if (cache && Date.now() - cache.data.fetchedAt < TTL_MS) return cache.data;
  try {
    const data = await walk();
    const photoImgIds = (data.photos ?? []).flatMap((p) => [p.coverId, ...p.images.map((img) => img.id)]).filter(Boolean) as string[];
    const ids = new Set<string>([
      ...data.reels.map((v) => v.id),
      ...data.films.map((v) => v.id),
      ...photoImgIds,
      ...(data.galleryImageIds ?? []),
      ...(data.heroVideoId ? [data.heroVideoId] : []),
    ]);
    cache = { data, ids };
    return data;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const fallback: PortfolioMedia = {
      reels: [],
      films: [],
      photos: [],
      galleryImageIds: [],
      fetchedAt: Date.now(),
      error: message,
    };
    if (!cache) cache = { data: fallback, ids: new Set() };
    return fallback;
  }
}

export async function isAllowedMediaId(id: string): Promise<boolean> {
  if (!cache || Date.now() - cache.data.fetchedAt >= TTL_MS) {
    await getPortfolioMedia();
  }
  return cache?.ids.has(id) ?? false;
}

export function driveFetch(path: string, init?: RequestInit) {
  return fetch(`${GATEWAY}${path}`, {
    ...init,
    headers: { ...authHeaders(), ...(init?.headers as Record<string, string> | undefined) },
  });
}

export async function getThumbnailUrl(id: string): Promise<string | null> {
  const media = await getPortfolioMedia();
  const v = [...media.reels, ...media.films].find((m) => m.id === id);
  return v?.thumbnailLink ?? null;
}
