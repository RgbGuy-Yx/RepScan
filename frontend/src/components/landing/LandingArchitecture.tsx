import { useEffect, useRef } from 'react';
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
      // Animate Left Column Header
      gsap.from('.gsap-architecture-header', {
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
        y: 28,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });

      // Animate Each Step Row with Smooth Pop Up and Fade on Scroll
      const stepRows = gsap.utils.toArray<HTMLElement>('.gsap-step-row');
      stepRows.forEach((row) => {
        const circle = row.querySelector('.gsap-step-circle');
        const content = row.querySelector('.gsap-step-content');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        });

        tl.fromTo(
          row,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }
        );

        if (circle) {
          tl.fromTo(
            circle,
            { scale: 0.84, borderColor: '#262626' },
            { scale: 1, borderColor: '#4ade80', duration: 0.45, ease: 'back.out(1.8)' },
            '-=0.5'
          );
        }

        if (content) {
          tl.fromTo(
            content,
            { opacity: 0, x: 12 },
            { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' },
            '-=0.4'
          );
        }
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
        {/* Left Column: Heading */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
          <div className="gsap-architecture-header space-y-4">
            <h2 className="font-serif font-light text-4xl sm:text-5xl lg:text-6xl text-white tracking-[-0.01em] leading-[1.08] text-balance">
              Get started
              <span className="text-[#a3a3a3] italic font-serif font-light block mt-1.5">
                in minutes.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#a3a3a3] leading-relaxed font-sans max-w-md">
              No developer integration or technical setup. Connect your public profiles and let RepScan
              surface immediate, verifiable clarity.
            </p>
          </div>
        </div>

        {/* Right Column: Timeline Path with Circular Number Badges & Pop-Up Steps */}
        <div className="lg:col-span-7 relative">
          {/* Continuous Vertical Timeline Track Line */}
          <div
            className="absolute left-[27px] sm:left-[31px] top-8 bottom-8 w-[1px] bg-gradient-to-b from-[#4ade80]/50 via-[#333333] to-[#262626] pointer-events-none"
            aria-hidden="true"
          />

          <div className="space-y-12 sm:space-y-16">
            {/* Step 01 */}
            <div className="gsap-step-row flex items-start gap-5 sm:gap-7 relative group">
              <div className="gsap-step-circle w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#262626] bg-[#0a0a0a] text-white flex items-center justify-center font-mono text-base sm:text-lg font-medium shadow-sm shrink-0 relative z-10 transition-colors group-hover:border-[#4ade80]">
                01
              </div>

              <div className="gsap-step-content space-y-2 pt-1.5">
                <h3 className="font-serif font-light text-2xl sm:text-3xl text-white tracking-tight">
                  Connect &amp; Set Your Profiles
                </h3>
                <p className="text-sm text-[#a3a3a3] font-sans leading-relaxed max-w-lg">
                  Paste your Google Maps location and Instagram handle. RepScan automatically
                  ingests your historical customer reviews in seconds—no developer setup or API keys needed.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#737373] pt-1">
                  <span>• Google Maps</span>
                  <span>• Instagram Comments</span>
                  <span>• Zero API Setup</span>
                </div>
              </div>
            </div>

            {/* Step 02 */}
            <div className="gsap-step-row flex items-start gap-5 sm:gap-7 relative group">
              <div className="gsap-step-circle w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#262626] bg-[#0a0a0a] text-white flex items-center justify-center font-mono text-base sm:text-lg font-medium shadow-sm shrink-0 relative z-10 transition-colors group-hover:border-[#4ade80]">
                02
              </div>

              <div className="gsap-step-content space-y-2 pt-1.5">
                <h3 className="font-serif font-light text-2xl sm:text-3xl text-white tracking-tight">
                  AI Assists &amp; Isolates Root Causes
                </h3>
                <p className="text-sm text-[#a3a3a3] font-sans leading-relaxed max-w-lg">
                  Instead of forcing you to read hundreds of comments, RepScan groups feedback into
                  operational categories, parses mixed regional slang (like Hinglish), and alerts you to negative surges early.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#737373] pt-1">
                  <span>• Slang &amp; Dialect Parsing</span>
                  <span>• Surge Velocity</span>
                  <span>• Departmental Grouping</span>
                </div>
              </div>
            </div>

            {/* Step 03 */}
            <div className="gsap-step-row flex items-start gap-5 sm:gap-7 relative group">
              <div className="gsap-step-circle w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#262626] bg-[#0a0a0a] text-white flex items-center justify-center font-mono text-base sm:text-lg font-medium shadow-sm shrink-0 relative z-10 transition-colors group-hover:border-[#4ade80]">
                03
              </div>

              <div className="gsap-step-content space-y-2 pt-1.5">
                <h3 className="font-serif font-light text-2xl sm:text-3xl text-white tracking-tight">
                  Review Evidence &amp; Take Action
                </h3>
                <p className="text-sm text-[#a3a3a3] font-sans leading-relaxed max-w-lg">
                  Every trend, warning, and category takeaway links directly to the original timestamped
                  customer review. Present findings to management or staff with 100% verifiable confidence.
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#737373] pt-1">
                  <span>• Timestamped Proof</span>
                  <span>• Clickable Citations</span>
                  <span>• Zero Hallucinations</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
