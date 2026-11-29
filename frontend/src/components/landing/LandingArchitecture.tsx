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
      // Animate Left Column (Header & Illustration)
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

      gsap.from('.gsap-architecture-illustration', {
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
        scale: 0.94,
        y: 24,
        opacity: 0,
        duration: 0.9,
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
        {/* Left Column: Heading & Bespoke Retro-Tech Operator Illustration */}
        <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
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

          {/* Bespoke Line-Art Operator Illustration (Inspired by Reference Style) */}
          <div className="gsap-architecture-illustration pt-2">
            <div className="p-6 rounded-2xl bg-[#121212] border border-[#262626] max-w-md relative overflow-hidden">
              <svg
                viewBox="0 0 340 240"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto text-zinc-400 select-none"
                aria-hidden="true"
              >
                {/* Background Grid Accent */}
                <path
                  d="M20 200H320M20 160H320M20 120H320"
                  stroke="#1c1c1c"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* Desk Surface */}
                <path
                  d="M30 205H310"
                  stroke="#333333"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Operator Chair */}
                <path
                  d="M245 205V135C245 125 236 116 226 116H216"
                  stroke="#404040"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M235 205H255"
                  stroke="#404040"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Laptop on Desk */}
                <path
                  d="M75 205L135 205"
                  stroke="#525252"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M120 205L98 155C97 152 99 149 102 149L154 149C157 149 159 152 158 155L140 205"
                  fill="#171717"
                  stroke="#737373"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Screen Display Graphic */}
                <rect
                  x="108"
                  y="156"
                  width="40"
                  height="22"
                  rx="2"
                  fill="#0d0d0d"
                  stroke="#262626"
                  strokeWidth="1"
                />
                <path
                  d="M113 163H133M113 168H142M113 173H126"
                  stroke="#4ade80"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Operator Body & Arms */}
                <path
                  d="M158 205V175C158 160 170 148 185 148H198C210 148 220 158 220 170V205"
                  fill="#171717"
                  stroke="#525252"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Hands typing */}
                <path
                  d="M168 172L140 190L125 204"
                  stroke="#a3a3a3"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M182 172L152 192L138 204"
                  stroke="#737373"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />

                {/* Character Head */}
                <circle
                  cx="192"
                  cy="114"
                  r="24"
                  fill="#121212"
                  stroke="#a3a3a3"
                  strokeWidth="2"
                />

                {/* Face & Headset */}
                <path
                  d="M176 114C178 112 182 112 184 114"
                  stroke="#4ade80"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M175 122C178 124 182 123 185 121"
                  stroke="#737373"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Headset Band & Earpiece */}
                <path
                  d="M169 114C169 99 179 88 192 88C205 88 215 99 215 114"
                  stroke="#737373"
                  strokeWidth="2"
                  fill="none"
                />
                <rect
                  x="166"
                  y="106"
                  width="5"
                  height="16"
                  rx="2.5"
                  fill="#262626"
                  stroke="#4ade80"
                  strokeWidth="1.5"
                />
                <rect
                  x="213"
                  y="106"
                  width="5"
                  height="16"
                  rx="2.5"
                  fill="#262626"
                  stroke="#4ade80"
                  strokeWidth="1.5"
                />
                <path
                  d="M168 116L158 124H150"
                  stroke="#4ade80"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Floating Review Stream Pulse */}
                <g opacity="0.85">
                  <path
                    d="M48 95H90C93 95 95 97 95 100V114C95 117 93 119 90 119H72L62 126V119H48C45 119 43 117 43 114V100C43 97 45 95 48 95Z"
                    fill="#171717"
                    stroke="#262626"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M52 103H85M52 109H74"
                    stroke="#525252"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle cx="98" cy="92" r="2.5" fill="#4ade80" />
                </g>
              </svg>

              <div className="pt-3 border-t border-[#262626] flex items-center justify-between text-[11px] font-mono text-[#737373]">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                  <span>Continuous Review Ingestion</span>
                </span>
                <span>Active</span>
              </div>
            </div>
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
