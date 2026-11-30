export interface VideoItem {
  id?: string;
  title?: string;
  tag?: string;
  src?: string;
  videoSrc?: string;
  poster?: string;
  youtubeUrl?: string;
  youtubeId?: string;
}

export interface GradeItem {
  n: string;
  label: string;
  before: string;
  after: string;
}

export interface MagneticImage {
  src: string;
  alt?: string;
  caption?: string;
  videoSrc?: string;
  youtubeUrl?: string;
  youtubeId?: string;
}

export interface MagneticFolder {
  cover: string;
  label: string;
  images: MagneticImage[];
  videoSrc?: string;
  youtubeUrl?: string;
  youtubeId?: string;
}

export interface MediaManifest {
  heroVideoUrl?: string;
  cinematicVideoUrl?: string;
  cinematicCuts?: VideoItem[];
  featuredReels?: VideoItem[];
  logos?: string[];
  photos?: string[];
  verticalCuts?: VideoItem[];
  grades?: GradeItem[];
  magneticReels?: MagneticFolder[];
}
