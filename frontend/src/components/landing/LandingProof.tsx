import { useEffect, useRef } from 'react';
import { Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function LandingProof() {
  const containerRef = useRef<HTMLElement>(null);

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
              <span className="text-xs font-mono text-[#a3a3a3]">Healthcare Operations</span>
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
          </div>
        </div>

        {/* Story 2 */}
        <div className="gsap-proof-card p-7 sm:p-8 rounded-2xl bg-[#171717] border border-[#262626] hover:border-[#404040] transition-colors flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-xs font-mono text-[#a3a3a3]">Hospitality Group</span>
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
          </div>
        </div>
      </div>
    </section>
  );
}
