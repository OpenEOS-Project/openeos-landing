"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

/*
 * Scroll-Geschichte der Features (siehe Features.tsx).
 *
 * Breit (ab 1024px) und ohne „Bewegung reduzieren“: links die Kapitel,
 * rechts eine klebende Bühne mit dem Gerät. Die Bühne folgt dem nativen
 * Scrollen (useScroll), nichts fängt das Mausrad ab. Schmaler oder mit
 * reduzierter Bewegung stehen die Kapitel untereinander, jedes mit seinem
 * eigenen Bild — welches Layout gilt, entscheidet allein das CSS
 * (landing.css, „FEATURES — STORY“), damit nichts springt.
 */

export type StoryShot = {
  src: string;
  alt: string;
  frame: "tablet" | "monitor" | "browser" | "phone";
  /** Pixelmaße der Datei; das Seitenverhältnis bestimmt den Bildschirm. */
  width: number;
  height: number;
};

export type StoryChapter = {
  id: string;
  time: string;
  shot: StoryShot;
  extra?: StoryShot;
  comic?: string;
  body: ReactNode;
};

/* Bildgrößen: Die Bühne gibt es nur breit und mit Bewegung, die Bilder
   in den Kapiteln nur sonst. Die jeweils unsichtbare Variante fragt per
   sizes nur das kleinste Bild an (und lädt dank loading=lazy in einem
   ausgeblendeten Block gar nicht erst). Alle Bilder bleiben lazy: Der
   Abschnitt liegt unter dem Hero, und ein „eager“-Bild würde React als
   Preload in den Kopf schreiben — auch für die gerade ausgeblendete
   Variante. */
const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const SIZES_STAGE = `${PINNED} min(56vw, 720px), 16px`;
const SIZES_STAGE_EXTRA = `${PINNED} min(26vw, 320px), 16px`;
const SIZES_COMIC = `${PINNED} 300px, 16px`;
const SIZES_INLINE = `${PINNED} 16px, (max-width: 1023px) calc(100vw - 72px), 760px`;
const SIZES_INLINE_EXTRA = `${PINNED} 16px, (max-width: 1023px) 46vw, 340px`;

/* Breite der Überblendung an einer Kapitelgrenze, in Kapiteln. */
const FADE = 0.14;

function Device({
  shot,
  sizes,
  className,
}: {
  shot: StoryShot;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={`sframe sframe--${shot.frame}${className ? ` ${className}` : ""}`}>
      {shot.frame === "browser" && (
        <div className="sframe__bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>app.openeos.de</span>
        </div>
      )}
      <div className="sframe__screen" style={{ aspectRatio: `${shot.width} / ${shot.height}` }}>
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes={sizes}
          loading="lazy"
        />
      </div>
    </div>
  );
}

/** Eingangs-/Ausgangsbereiche für Kapitel i von n auf der Kapitelachse. */
function ranges(i: number, n: number) {
  const start = i === 0 ? [-2, -1] : [i - FADE, i + FADE];
  const end = i === n - 1 ? [n + 1, n + 2] : [i + 1 - FADE, i + 1 + FADE];
  return [...start, ...end];
}

