import { useState, useEffect } from "react";
import { MapPin, Calendar, Clock, ChevronLeft, ChevronRight, CheckCircle, FileText, X, Building2 } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import type { Opportunity } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ApplicationModal from "./ApplicationModal";

type OpportunityWithScore = Opportunity & { matchScore?: number };

interface OpportunityPosterCardProps {
  opportunity: OpportunityWithScore;
  brand?: { primary: string; accent: string; logo?: string; bgImage?: string };
}

export default function OpportunityPosterCard({ opportunity, brand }: OpportunityPosterCardProps) {
  const { user } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showProofDialog, setShowProofDialog] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const availabilityPercentage = (opportunity.availableSpots / opportunity.totalSpots) * 100;
  const isFillingFast = availabilityPercentage < 25;

  // Brand colors with fallbacks to site defaults
  const primaryColor = brand?.primary || "#FF5F1F";
  const accentColor = brand?.accent || "#28D1B4";

  // Get application count for this opportunity
  const { data: applicationCountData } = useQuery<{ count: number }>({
    queryKey: [`/api/applications/count/${opportunity.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/applications/count/${opportunity.id}`, { credentials: "include" });
      if (!res.ok) return { count: 0 };
      return res.json();
    },
    enabled: !!user && user.role === "rep",
  });

  const applicationCount = applicationCountData?.count || 0;
  const hasApplied = applicationCount > 0;
  
  // Format location object to string
  const locationString = typeof opportunity.location === 'string' 
    ? opportunity.location 
    : `${opportunity.location.city}, ${opportunity.location.state}`;

  const cultureImages = opportunity.cultureImages || [];
  const hasVerification = opportunity.verificationStatus && opportunity.verificationStatus !== "none";
  const isVerified = opportunity.verificationStatus === "approved";
  const canViewProof = isVerified && opportunity.showVerificationProof && opportunity.verificationFiles && opportunity.verificationFiles.length > 0;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % cultureImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + cultureImages.length) % cultureImages.length);
  };

  return (
    <div 
      className="relative bg-[#1a1a1a] border border-[#333] rounded-xl overflow-hidden group cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
      data-testid={`opportunity-poster-card-${opportunity.id}`}
    >
      {/* Background overlay for hover effect - no gradients */}
      <div className="absolute inset-0 bg-[#FF5F1F]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative p-6 space-y-4">
        {/* Org Logo + Name */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {opportunity.logoUrl ? (
              <img 
                src={opportunity.logoUrl} 
                alt={opportunity.orgName}
                className="w-10 h-10 rounded-lg object-cover"
              />
            ) : (
              <div 
                className="w-10 h-10 rounded-lg flex items-center justify-center poster-head text-lg text-[#0B0B0C]"
                style={{ backgroundColor: primaryColor }}
              >
                {brand?.logo || opportunity.orgLogo}
              </div>
            )}
            <h3 className="poster-head text-lg text-[#F3F3F3] uppercase">{opportunity.orgName}</h3>
          </div>
          <div className="flex items-center gap-2">
            {opportunity.matchScore !== undefined && (
              <span 
                className={`text-xs font-bold px-2 py-1 rounded ${
                  opportunity.matchScore >= 80 ? "bg-[#28D1B4]/20 text-[#28D1B4] border border-[#28D1B4]/40" :
                  opportunity.matchScore >= 60 ? "bg-yellow-500/20 text-yellow-500 border border-yellow-500/40" :
                  "bg-[#9ca3af]/20 text-[#9ca3af] border border-[#9ca3af]/40"
                }`}
                data-testid={`match-score-${opportunity.id}`}
              >
                {opportunity.matchScore}% match
              </span>
            )}
            {hasVerification && (
            <Dialog open={showProofDialog} onOpenChange={setShowProofDialog}>
              <DialogTrigger asChild>
                <button 
                  className="flex items-center gap-1 px-2 py-1 rounded text-xs border transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: isVerified ? `${accentColor}20` : '#FFA50020',
                    borderColor: isVerified ? accentColor : '#FFA500',
                    color: isVerified ? accentColor : '#FFA500'
                  }}
                  disabled={!canViewProof}
                >
                  {isVerified ? (
                    <>
                      <CheckCircle className="w-3 h-3" />
                      <span>Verified</span>
                      {canViewProof && <FileText className="w-3 h-3 ml-1" />}
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3" />
                      <span>Under Review</span>
                    </>
                  )}
                </button>
              </DialogTrigger>
              {canViewProof && (
                <DialogContent className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]">
                  <DialogHeader>
                    <DialogTitle className="poster-head text-xl">Earnings Verification Proof</DialogTitle>
                    <DialogDescription className="text-[#9ca3af]">
                      This organization has been verified by RepLink. View their submitted payout screenshots below.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                    {opportunity.verificationFiles?.map((file, index) => (
                      <div key={index} className="rounded-lg overflow-hidden border border-[#333]">
                        <img 
                          src={file} 
                          alt={`Verification proof ${index + 1}`}
                          className="w-full h-auto"
                        />
                      </div>
                    ))}
                  </div>
                </DialogContent>
              )}
            </Dialog>
            )}
          </div>
        </div>

        {/* Role Title */}
        <h2 className="poster-head text-2xl text-[#F3F3F3] uppercase leading-tight" data-testid={`role-${opportunity.id}`}>
          {opportunity.role}
        </h2>

        {/* Avg Earnings - Big */}
        <div className="text-center py-2">
          <div className="poster-num-lg" style={{ color: primaryColor }} data-testid={`earnings-${opportunity.id}`}>
            {opportunity.avgEarnings}
          </div>
          <p className="poster-head text-sm uppercase text-[#9ca3af] tracking-wider">/WEEK</p>
        </div>

        {/* Location, Duration */}
        <div className="space-y-2">
          <div className="flex items-center text-sm text-[#9ca3af]">
            <MapPin className="w-4 h-4 mr-2" />
            <span data-testid={`location-${opportunity.id}`}>{locationString}</span>
            <span className="ml-auto" data-testid={`duration-${opportunity.id}`}>{opportunity.duration}</span>
          </div>
        </div>

        {/* Benefits Pills */}
        <div className="flex flex-wrap gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
          {opportunity.benefits.map((benefit, i) => (
            <span 
              key={i}
              className="px-3 py-1 rounded-full text-xs font-medium poster-head uppercase tracking-wide border"
              style={{ 
                backgroundColor: `${accentColor}20`, 
                color: accentColor,
                borderColor: `${accentColor}40`
              }}
              data-testid={`benefit-${opportunity.id}-${i}`}
            >
              {benefit}
            </span>
          ))}
        </div>

        {/* Availability Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-[#9ca3af]">Availability</span>
            <div className="flex items-center space-x-2">
              <span className="poster-num text-[#F3F3F3]" data-testid={`availability-${opportunity.id}`}>
                {opportunity.availableSpots}/{opportunity.totalSpots}
              </span>
              {isFillingFast && (
                <span className="text-[#FF5F1F] text-xs poster-head uppercase tracking-wide" data-testid={`filling-fast-${opportunity.id}`}>
                  Filling Fast
                </span>
              )}
            </div>
          </div>
          <div className="w-full bg-[#333] rounded-full h-2">
            <div 
              className="bg-[#FF5F1F] h-2 rounded-full transition-all duration-300"
              style={{ width: `${availabilityPercentage}%` }}
            />
          </div>
        </div>

        {/* Hook/Description */}
        <p className="text-[#F3F3F3] text-sm leading-relaxed" data-testid={`description-${opportunity.id}`}>
          {opportunity.description}
        </p>

        {/* Culture Photos Carousel */}
        {cultureImages.length > 0 && (
          <div className="relative -mx-6 px-6 py-4 bg-[#0B0B0C]/50">
            <h4 className="poster-head text-xs uppercase tracking-wide text-[#9ca3af] mb-3">Team Culture</h4>
            <div className="relative group/carousel">
              <div className="aspect-video rounded-lg overflow-hidden">
                <img 
                  src={cultureImages[currentImageIndex]} 
                  alt={`Team culture ${currentImageIndex + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              {cultureImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-black/80"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover/carousel:opacity-100 transition-opacity hover:bg-black/80"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="flex justify-center gap-1 mt-2">
                    {cultureImages.map((_, index) => (
                      <div
                        key={index}
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          index === currentImageIndex ? 'bg-[#28D1B4]' : 'bg-[#333]'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          {/* View Company Button */}
          {opportunity.orgUserId && (
            <Link href={`/org/${opportunity.orgUserId}`}>
              <button 
                className="w-full px-4 py-2.5 rounded-md border border-[#333] hover:border-[#555] text-[#F3F3F3] hover:bg-[#1a1a1a] transition-all flex items-center justify-center gap-2"
                data-testid={`button-view-company-${opportunity.id}`}
              >
                <Building2 className="w-4 h-4" />
                <span className="poster-head uppercase text-sm tracking-wide">View Company</span>
              </button>
            </Link>
          )}
          
          {/* Apply Now CTA */}
          {user && user.role === "rep" && (
            <button 
              onClick={() => setShowApplicationModal(true)}
              className="w-full px-4 py-3 rounded-md hover:opacity-90 poster-head tracking-wide transition-opacity uppercase text-[#0B0B0C] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ backgroundColor: hasApplied ? "#28D1B4" : accentColor }}
              data-testid={`button-apply-${opportunity.id}`}
              disabled={applicationCount >= 3}
            >
              {hasApplied ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>APPLIED ({applicationCount}/3)</span>
                </>
              ) : (
                <span>APPLY NOW</span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Application Modal */}
      {user && user.role === "rep" && (
        <ApplicationModal
          opportunity={opportunity}
          open={showApplicationModal}
          onOpenChange={setShowApplicationModal}
          applicationCount={applicationCount}
        />
      )}
    </div>
  );
}