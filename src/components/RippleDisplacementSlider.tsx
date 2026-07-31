"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { isLowEndDevice } from "@/lib/performance";

export interface RippleSlide {
  title: string;
  description?: string;
  image: string;
}

export interface RippleDisplacementSliderProps {
  className?: string;
  slides?: RippleSlide[];
  interval?: number;
}

const DEFAULT_SLIDES: RippleSlide[] = [
  { title: "", image: "" },
];

/* ─────────────────────────────────────────────────────────────
   CSS-only fallback slider — used on mobile / low-end devices.
   Zero WebGL, zero Three.js, zero GSAP. Just CSS transitions.
───────────────────────────────────────────────────────────── */
function CSSSlider({ slides, interval = 4000, className }: RippleDisplacementSliderProps) {
  const validSlides = slides?.filter((s) => s.image) ?? [];
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => {
    setCurrent((i) => (i + 1) % Math.max(validSlides.length, 1));
  }, [validSlides.length]);

  useEffect(() => {
    if (validSlides.length <= 1) return;
    const timer = setInterval(next, interval);
    return () => clearInterval(timer);
  }, [next, interval, validSlides.length]);

  if (validSlides.length === 0) {
    return (
      <div
        className={cn("relative w-full h-full min-h-[320px] bg-black overflow-hidden", className)}
      />
    );
  }

  return (
    <div
      className={cn("relative w-full h-full min-h-[320px] bg-black overflow-hidden cursor-pointer select-none", className)}
      onClick={next}
      aria-label="Photo gallery — tap to advance"
    >
      {validSlides.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{
            opacity: i === current ? 1 : 0,
            transition: "opacity 0.8s ease-in-out",
            zIndex: i === current ? 1 : 0,
          }}
        >
          <img
            src={slide.image}
            alt={slide.title || `Photo ${i + 1}`}
            className="w-full h-full object-cover"
            loading={i === 0 ? "eager" : "lazy"}
            draggable={false}
          />
          {/* Gradient scrim */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.6) 100%)",
            }}
          />
          {slide.title && (
            <div className="absolute bottom-5 left-5 z-10">
              <h2
                className="text-white font-bold"
                style={{
                  fontSize: "clamp(1.2rem, 3vw, 2.5rem)",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.1,
                  textShadow: "0 2px 12px rgba(0,0,0,0.7)",
                }}
              >
                {slide.title}
              </h2>
              {slide.description && (
                <p
                  className="mt-1 text-white/75 text-xs max-w-xs"
                  style={{ textShadow: "0 1px 6px rgba(0,0,0,0.8)" }}
                >
                  {slide.description}
                </p>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Dot indicator */}
      {validSlides.length > 1 && (
        <div className="absolute bottom-3 right-4 z-10 flex gap-1.5">
          {validSlides.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              aria-label={`Go to photo ${i + 1}`}
              style={{
                width: i === current ? 18 : 7,
                height: 7,
                borderRadius: 4,
                background: i === current ? "var(--y, #f5c518)" : "rgba(255,255,255,0.45)",
                border: "none",
                padding: 0,
                transition: "width 0.25s ease",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Full Three.js / WebGL ripple slider — desktop-only.
   Lazy-loaded so mobile devices never import Three.js.
───────────────────────────────────────────────────────────── */
export const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const fragmentShader = `
uniform sampler2D uTexCurrent;
uniform sampler2D uTexNext;
uniform float uProgress;
uniform vec2 uResolution;
uniform vec2 uImageRes;
uniform float uWaveFreq;
uniform float uWavePow;
uniform float uWaveWidth;
uniform float uFalloff;
uniform float uBoostStrength;
uniform float uCrossfadeWidth;
uniform float uMobile;

varying vec2 vUv;

vec2 getImageUv(vec2 uv, vec2 screenRes, vec2 imgRes, vec2 boxMin, vec2 boxMax) {
  vec2 boxUv = (uv - boxMin) / (boxMax - boxMin);
  vec2 boxSize = (boxMax - boxMin) * screenRes;
  float boxAspect = boxSize.x / boxSize.y;
  float imgAspect = imgRes.x / imgRes.y;
  vec2 scale = vec2(1.0);
  if (boxAspect > imgAspect) {
    scale.y = imgAspect / boxAspect;
  } else {
    scale.x = boxAspect / imgAspect;
  }
  return (boxUv - 0.5) * scale + 0.5;
}

bool isInsideBox(vec2 uv, vec2 boxMin, vec2 boxMax) {
  return uv.x >= boxMin.x && uv.x <= boxMax.x && uv.y >= boxMin.y && uv.y <= boxMax.y;
}

void main() {
  vec2 boxMin = mix(vec2(0.0), vec2(0.0), uMobile);
  vec2 boxMax = mix(vec2(1.0), vec2(1.0), uMobile);

  float aspectRatio = uResolution.y / uResolution.x;
  vec2 coord = vec2(vUv.x, vUv.y * aspectRatio);
  vec2 center = vec2(0.5, 0.5 * aspectRatio);
  
  float dist = distance(coord, center);
  float time = uProgress;

  vec2 displaced = coord;
  float brightness = 0.0;
  float blend = 0.0;

  if (time > 0.001) {
    float trailing = dist - time;
    if (trailing < uWaveWidth && trailing < 0.0) {
      float age = -trailing;
      float decay = exp(-age * uFalloff);
      float wave = sin(age * uWaveFreq) * decay;
      vec2 direction = normalize(coord - center);
      displaced += direction * wave * uWavePow;
      brightness = abs(wave) * uBoostStrength * decay;
    }
    blend = smoothstep(0.0, uCrossfadeWidth, -trailing);
  }
  
  vec2 finalUv = vec2(displaced.x, displaced.y / aspectRatio);
  vec2 imageUv = getImageUv(finalUv, uResolution, uImageRes, boxMin, boxMax);
  
  vec4 currentColor = texture2D(uTexCurrent, imageUv);
  vec4 nextColor = texture2D(uTexNext, imageUv);

  vec4 color = mix(currentColor, nextColor, blend);
  color.rgb += color.rgb * brightness;

  if (!isInsideBox(finalUv, boxMin, boxMax)) {
    color = vec4(0.0);
  }

  gl_FragColor = color;
}
`;

const rippleConfig = {
  waveFreq: 25.0,
  wavePow: 0.035,
  waveWidth: 0.5,
  falloff: 10.0,
  boostStrength: 0.5,
  crossfadeWidth: 0.05,
  duration: 1.2,
  endValue: 1.0,
  ease: "power2.inOut",
};

function WebGLSlider({ className, slides = DEFAULT_SLIDES, interval = 4000 }: RippleDisplacementSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [texturesLoaded, setTexturesLoaded] = useState(false);
  
  // Store refs to avoid stale closures
  const THREE_ref = useRef<typeof import("three") | null>(null);
  const materialRef = useRef<import("three").ShaderMaterial | null>(null);
  const texturesRef = useRef<import("three").Texture[]>([]);
  const isTransitioning = useRef(false);

  const renderSplitTitle = (title: string) => {
    return title.split("").map((char, i) => (
      <span key={i} className="inline-block overflow-hidden relative">
        <span className="char inline-block will-change-transform relative">{char === " " ? "\u00A0" : char}</span>
      </span>
    ));
  };

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current || slides.length === 0) return;

    let cleanup: (() => void) | undefined;

    // Dynamically import Three.js + gsap — they won't be loaded on mobile
    Promise.all([import("three"), import("gsap")]).then(([THREE, { default: gsap }]) => {
      THREE_ref.current = THREE;
      if (!canvasRef.current || !containerRef.current) return;

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 10);
      camera.position.z = 1;

      const renderer = new THREE.WebGLRenderer({ 
        canvas: canvasRef.current,
        antialias: false,
        alpha: true 
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setClearColor(0x000000, 0);

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin("anonymous");
      
      const loadFirstTexture = new Promise<import("three").Texture>((resolve) => {
        loader.load(
          slides[0].image, 
          (texture) => {
            texture.minFilter = THREE.LinearFilter;
            texture.magFilter = THREE.LinearFilter;
            texture.wrapS = THREE.ClampToEdgeWrapping;
            texture.wrapT = THREE.ClampToEdgeWrapping;
            resolve(texture);
          },
          undefined,
          () => resolve(new THREE.Texture())
        );
      });

      loadFirstTexture.then((firstTex) => {
        if (!containerRef.current) return;
        const allTextures = slides.map((slide, idx) => {
          if (idx === 0) return firstTex;
          const tex = loader.load(slide.image);
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          return tex;
        });
        
        texturesRef.current = allTextures;
        
        const width = containerRef.current!.clientWidth;
        const height = containerRef.current!.clientHeight;

        const getTexSize = (tex: import("three").Texture) => {
          const img = tex?.image as HTMLImageElement | undefined;
          const w = img?.naturalWidth || img?.width || 1920;
          const h = img?.naturalHeight || img?.height || 1080;
          return new THREE.Vector2(w, h);
        };

        const initialRes = getTexSize(firstTex);

        const material = new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            uTexCurrent: { value: allTextures[0] },
            uTexNext: { value: allTextures[1 % slides.length] },
            uProgress: { value: 0 },
            uResolution: { value: new THREE.Vector2(width, height) },
            uImageRes: { value: initialRes },
            uWaveFreq: { value: rippleConfig.waveFreq },
            uWavePow: { value: rippleConfig.wavePow },
            uWaveWidth: { value: rippleConfig.waveWidth },
            uFalloff: { value: rippleConfig.falloff },
            uBoostStrength: { value: rippleConfig.boostStrength },
            uCrossfadeWidth: { value: rippleConfig.crossfadeWidth },
            uMobile: { value: 0.0 },
          },
          transparent: true,
        });
        materialRef.current = material;

        const geometry = new THREE.PlaneGeometry(1, 1);
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        const resize = () => {
          if (!containerRef.current) return;
          const w = containerRef.current.clientWidth;
          const h = containerRef.current.clientHeight;
          renderer.setSize(w, h, false);
          material.uniforms.uResolution.value.set(w, h);
          const ratio = h / w;
          const cx = 0.5, cy = 0.5 * ratio;
          const maxDist = Math.sqrt(cx * cx + cy * cy);
          rippleConfig.endValue = maxDist + rippleConfig.waveWidth;
          rippleConfig.duration = 1.2;
        };
        resize();
        window.addEventListener("resize", resize);

        let isVisible = true;
        const observer = new IntersectionObserver(([entry]) => {
          isVisible = entry.isIntersecting;
        }, { threshold: 0.05 });
        if (containerRef.current) observer.observe(containerRef.current);

        const tick = () => {
          if (isVisible && !document.hidden) {
            renderer.render(scene, camera);
          }
        };
        gsap.ticker.add(tick);

        setTexturesLoaded(true);

        const ctx = gsap.context(() => {
          const chars = document.querySelectorAll(".char");
          gsap.fromTo(
            chars,
            { y: "100%" },
            { y: "0%", duration: 0.8, stagger: 0.025, ease: "power2.out" }
          );
        }, contentRef);

        cleanup = () => {
          window.removeEventListener("resize", resize);
          observer.disconnect();
          gsap.ticker.remove(tick);
          texturesRef.current.forEach((t) => t.dispose());
          renderer.dispose();
          geometry.dispose();
          material.dispose();
          ctx.revert();
        };
      });
    });

    return () => cleanup?.();
  }, [slides]);

  const handleNextSlide = useCallback(() => {
    if (isTransitioning.current || !materialRef.current || !texturesRef.current.length) return;
    isTransitioning.current = true;

    const nextIndex = (currentIndex + 1) % slides.length;

    import("gsap").then(({ default: gsap }) => {
      const chars = contentRef.current?.querySelectorAll(".char");
        
      const tl = gsap.timeline({
        onComplete: () => {
          setCurrentIndex(nextIndex);
          setTimeout(() => {
            const newChars = contentRef.current?.querySelectorAll(".char");
            if (!newChars) return;
            gsap.set(newChars, { y: "100%" });
            gsap.to(newChars, {
              y: "0%",
              duration: 0.5,
              stagger: 0.015,
              ease: "power3.out",
            });
          }, 50);
        }
      });
        
      tl.to(chars || [], {
        y: "-100%",
        duration: 0.3,
        stagger: 0.01,
        ease: "power2.in",
      });

      const material = materialRef.current!;
      const nextTex = texturesRef.current[nextIndex];
      if (nextTex?.image) {
        const img = nextTex.image as HTMLImageElement;
        const w = img.naturalWidth || img.width || 1920;
        const h = img.naturalHeight || img.height || 1080;
        material.uniforms.uImageRes.value.set(w, h);
      }
      material.uniforms.uTexNext.value = nextTex;
      
      gsap.to(material.uniforms.uProgress, {
        value: rippleConfig.endValue,
        duration: rippleConfig.duration,
        ease: rippleConfig.ease,
        onComplete: () => {
          material.uniforms.uTexCurrent.value = texturesRef.current[nextIndex];
          material.uniforms.uProgress.value = 0;
          isTransitioning.current = false;
        }
      });
    });
  }, [currentIndex, slides.length]);

  useEffect(() => {
    if (!texturesLoaded) return;
    const timer = setTimeout(() => {
      handleNextSlide();
    }, interval);
    return () => clearTimeout(timer);
  }, [currentIndex, texturesLoaded, handleNextSlide, interval]);

  return (
    <div 
      ref={containerRef} 
      className={cn("slider relative w-full h-full min-h-[350px] overflow-hidden bg-[#e0ddcf] dark:bg-black cursor-pointer select-none", className)}
      onClick={handleNextSlide}
    >
      <canvas ref={canvasRef} className="block w-full h-full absolute inset-0 z-0" />
      
      {((slides[currentIndex]?.title ?? "").trim().length > 0 || (slides[currentIndex]?.description ?? "").trim().length > 0) && (
        <div 
          ref={contentRef}
          className="slide-content absolute inset-0 w-full h-full mix-blend-difference select-none pointer-events-none z-[2]"
          style={{ opacity: texturesLoaded ? 1 : 0, transition: "opacity 0.5s ease" }}
        >
          <div className="slide-title absolute bottom-6 left-6 w-max text-white">
            {Boolean(slides[currentIndex]?.title) && (
              <h1 className="text-[clamp(1.5rem,3vw,3.5rem)] font-bold tracking-[-0.02em] leading-tight">
                {renderSplitTitle(slides[currentIndex]?.title ?? "")}
              </h1>
            )}
            {Boolean(slides[currentIndex]?.description) && (
              <p className="mt-1 text-xs sm:text-sm max-w-md opacity-80 font-normal">
                {slides[currentIndex].description}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main export — auto-selects CSS or WebGL based on device
───────────────────────────────────────────────────────────── */
export function RippleDisplacementSlider(props: RippleDisplacementSliderProps) {
  // Check device capability synchronously on first render.
  // isLowEndDevice() is safe to call before useEffect (only reads navigator/window).
  const [useCSSFallback] = useState(() => {
    if (typeof window === "undefined") return false;
    const isPhone = window.innerWidth < 768;
    const lowEnd = isLowEndDevice();
    return isPhone || lowEnd;
  });

  if (useCSSFallback) {
    return <CSSSlider {...props} />;
  }

  return <WebGLSlider {...props} />;
}

export default RippleDisplacementSlider;
