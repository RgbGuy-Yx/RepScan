import { useEffect, useRef } from 'react';
import { Languages, AlertTriangle, Compass, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProofItem } from '../../types';

gsap.registerPlugin(ScrollTrigger);

interface LandingShowcaseProps {
  onOpenProof?: (proof: ProofItem) => void;
}

export default function LandingShowcase({ onOpenProof }: LandingShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const sampleProofItem: ProofItem = {
    theme: 'Clinic Waiting Queue & Billing Counter Delay',
    author: 'Rahul Sharma',
    date: 'Sep 29, 2026',
    rating: 2,
    platform: 'Google Reviews',
    excerpt:
      'The clinic was clean and doctor was polite, but wait times exceeded 45 minutes past our scheduled appointment slot. Need better scheduling coordination.',
    highlight: 'wait times exceeded 45 minutes',
    rawId: 'rev_08a9d4_fq849',
  };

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
        <p className="text-xs font-mono uppercase tracking-widest text-[#737373] mb-3">
          Capabilities
        </p>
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
        <div className="gsap-bento-card p-6 sm:p-7 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#383838] transition-colors flex flex-col justify-between">
          <div className="space-y-3">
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

          {/* Micro Preview: Hinglish Quote to Extracted Takeaway */}
          <div className="mt-6 pt-5 border-t border-[#262626] space-y-3">
            <p className="text-xs text-zinc-300 italic font-serif leading-relaxed">
              &ldquo;Doctor consultation chaala baavundi, but billing counter pe 35 min lag gaye.&rdquo;
            </p>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[#4ade80] font-mono text-[11px]">
                ↳ Billing delay flagged (35m)
              </span>
              <button
                type="button"
                onClick={() => onOpenProof?.(sampleProofItem)}
                className="text-[11px] text-[#a3a3a3] hover:text-white inline-flex items-center gap-1 transition-colors font-medium cursor-pointer"
              >
                <span>Inspect</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Capability 2: Spike & Surge Detection */}
        <div className="gsap-bento-card p-6 sm:p-7 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#383838] transition-colors flex flex-col justify-between">
          <div className="space-y-3">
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

          {/* Micro Preview: Surge Metric */}
          <div className="mt-6 pt-5 border-t border-[#262626] space-y-3">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-zinc-300 font-medium">Wait time complaints</span>
              <span className="text-[#4ade80] font-mono font-medium text-[11px]">+24% this week</span>
            </div>
            <div className="w-full bg-[#1c1c1c] h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#4ade80] h-full w-[72%] rounded-full" />
            </div>
            <p className="text-[11px] text-[#737373] font-mono">
              12 mentions across Google &amp; Instagram
            </p>
          </div>
        </div>

        {/* Capability 3: Competitor Benchmarking */}
        <div className="gsap-bento-card p-6 sm:p-7 rounded-xl bg-[#121212] border border-[#262626] hover:border-[#383838] transition-colors flex flex-col justify-between">
          <div className="space-y-3">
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

          {/* Micro Preview: Competitor Radius Comparison */}
          <div className="mt-6 pt-5 border-t border-[#262626] space-y-2">
            <div className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-md bg-[#1a1a1a] border border-[#333] text-white">
              <span className="font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                Your Business
              </span>
              <span className="font-mono text-zinc-300">
                4.9 ★ <span className="text-[#737373] text-[10px]">(840)</span>
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 px-2.5 text-[#737373]">
              <span>Rival Clinic A</span>
              <span className="font-mono">
                4.2 ★ <span className="text-[#525252] text-[10px]">(310)</span>
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 px-2.5 text-[#737373]">
              <span>Rival Clinic B</span>
              <span className="font-mono">
                3.8 ★ <span className="text-[#525252] text-[10px]">(190)</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
