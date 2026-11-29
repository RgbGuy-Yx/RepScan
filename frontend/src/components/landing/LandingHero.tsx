import { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import type { ProofItem } from '../../types';
import { CrowdCanvas } from '../ui/skiper39';

interface LandingHeroProps {
  onLaunchApp: () => void;
  onOpenProof?: (proof: ProofItem) => void;
}

export default function LandingHero({ onLaunchApp }: LandingHeroProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Respect user's motion preferences
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from(
        '.gsap-hero-title',
        {
          y: 36,
          opacity: 0,
          duration: 0.95,
        }
      )
        .from(
          '.gsap-hero-subhead',
          {
            y: 24,
            opacity: 0,
            duration: 0.8,
          },
          '-=0.5'
        )
        .from(
          '.gsap-hero-actions',
          {
            y: 20,
            opacity: 0,
            duration: 0.7,
          },
          '-=0.5'
        )
        .from(
          '.gsap-hero-trust',
          {
            y: 16,
            opacity: 0,
            duration: 0.6,
          },
          '-=0.3'
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-[92vh] flex flex-col justify-center items-center pt-32 pb-24 px-6 lg:px-8 text-center overflow-hidden bg-[#0a0a0a]"
    >
      {/* Precision Subtle Background Grid (Image 1 & 2 inspired) */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] z-0"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }}
      />

      {/* Crowd Canvas Walking Animation covering the entire Hero Background (PRESERVED INTACT) */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0"
        aria-hidden="true"
      >
        <CrowdCanvas
          src="/openpeeps.png"
          rows={15}
          cols={7}
          className="w-full h-full block"
          style={{
            filter: 'invert(1) contrast(1.15)',
            opacity: 0.30,
          }}
        />
        {/* Radial vignette for headline contrast and canvas blend */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,rgba(10,10,10,0.85)_0%,rgba(10,10,10,0.45)_55%,rgba(10,10,10,0.96)_100%)] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/60 via-transparent to-[#0a0a0a] pointer-events-none" />
      </div>

      {/* Subtle top and bottom vignettes */}
      <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-[#0a0a0a] to-transparent pointer-events-none z-0" />
      <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none z-0" />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center">
        {/* Enlarged Display Headline with Strict Light Editorial Serif (Design.md: weight 300) */}
        <h1 className="gsap-hero-title font-serif font-light text-6xl sm:text-7xl lg:text-8xl xl:text-[5.5rem] tracking-[-0.03em] text-[#ffffff] leading-[1.02] text-balance">
          Customer feedback,
          <br />
          stripped of noise.
          <span className="text-[#a3a3a3] italic font-serif font-light block mt-3">
            Grounded in verifiable proof.
          </span>
        </h1>

        {/* Enlarged Body Subhead — Simple, confident, human operator language */}
        <p className="gsap-hero-subhead mt-8 max-w-2xl text-lg sm:text-xl text-[#a3a3a3] font-normal leading-relaxed font-sans">
          RepScan continuously ingests customer reviews from Google Maps and Instagram, catches emerging
          complaints before your rating drops, and connects every insight directly to the original customer review.
        </p>

        {/* Action CTAs — Pill Buttons (Design.md) */}
        <div className="gsap-hero-actions mt-10 flex flex-wrap items-center justify-center gap-4 font-sans">
          <button
            type="button"
            onClick={onLaunchApp}
            className="btn-pill-primary px-8 py-3.5 text-base shadow-xs active:scale-[0.98]"
          >
            <span>Launch Platform</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="#capabilities"
            className="btn-pill-secondary px-7 py-3.5 text-base active:scale-[0.98]"
          >
            Explore Capabilities
          </a>
        </div>

        {/* Clean Monochrome Channel Trust Strip (Image 1 inspired) */}
        <div className="gsap-hero-trust mt-16 pt-8 border-t border-[#262626]/60 w-full max-w-xl flex flex-col items-center gap-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#737373]">
            Continuous ingestion from verified platforms
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#a3a3a3]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
              Google Maps
            </span>
            <span className="text-[#262626]">•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
              Instagram
            </span>
            <span className="text-[#262626]">•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#737373]" />
              Google Business Profile
            </span>
            <span className="text-[#262626]">•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#737373]" />
              Meta Graph
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
