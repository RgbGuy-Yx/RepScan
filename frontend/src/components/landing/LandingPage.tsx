import LandingNavbar from './LandingNavbar';
import LandingHero from './LandingHero';
import LandingShowcase from './LandingShowcase';
import LandingArchitecture from './LandingArchitecture';
import LandingProof from './LandingProof';
import LandingCta from './LandingCta';
import LandingFooter from './LandingFooter';
import type { ProofItem } from '../../types';

interface LandingPageProps {
  onLaunchApp: (target?: 'app' | 'sign-in' | 'sign-up') => void;
  onOpenProof: (proof: ProofItem) => void;
}

export default function LandingPage({ onLaunchApp, onOpenProof }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-[#4ade80]/30 selection:text-white font-sans antialiased">
      {/* Floating Pill Top Nav */}
      <LandingNavbar onLaunchApp={onLaunchApp} />

      {/* Main Content */}
      <main id="main-content">
        {/* Act 1: The Thesis & Crowd Canvas Walking Animation Background (PRESERVED) */}
        <LandingHero onLaunchApp={onLaunchApp} onOpenProof={onOpenProof} />

        {/* Act 2: Core Product Bento Grid (Multi-language Voice, Early Warning, Competitor Radar) */}
        <LandingShowcase onOpenProof={onOpenProof} />

        {/* Act 3: How It Works (3-Step Editorial Workflow) */}
        <LandingArchitecture />

        {/* Act 4: Operator Evidence & Clickable Review Verification */}
        <LandingProof onOpenProof={onOpenProof} />

        {/* Act 5: Minimalist Studio Action */}
        <LandingCta onLaunchApp={onLaunchApp} />
      </main>

      {/* Understated Studio Footer */}
      <LandingFooter onLaunchApp={onLaunchApp} />
    </div>
  );
}
