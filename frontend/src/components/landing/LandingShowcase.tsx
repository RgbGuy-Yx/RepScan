import { useEffect, useRef } from 'react';
import { Languages, AlertTriangle, Compass } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProofItem } from '../../types';

gsap.registerPlugin(ScrollTrigger);

interface LandingShowcaseProps {
  onOpenProof?: (proof: ProofItem) => void;
}

export default function LandingShowcase({ onOpenProof: _onOpenProof }: LandingShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.gsap-bento-header', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
          once: true,
        },
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
      });

      gsap.from('.gsap-bento-card', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          toggleActions: 'play none none none',
          once: true,
        },
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: 'power3.out',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      className="py-24 max-w-7xl mx-auto px-6 lg:px-8 border-t border-[#262626] bg-[#0a0a0a]"
    >
      {/* Clean, Direct Section Header */}
      <div className="gsap-bento-header max-w-2xl mb-12 sm:mb-16">
        <h2 className="font-serif font-light text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-[1.12]">
          Direct insights.
          <span className="text-[#737373] italic font-serif font-light block sm:inline sm:ml-2">
            Zero noise.
          </span>
        </h2>
      </div>

      {/* 3-Column Minimal Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Capability 1: Mixed-Language Feedback */}
        <div className="gsap-bento-card p-6 sm:p-7 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#383838] transition-colors space-y-3">
          <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] border border-[#262626] flex items-center justify-center text-white">
            <Languages className="w-4 h-4 text-[#4ade80]" />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-serif font-light text-xl text-white tracking-tight">
              Mixed-Language Feedback
            </h3>
            <p className="text-xs text-[#a3a3a3] leading-relaxed">
              Parses Hinglish, local slang, and colloquial comments into clear, structured takeaways.
            </p>
          </div>
        </div>

        {/* Capability 2: Spike & Surge Detection */}
        <div className="gsap-bento-card p-6 sm:p-7 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#383838] transition-colors space-y-3">
          <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] border border-[#262626] flex items-center justify-center text-white">
            <AlertTriangle className="w-4 h-4 text-[#4ade80]" />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-serif font-light text-xl text-white tracking-tight">
              Spike Detection
            </h3>
            <p className="text-xs text-[#a3a3a3] leading-relaxed">
              Catches recurring bottlenecks—like wait times or cold food—before public ratings drop.
            </p>
          </div>
        </div>

        {/* Capability 3: Competitor Benchmarking */}
        <div className="gsap-bento-card p-6 sm:p-7 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#383838] transition-colors space-y-3">
          <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] border border-[#262626] flex items-center justify-center text-white">
            <Compass className="w-4 h-4 text-[#4ade80]" />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-serif font-light text-xl text-white tracking-tight">
              Competitor Radar
            </h3>
            <p className="text-xs text-[#a3a3a3] leading-relaxed">
              Benchmarks your rating, review volume, and customer sentiment against neighboring venues.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