function StageSlide({
  chapter,
  index,
  count,
  pos,
}: {
  chapter: StoryChapter;
  index: number;
  count: number;
  pos: MotionValue<number>;
}) {
  const input = ranges(index, count);
  const opacity = useTransform(pos, input, [0, 1, 1, 0].map((v, k) =>
    (index === 0 && k < 2) || (index === count - 1 && k > 1) ? 1 : v,
  ));
  const y = useTransform(pos, input, [36, 0, 0, -36]);
  const scale = useTransform(pos, input, [0.97, 1, 1, 0.985]);
  /* Parallaxe: Das Comic-Panel und das zweite Fenster wandern langsamer
     bzw. gegenläufig zum Gerät. */
  const comicY = useTransform(pos, [index - 1, index + 1.2], [70, -70]);
  const extraY = useTransform(pos, [index - 1, index + 1.2], [46, -30]);

  return (
    <motion.div
      className="stage__slide"
      style={{ opacity, zIndex: count - index }}
      data-frame={chapter.shot.frame}
      data-extra={chapter.extra?.frame}
    >
      {chapter.comic && (
        <motion.div className="stage__comic" style={{ y: comicY }}>
          <Image src={chapter.comic} alt="" width={760} height={1013} sizes={SIZES_COMIC} />
        </motion.div>
      )}
      <motion.div className="stage__device" style={{ y, scale }}>
        <Device shot={chapter.shot} sizes={SIZES_STAGE} />
        {chapter.extra && (
          <motion.div className="stage__extra" style={{ y: extraY }}>
            <Device shot={chapter.extra} sizes={SIZES_STAGE_EXTRA} />
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

export function FeatureStory({ chapters, label }: { chapters: StoryChapter[]; label: string }) {
  const listRef = useRef<HTMLOListElement>(null);
  /* Anfang jedes Kapitels als Anteil der Listenhöhe (0…1). */
  const starts = useRef<number[]>(chapters.map((_, i) => i / chapters.length));
  const [active, setActive] = useState(0);

  /* 0 = Listenanfang in Fenstermitte, 1 = Listenende in Fenstermitte. */
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start center", "end center"],
  });

  /* Kapitelachse: 2.4 heißt „40 % durch Kapitel 3“. Kapitel sind
     unterschiedlich lang, deshalb gemessen statt gleichmäßig verteilt. */
  const pos = useMotionValue(0);

  const update = useCallback(
    (p: number) => {
      const s = starts.current;
      let i = 0;
      while (i < s.length - 1 && p >= s[i + 1]) i++;
      const end = i < s.length - 1 ? s[i + 1] : 1;
      const frac = end > s[i] ? (p - s[i]) / (end - s[i]) : 0;
      pos.set(i + Math.min(Math.max(frac, 0), 1));
      setActive(i);
    },
    [pos],
  );

  useMotionValueEvent(scrollYProgress, "change", update);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const h = list.offsetHeight || 1;
      const items = Array.from(list.querySelectorAll<HTMLElement>(":scope > li"));
      starts.current = items.map((el) => el.offsetTop / h);
      update(scrollYProgress.get());
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [scrollYProgress, update]);

  const current = chapters[active];

  return (
    <div className="story">
      <ol className="story__list" ref={listRef} aria-label={label}>
        <motion.span
          className="story__fill"
          aria-hidden="true"
          style={{ scaleY: scrollYProgress }}
        />
        {chapters.map((chapter, i) => (
          <li
            key={chapter.id}
            className="story-chapter"
            data-state={i < active ? "past" : i === active ? "current" : "next"}
          >
            <p className="story-chapter__time">
              <span className="story-chapter__marker" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              {chapter.time}
            </p>
            <figure className="story-chapter__figure" data-frame={chapter.shot.frame}>
              <Device shot={chapter.shot} sizes={SIZES_INLINE} />
              {chapter.extra && (
                <Device
                  shot={chapter.extra}
                  sizes={SIZES_INLINE_EXTRA}
                  className="story-chapter__extra"
                />
              )}
            </figure>
            <div className="story-chapter__body">{chapter.body}</div>
          </li>
        ))}
      </ol>

      <div className="stage">
        <div className="stage__inner">
          <p className="stage__clock" aria-hidden="true">
            <span className="stage__dot" />
            <span key={current.id} className="stage__time">
              {current.time}
            </span>
            <span className="stage__count">
              {String(active + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
            </span>
          </p>
          <div className="stage__canvas">
            {chapters.map((chapter, i) => (
              <StageSlide
                key={chapter.id}
                chapter={chapter}
                index={i}
                count={chapters.length}
                pos={pos}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
