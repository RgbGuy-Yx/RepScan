import { useEffect, useRef } from 'react';
import { ArrowUpRight, Link2, Sparkles, CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function LandingArchitecture() {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.gsap-step-item', {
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
      id="how-it-works"
      className="py-28 max-w-7xl mx-auto px-6 lg:px-8 border-t border-[#262626] bg-[#0a0a0a]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column: Editorial Sticky Heading (Image 4 inspired) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
          <div className="badge-action-subtle">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
            <span>02 / Workflow</span>
          </div>

          <h2 className="font-serif font-light text-4xl sm:text-5xl lg:text-6xl text-white tracking-[-0.01em] leading-[1.08] text-balance">
            Three simple steps.
            <span className="text-[#a3a3a3] italic font-serif font-light block mt-1.5">
              From raw reviews to action.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[#a3a3a3] leading-relaxed font-sans pt-1 max-w-md">
            No complex setup or technical jargon. RepScan connects to your public profiles and delivers
            immediate, verifiable clarity.
          </p>

          <div className="pt-4 hidden lg:block">
            <div className="p-4 rounded-xl bg-[#171717] border border-[#262626] text-xs text-[#a3a3a3] space-y-2">
              <div className="flex items-center gap-2 text-white font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#22c55e]" />
                <span>Zero Developer Setup</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#737373]">
                Connect public Google Maps URLs and Instagram profiles directly. No custom API integrations required.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: 3 Clean Step Cards with Hairline Borders */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1 */}
          <div className="gsap-step-item p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-[#4ade80] px-2.5 py-1 rounded-full bg-[#4ade80]/10 border border-[#4ade80]/20">
                STEP 01
              </span>
              <div className="w-8 h-8 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center text-white">
                <Link2 className="w-4 h-4 text-[#a3a3a3]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-light text-2xl text-white tracking-tight">
                Connect your profiles in 60 seconds
              </h3>
              <p className="text-xs sm:text-sm text-[#a3a3a3] leading-relaxed font-sans">
                Simply paste your Google Maps business link and Instagram profile. RepScan automatically
                syncs your historical reviews and sets up continuous daily ingestion.
              </p>
            </div>

            <div className="pt-3 border-t border-[#262626] flex items-center gap-4 text-[11px] text-[#737373] font-mono">
              <span>• Google Maps</span>
              <span>• Instagram Comments</span>
              <span>• Zero API Keys Needed</span>
            </div>
          </div>

          {/* Step 2 */}
          <div className="gsap-step-item p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-[#4ade80] px-2.5 py-1 rounded-full bg-[#4ade80]/10 border border-[#4ade80]/20">
                STEP 02
              </span>
              <div className="w-8 h-8 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4 text-[#4ade80]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-light text-2xl text-white tracking-tight">
                Continuous monitoring catches hidden trends
              </h3>
              <p className="text-xs sm:text-sm text-[#a3a3a3] leading-relaxed font-sans">
                Instead of forcing managers to scroll through hundreds of comments, our system groups feedback
                into operational categories (cleanliness, staff speed, billing) and flags negative surges early.
              </p>
            </div>

            <div className="pt-3 border-t border-[#262626] flex items-center gap-4 text-[11px] text-[#737373] font-mono">
              <span>• Departmental Grouping</span>
              <span>• Surge Detection</span>
              <span>• Multilingual Parsing</span>
            </div>
          </div>

          {/* Step 3 */}
          <div className="gsap-step-item p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-[#4ade80] px-2.5 py-1 rounded-full bg-[#4ade80]/10 border border-[#4ade80]/20">
                STEP 03
              </span>
              <div className="w-8 h-8 rounded-full bg-[#1f1f1f] border border-[#262626] flex items-center justify-center text-white">
                <CheckCircle2 className="w-4 h-4 text-[#22c55e]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-light text-2xl text-white tracking-tight">
                Take action with verifiable proof
              </h3>
              <p className="text-xs sm:text-sm text-[#a3a3a3] leading-relaxed font-sans">
                Every summary, trend alert, and priority item links straight to the timestamped original review.
                Present findings to leadership or staff with 100% confidence.
              </p>
            </div>

            <div className="pt-3 border-t border-[#262626] flex items-center justify-between text-[11px] text-[#737373]">
              <span className="font-mono">• Direct Timestamped Proof</span>
              <span className="text-white inline-flex items-center gap-1 font-medium">
                <span>1-Click Verification</span>
                <ArrowUpRight className="w-3 h-3 text-[#4ade80]" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
