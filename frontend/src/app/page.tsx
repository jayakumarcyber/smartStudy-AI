import { BackgroundAtmosphere } from "@/components/landing/background-atmosphere";
import { CursorFollower } from "@/components/landing/cursor-follower";
import { LandingNavbar } from "@/components/landing/navbar";
import { LandingHero } from "@/components/landing/hero";
import { LandingStats } from "@/components/landing/stats";
import { LandingFeatures } from "@/components/landing/features";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { LandingHowItWorks } from "@/components/landing/how-it-works";
import { LandingCapabilities } from "@/components/landing/ai-capabilities";
import { LandingTestimonials } from "@/components/landing/testimonials";
import { LandingPricing } from "@/components/landing/pricing";
import { LandingFAQ } from "@/components/landing/faq";
import { LandingCTA } from "@/components/landing/cta-banner";
import { LandingFooter } from "@/components/landing/footer";
import { SectionDivider } from "@/components/landing/section-divider";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#050608] text-[#F7F8FA] selection:bg-[#00FF95]/30 selection:text-[#00FF95] font-sans antialiased overflow-x-hidden">
      {/* Background Atmosphere: Particle Canvas, Blurred Blobs, Noise & Vignette */}
      <BackgroundAtmosphere />

      {/* Magnetic Mouse Follower Spotlight */}
      <CursorFollower />

      {/* Navigation Header */}
      <LandingNavbar />

      <main className="relative z-10">
        <LandingHero />
        <LandingStats />
        <SectionDivider variant="glow-beam" />
        <LandingFeatures />
        <SectionDivider variant="gradient-line" />
        <DashboardPreview />
        <SectionDivider variant="glow-beam" />
        <LandingHowItWorks />
        <SectionDivider variant="gradient-line" />
        <LandingCapabilities />
        <SectionDivider variant="glow-beam" />
        <LandingTestimonials />
        <SectionDivider variant="gradient-line" />
        <LandingPricing />
        <SectionDivider variant="glow-beam" />
        <LandingFAQ />
        <LandingCTA />
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
}
