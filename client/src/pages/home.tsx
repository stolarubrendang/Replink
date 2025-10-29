import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/navigation";
import HeroCarousel from "@/components/hero-carousel";
import OpportunitiesSection from "@/components/opportunities-section";
import RecognitionSection from "@/components/recognition-section";
import OrgHighlights from "@/components/org-highlights";

export default function Home() {
  const { user, repProfile, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Redirect reps who haven't completed onboarding
    if (!isLoading && user && user.role === "rep" && (!repProfile || repProfile.onboardingCompleted === 0)) {
      setLocation("/onboarding");
    }
  }, [user, repProfile, isLoading, setLocation]);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F3] font-inter">
      <Navigation />
      <HeroCarousel />
      <OpportunitiesSection />
      <RecognitionSection />
      <OrgHighlights />
      
      {/* Footer */}
      <footer className="bg-card/50 border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-bebas text-foreground mb-4 tracking-wider">REPLINK</h2>
            <p className="text-xl font-bebas text-muted-foreground tracking-wider">CONNECT · COMPETE · CONQUER</p>
            <div className="mt-8 flex justify-center space-x-8">
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors" data-testid="link-privacy">Privacy</a>
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors" data-testid="link-terms">Terms</a>
              <a href="#" className="text-muted-foreground hover:text-accent transition-colors" data-testid="link-support">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
