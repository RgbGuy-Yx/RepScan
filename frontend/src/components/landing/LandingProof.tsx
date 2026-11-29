import { useEffect, useRef } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProofItem } from '../../types';

gsap.registerPlugin(ScrollTrigger);

interface LandingProofProps {
  onOpenProof?: (proof: ProofItem) => void;
}

export default function LandingProof({ onOpenProof }: LandingProofProps) {
  const containerRef = useRef<HTMLElement>(null);

  const proof1: ProofItem = {
    theme: 'Pharmacy Billing Delay & Queue Friction',
    author: 'Sunita Varma',
    date: 'Oct 04, 2026',
    rating: 3,
    platform: 'Google Reviews',
    excerpt:
      'Doctor consultation chaala baavundi, skin allergy cleared quickly. But pharmacy billing bahut slow tha, took 35 minutes.',
    highlight: 'pharmacy billing bahut slow tha',
    rawId: 'rev_9f830b_in552',
  };

  const proof2: ProofItem = {
    theme: 'Service Charge Transparency on Instagram',
    author: 'Arjun Mehta',
    date: 'Oct 08, 2026',
    rating: 5,
    platform: 'Instagram',
    excerpt:
      'Updated menu clearly mentions service charge upfront now. Food was fantastic as always, great job team!',
    highlight: 'Updated menu clearly mentions service charge upfront',
    rawId: 'rev_27f10a_ig902',
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.gsap-proof-card', {
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 75%',
          toggleActions: 'play none none none',
          once: true,
        },
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.16,
        ease: 'power3.out',
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="evidence"
      className="py-28 max-w-7xl mx-auto px-6 lg:px-8 border-t border-[#262626] bg-[#0a0a0a]"
    >
      <div className="max-w-3xl space-y-3 mb-14">
        <div className="badge-action-subtle">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
          <span>03 / Operator Evidence</span>
        </div>

        <h2 className="font-serif font-light text-4xl sm:text-5xl lg:text-6xl text-white tracking-[-0.01em] leading-[1.08] text-balance">
          Trusted by operations teams.
          <span className="text-[#a3a3a3] italic font-serif font-light block mt-1.5">
            Backed by real customer words.
          </span>
        </h2>

        <p className="text-sm sm:text-base text-[#a3a3a3] leading-relaxed font-sans pt-1">
          Hear how healthcare directors and hospitality managers use RepScan to resolve friction before it spreads.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Story 1 */}
        <div className="gsap-proof-card p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="badge-action-subtle">Healthcare Operations</span>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>

            <p className="text-sm sm:text-base text-zinc-200 leading-relaxed font-sans font-normal">
              &ldquo;Instead of manually reading 200 reviews each week, our clinic heads receive an organized
              breakdown of wait times and doctor feedback. When a patient mentions a billing delay in mixed
              Hindi-English, RepScan flags it immediately.&rdquo;
            </p>
          </div>

          <div className="pt-5 border-t border-[#262626] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center font-serif text-white text-xs">
                SV
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white">Dr. Sunita Varma</h4>
                <p className="text-[11px] text-[#737373]">Director of Clinical Operations</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenProof?.(proof1)}
              className="text-xs text-white hover:text-[#4ade80] transition-colors inline-flex items-center gap-1 font-medium cursor-pointer"
            >
              <span>Verify Review</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Story 2 */}
        <div className="gsap-proof-card p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="badge-action-subtle">Hospitality Group</span>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>

            <p className="text-sm sm:text-base text-zinc-200 leading-relaxed font-sans font-normal">
              &ldquo;When we updated our menu prices, we wanted to know immediately if customers were confused
              by service charges. RepScan surfaced sentiment across 800+ Instagram comments within 48 hours.
              It paid for itself in week one.&rdquo;
            </p>
          </div>

          <div className="pt-5 border-t border-[#262626] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center font-serif text-white text-xs">
                AM
              </div>
              <div>
                <h4 className="text-xs font-semibold text-white">Arjun Mehta</h4>
                <p className="text-[11px] text-[#737373]">Operations Partner • 6 Venues</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenProof?.(proof2)}
              className="text-xs text-white hover:text-[#4ade80] transition-colors inline-flex items-center gap-1 font-medium cursor-pointer"
            >
              <span>Verify Review</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
