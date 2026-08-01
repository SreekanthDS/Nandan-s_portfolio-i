import fs from 'fs';
import path from 'path';

const publicDir = path.resolve('public');
const outputManifest = path.resolve('src/assets/media-manifest.json');

// Read existing manifest if present to preserve user YouTube links
let existingManifest = {};
if (fs.existsSync(outputManifest)) {
  try {
    existingManifest = JSON.parse(fs.readFileSync(outputManifest, 'utf-8'));
  } catch {
    existingManifest = {};
  }
}

function getFiles(dir, filter = () => true) {
  const fullPath = path.join(publicDir, dir);
  if (!fs.existsSync(fullPath)) return [];
  return fs.readdirSync(fullPath)
    .filter(file => !file.startsWith('.') && file !== '.gitkeep' && filter(file))
    .map(file => `/${dir}/${file}`);
}

// 1. Logos
const logos = getFiles('Logos', file => /\.(png|jpe?g|gif|webp|svg)$/i.test(file));

// 2. Photos — prefer the web-optimised copies (Photos_web) so the site never
// ships 3712x5568 originals to a browser; fall back to the originals.
const webPhotosDir = path.join(publicDir, 'Photos_web');
const photos = fs.existsSync(webPhotosDir)
  ? getFiles('Photos_web', file => /\.(png|jpe?g|gif|webp)$/i.test(file))
  : getFiles('Photos', file => /\.(png|jpe?g|gif|webp)$/i.test(file));

// 3. Vertical Cuts
let verticalCuts = existingManifest.verticalCuts || [];
const verticalCutsDir = path.join(publicDir, 'Vertical_Cuts');
if (fs.existsSync(verticalCutsDir)) {
  const verticalCutsFiles = fs.readdirSync(verticalCutsDir)
    .filter(file => !file.startsWith('.') && file !== '.gitkeep' && /\.(mp4|mov|webm)$/i.test(file));

  if (verticalCutsFiles.length > 0) {
    const thumbsDir = path.join(publicDir, 'Vertical_Cuts_thumbs');
    const thumbsFiles = fs.existsSync(thumbsDir) ? fs.readdirSync(thumbsDir) : [];

    verticalCuts = verticalCutsFiles.map((file, i) => {
      const nameWithoutExt = file.substring(0, file.lastIndexOf('.'));
      const thumbFile = thumbsFiles.find(t => t.toLowerCase().startsWith(nameWithoutExt.toLowerCase()));
      
      const existing = (existingManifest.verticalCuts || []).find(v => v.id === String(i + 1) || v.title === nameWithoutExt.replace(/[_-]/g, ' '));
      
      return {
        id: String(i + 1),
        title: nameWithoutExt.replace(/[_-]/g, ' '),
        tag: "VERTICAL CUT",
        src: thumbFile ? `/Vertical_Cuts_thumbs/${thumbFile}` : `/Vertical_Cuts/${file}`,
        videoSrc: `/Vertical_Cuts/${file}`,
        poster: thumbFile ? `/Vertical_Cuts_thumbs/${thumbFile}` : undefined,
        youtubeUrl: existing?.youtubeUrl || undefined,
        youtubeId: existing?.youtubeId || undefined,
      };
    });
  }
}

// 4. Before / After Grades
const grades = [];
const beforeAfterDir = path.join(publicDir, 'Before_After');
if (fs.existsSync(beforeAfterDir)) {
  const subdirs = fs.readdirSync(beforeAfterDir).filter(f => fs.statSync(path.join(beforeAfterDir, f)).isDirectory());
  subdirs.sort().forEach((dir, i) => {
    const files = fs.readdirSync(path.join(beforeAfterDir, dir))
      .filter(f => /\.(png|jpe?g|webp)$/i.test(f));
    if (files.length >= 2) {
      files.sort();
      const isSwapped = dir === 'V3';
      grades.push({
        n: String(i + 1).padStart(2, '0'),
        label: `Grade ${dir}`,
        before: `/Before_After/${dir}/${files[isSwapped ? 1 : 0]}`,
        after: `/Before_After/${dir}/${files[isSwapped ? 0 : 1]}`
      });
    }
  });
}

