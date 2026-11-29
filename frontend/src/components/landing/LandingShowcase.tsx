import { useEffect, useRef } from 'react';
import { Languages, TrendingUp, Compass, ArrowUpRight, CheckCircle2, MessageSquare, AlertTriangle, ShieldCheck } from 'lucide-react';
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
        y: 24,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });

      gsap.from('.gsap-bento-card', {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          toggleActions: 'play none none none',
          once: true,
        },
        y: 32,
        opacity: 0,
        duration: 0.8,
        stagger: 0.14,
        ease: 'power3.out',
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="capabilities"
      className="py-28 max-w-7xl mx-auto px-6 lg:px-8 border-t border-[#262626] bg-[#0a0a0a]"
    >
      {/* Section Header with Refined Editorial Hierarchy */}
      <div className="gsap-bento-header max-w-3xl space-y-3 mb-14">
        <div className="badge-action-subtle">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
          <span>01 / Core Capabilities</span>
        </div>

        <h2 className="font-serif font-light text-4xl sm:text-5xl lg:text-6xl text-white tracking-[-0.01em] leading-[1.08] text-balance">
          Everything you need to know.
          <span className="text-[#a3a3a3] italic font-serif font-light block mt-1.5">
            Before issues impact your reputation.
          </span>
        </h2>

        <p className="text-sm sm:text-base text-[#a3a3a3] leading-relaxed font-sans pt-1">
          No bloated dashboards or vague sentiment percentages. RepScan isolates root causes, catches
          negative surges early, and ties every observation directly to verifiable customer words.
        </p>
      </div>

      {/* Asymmetric Bento Architecture (Inspired by Reference Images 3 & 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: Multi-Dialect Parsing & Live Citation Verification (Spans 7 cols) */}
        <div className="gsap-bento-card lg:col-span-7 p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center text-white">
                <Languages className="w-4 h-4 text-[#4ade80]" />
              </div>
              <span className="badge-neutral text-[10px]">
                Regional &amp; Casual Text
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-light text-2xl text-white tracking-tight">
                Understands how real customers talk
              </h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-sans">
                Customers rarely write in formal textbook English. RepScan understands mixed regional
                phrasing, casual dialect, and slang (like Hinglish or colloquial feedback)—so you never
                miss the real sentiment behind an honest review.
              </p>
            </div>

            {/* Micro Tactile Review Card */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#1f1f1f] border border-[#262626] space-y-3 text-xs">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#737373]">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#737373]" />
                  <span>Rahul S. • Google Reviews</span>
                </span>
                <span className="text-[#a3a3a3]">2★ Verified Visit</span>
              </div>

              <p className="text-zinc-200 font-sans text-xs italic leading-relaxed">
                &ldquo;Doctor consultation chaala baavundi, but billing counter pe 35 min lag gaye.&rdquo;
              </p>

              {/* Extracted Takeaways */}
              <div className="pt-2.5 border-t border-[#262626] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[#22c55e] font-medium bg-[#22c55e]/10 px-2 py-0.5 rounded-full border border-[#22c55e]/25">
                    <span>✓</span> Doctor Care: Polite
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#4ade80] font-medium bg-[#4ade80]/10 px-2 py-0.5 rounded-full border border-[#4ade80]/25">
                    <span>!</span> Billing Wait: 35 min
                  </span>
                </div>

                {/* Clickable Verification Trigger */}
                <button
                  type="button"
                  onClick={() => onOpenProof?.(sampleProofItem)}
                  className="text-xs text-white hover:text-[#4ade80] transition-colors inline-flex items-center gap-1 font-medium cursor-pointer"
                >
                  <span>Inspect Review</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#262626] flex items-center justify-between text-[11px] text-[#737373]">
            <span>100% Context Preserved</span>
            <span className="text-white font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4ade80]" />
              Clickable Review Proof
            </span>
          </div>
        </div>

        {/* Card 2: Early Warning & Spike Velocity (Spans 5 cols) */}
        <div className="gsap-bento-card lg:col-span-5 p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center text-white">
                <TrendingUp className="w-4 h-4 text-[#4ade80]" />
              </div>
              <span className="badge-neutral text-[10px]">
                Early Warning
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-light text-2xl text-white tracking-tight">
                Catches recurring problems early
              </h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-sans">
                Never wait for your public rating to plunge before noticing an issue. RepScan tracks
                complaint velocity and flags surges in specific operational bottlenecks immediately.
              </p>
            </div>

            {/* Micro Telemetry Surge Widget */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#1f1f1f] border border-[#262626] space-y-3 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#a3a3a3] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#4ade80]" />
                  <span>Friction Alert: Wait Times</span>
                </span>
                <span className="text-[#4ade80] font-semibold font-mono">+24% Surge</span>
              </div>

              {/* Minimalist Progress Meter */}
              <div className="w-full bg-[#141414] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#4ade80] h-full rounded-full w-[78%]" />
              </div>

              <div className="pt-1 flex items-center justify-between text-[10px] text-[#737373]">
                <span>12 delays reported this weekend</span>
                <span className="text-[#4ade80] font-medium">Front-Desk Alert</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#262626] flex items-center justify-between text-[11px] text-[#737373]">
            <span>Automatic Trend Alerts</span>
            <span className="text-white font-medium">Zero Manual Reading</span>
          </div>
        </div>

        {/* Card 3: Local Competitor Intelligence Radar (Spans 12 cols full width) */}
        <div className="gsap-bento-card lg:col-span-12 p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-xl space-y-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center text-white">
                <Compass className="w-4 h-4 text-[#4ade80]" />
              </div>
              <span className="badge-neutral text-[10px]">Geographic Radar</span>
            </div>
            <h3 className="font-serif font-light text-2xl text-white tracking-tight">
              Know where you stand against neighboring venues
            </h3>
            <p className="text-xs text-[#a3a3a3] leading-relaxed font-sans">
              Automatically monitors competitors within a 3km to 10km radius. See your exact rating
              advantage, review volume lead, and where customers say your service outperforms nearby alternatives.
            </p>
          </div>

          {/* Micro Radar Metric Comparison Panel */}
          <div className="w-full md:w-auto min-w-[320px] sm:min-w-[380px] p-4 rounded-xl bg-[#1f1f1f] border border-[#262626] space-y-2.5 text-xs">
            {/* Row 1: Your Business */}
            <div className="flex items-center justify-between p-2 rounded-lg bg-[#141414] border border-[#4ade80]/30 text-white">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#4ade80]" />
                <span className="font-medium text-xs">Your Business</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <span className="text-white font-semibold">4.9 ★</span>
                <span className="text-[#a3a3a3]">840 reviews</span>
                <span className="text-[#4ade80] font-medium">96% pos</span>
              </div>
            </div>

            {/* Row 2: Competitor A */}
            <div className="flex items-center justify-between px-2 py-1.5 text-zinc-400">
              <span className="text-xs">Rival Clinic A (0.8 km)</span>
              <div className="flex items-center gap-3 text-xs font-mono text-[#737373]">
                <span>4.2 ★</span>
                <span>310 reviews</span>
                <span>78% pos</span>
              </div>
            </div>

            {/* Row 3: Competitor B */}
            <div className="flex items-center justify-between px-2 py-1.5 text-zinc-400">
              <span className="text-xs">Rival Clinic B (1.6 km)</span>
              <div className="flex items-center gap-3 text-xs font-mono text-[#737373]">
                <span>3.8 ★</span>
                <span>190 reviews</span>
                <span>64% pos</span>
              </div>
            </div>

            {/* Benchmark Pill */}
            <div className="pt-2 border-t border-[#262626] flex items-center justify-between text-[11px] text-[#a3a3a3]">
              <span>Local Radius Benchmark</span>
              <span className="text-[#4ade80] font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#22c55e]" />
                +0.7 Rating Lead
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
