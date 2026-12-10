"use client";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/catalog";
import { useState } from "react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ScanLine,
} from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { dexNumber, tint } from "@/lib/presentation";
import { Artwork, Types } from "@/components/pokemon/visuals";
type Slide = { entry: PokemonEntry; description: string; region: string };
export function Hero({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0),
    reduce = useReducedMotion();
  const { entry, description, region } = slides[index];
  const advance = (step: number) =>
    setIndex((i) => (i + step + slides.length) % slides.length);
  return (
    <section
      className="hero"
      aria-label="Featured Pokémon"
      aria-roledescription="carousel"
      style={tint(entry.types[0])}
    >
      <div className="hero-photo" />
      <div className="hero-grid" />
      <div className="hero-wash" />
      <div className="shell hero-inner">
        <AnimatePresence initial={false} mode="wait">
          <m.div
            key={entry.slug}
            className="hero-slide"
            initial={{ opacity: 0, y: reduce ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.23 }}
          >
            <div className="hero-artwork" aria-hidden="true">
              <div className="target-circle">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="hero-watermark">{entry.name}</div>
              <div className="hero-image">
                <Artwork
                  id={entry.id}
                  name={entry.name}
                  priority={index === 0}
                  sizes="(max-width: 700px) 75vw, 510px"
                />
              </div>
              <div className="art-coordinate">
                <span>FIELD RECORD</span>
                <b>{dexNumber(entry.species)}</b>
              </div>
            </div>
            <div className="hero-copy">
              <p className="eyebrow hero-label">
                <span /> Featured Pokémon <i /> {region} region
              </p>
              <div className="hero-dex">
                <ScanLine size={14} /> National Dex {dexNumber(entry.species)}
              </div>
              <h1>
                {entry.name}
                <b>.</b>
              </h1>
              <Types types={entry.types} />
              <p className="hero-description">{description}</p>
              <div className="hero-buttons">
                <Link className="button primary" href="/pokedex">
                  Explore Pokédex <ArrowRight size={17} />
                </Link>
                <Link
                  className="button outline"
                  href={"/pokemon/" + entry.slug}
                >
                  Discover Pokémon <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </m.div>
        </AnimatePresence>
        <div className="hero-bottom">
          <a href="#featured" className="scroll-link">
            <ArrowDownRight size={15} /> Scroll to explore
          </a>
          <div className="carousel-controls">
            <button
              className="icon-button"
              onClick={() => advance(-1)}
              aria-label="Previous featured Pokémon"
            >
              <ArrowLeft size={17} />
            </button>
            <span aria-live="polite">
              <b>{String(index + 1).padStart(2, "0")}</b>
              <i /> {String(slides.length).padStart(2, "0")}
            </span>
            <button
              className="icon-button"
              onClick={() => advance(1)}
              aria-label="Next featured Pokémon"
            >
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