// 5. Magnetic Reels
let magneticReels = existingManifest.magneticReels || [];
const magneticBarFiles = getFiles('Magnetic_Bar', file => /\.(mp4|mov|webm)$/i.test(file));
if (magneticBarFiles.length > 0) {
  magneticReels = magneticBarFiles.map((videoPath, i) => {
    const filename = videoPath.split('/').pop();
    const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.'));
    
    const coverPhoto = photos[i % photos.length] || '/gallery-wedding.jpg';
    const slide2 = photos[(i + 1) % photos.length] || '/gallery-portrait.jpg';
    const slide3 = photos[(i + 2) % photos.length] || '/gallery-travel.jpg';
    
    const existing = (existingManifest.magneticReels || []).find(m => m.label === nameWithoutExt.replace(/[_-]/g, ' '));
    
    return {
      cover: coverPhoto,
      label: nameWithoutExt.replace(/[_-]/g, ' '),
      videoSrc: videoPath,
      youtubeUrl: existing?.youtubeUrl || undefined,
      youtubeId: existing?.youtubeId || undefined,
      images: [
        { src: coverPhoto, alt: nameWithoutExt, caption: nameWithoutExt, videoSrc: videoPath, youtubeUrl: existing?.youtubeUrl },
        { src: slide2, alt: `${nameWithoutExt} Frame 2`, caption: "Motion Frame" },
        { src: slide3, alt: `${nameWithoutExt} Frame 3`, caption: "Final Frame" }
      ]
    };
  });
}

// 6. Cinematic Cuts
let cinematicCuts = existingManifest.cinematicCuts || existingManifest.cinematiccuts || [
  {
    "id": "1",
    "title": "Direction & Colour Grading",
    "tag": "16:9 FEATURE",
    "youtubeUrl": "https://youtu.be/SfTPpYL9FTw?si=KC2pvI1gU343UbWB"
  },
  {
    "id": "2",
    "title": "Agua Walkthrough",
    "tag": "16:9 FEATURE",
    "youtubeUrl": "https://youtu.be/jneIrVAncBk?si=x5mBgWDFVgrFwihM"
  },
  {
    "id": "3",
    "title": "Diwali Box Master",
    "tag": "16:9 FEATURE",
    "youtubeUrl": "https://youtu.be/UZLwyXHU3lo?si=m65rVl52IirvaL6v"
  }
];

// 7. Featured Reels (4 cards)
let featuredReels = existingManifest.featuredReels || existingManifest.featuredreels || [
  {
    "id": "1",
    "title": "PORTRAIT STUDY",
    "youtubeUrl": "https://youtu.be/ZAEffIrUddo?si=1wu4mlfDMKSTy_ru"
  },
  {
    "id": "2",
    "title": "NEW REEL",
    "youtubeUrl": "https://youtu.be/Zlk9RT2I3Mo?si=1pJTJBVmQJPLNRlk"
  },
  {
    "id": "3",
    "title": "MARK WIENS",
    "youtubeUrl": "https://youtube.com/@markwiens?si=aUKVxX4wErtcqcHh"
  },
  {
    "id": "4",
    "title": "LATEST REEL",
    "youtubeUrl": "https://youtu.be/DJh0kUREaas?si=hK962trWeBUHfQZ-"
  },
  {
    "id": "5",
    "title": "BEHIND SET",
    "youtubeUrl": "https://youtu.be/1NqU4Iyeb18?si=yodY2W-8Bur638x6"
  }
];

const manifest = {
  heroVideoUrl: existingManifest.heroVideoUrl || undefined,
  cinematicVideoUrl: existingManifest.cinematicVideoUrl || undefined,
  cinematicCuts,
  featuredReels,
  logos,
  photos,
  verticalCuts,
  grades,
  magneticReels
};

fs.mkdirSync(path.dirname(outputManifest), { recursive: true });
fs.writeFileSync(outputManifest, JSON.stringify(manifest, null, 2));
console.log('Successfully generated media-manifest.json!');

