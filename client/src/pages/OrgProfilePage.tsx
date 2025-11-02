import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { CheckCircle, ChevronLeft, ChevronRight, Trophy, Award, Star, Target, TrendingUp, Users, DollarSign, Clock } from "lucide-react";
import type { OrgProfile, PartnerCompany, OrgRecord, Opportunity } from "@shared/schema";
import { useState } from "react";
import OpportunityPosterCard from "@/components/OpportunityPosterCard";

export default function OrgProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const [currentCultureImageIndex, setCurrentCultureImageIndex] = useState(0);

  // Fetch org profile
  const { data: orgProfile, isLoading: profileLoading, error: profileError } = useQuery<OrgProfile | null>({
    queryKey: [`/api/org-profile/${userId}`],
    queryFn: async () => {
      const res = await fetch(`/api/org-profile/${userId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch org profile");
      return res.json();
    },
    enabled: !!userId,
  });

  // Fetch partner companies
  const { data: partnerCompanies = [], isLoading: partnersLoading } = useQuery<PartnerCompany[]>({
    queryKey: [`/api/partner-companies/${userId}`],
    queryFn: async () => {
      const res = await fetch(`/api/partner-companies/${userId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch partner companies");
      return res.json();
    },
    enabled: !!userId,
  });

  // Fetch org records
  const { data: orgRecords = [], isLoading: recordsLoading } = useQuery<OrgRecord[]>({
    queryKey: [`/api/org-records/${userId}`],
    queryFn: async () => {
      const res = await fetch(`/api/org-records/${userId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch org records");
      return res.json();
    },
    enabled: !!userId,
  });

  // Fetch all opportunities and filter by orgUserId
  const { data: allOpportunities = [], isLoading: opportunitiesLoading } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
  });

  // Filter opportunities by this org
  const orgOpportunities = allOpportunities.filter(opp => opp.orgUserId === userId);

  // Loading state
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse" data-testid="loading-profile">
            LOADING PROFILE...
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (profileError) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="poster-head text-2xl text-[#FF5F1F] mb-4" data-testid="error-profile">
              ERROR LOADING PROFILE
            </div>
            <p className="text-[#9ca3af]">Unable to load organization profile. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  // Profile not found
  if (!orgProfile) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="poster-head text-2xl text-[#F3F3F3] mb-4" data-testid="not-found-profile">
              ORGANIZATION NOT FOUND
            </div>
            <p className="text-[#9ca3af]">This organization profile does not exist.</p>
          </div>
        </div>
      </div>
    );
  }

  // Get record icon based on type
  const getRecordIcon = (recordType: string) => {
    const type = recordType.toLowerCase();
    if (type.includes("revenue") || type.includes("sales")) return DollarSign;
    if (type.includes("fastest") || type.includes("speed")) return Clock;
    if (type.includes("team") || type.includes("group")) return Users;
    if (type.includes("top") || type.includes("first")) return Trophy;
    if (type.includes("growth") || type.includes("increase")) return TrendingUp;
    if (type.includes("achievement") || type.includes("award")) return Award;
    if (type.includes("target") || type.includes("goal")) return Target;
    return Star;
  };

  const teamCultureImages = orgProfile.teamCultureImages || [];
  const hasMultipleCultureImages = teamCultureImages.length > 1;

  const nextCultureImage = () => {
    setCurrentCultureImageIndex((prev) => (prev + 1) % teamCultureImages.length);
  };

  const prevCultureImage = () => {
    setCurrentCultureImageIndex((prev) => (prev - 1 + teamCultureImages.length) % teamCultureImages.length);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="org-profile-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="mb-16 text-center" data-testid="hero-section">
          {/* Company Logo */}
          <div className="flex justify-center mb-6">
            {orgProfile.logoUrl ? (
              <img 
                src={orgProfile.logoUrl} 
                alt={orgProfile.companyName}
                className="w-32 h-32 rounded-xl object-cover border-2 border-[#333]"
                data-testid="org-logo"
              />
            ) : (
              <div 
                className="w-32 h-32 rounded-xl flex items-center justify-center poster-head text-4xl text-[#0B0B0C]"
                style={{ backgroundColor: orgProfile.accentColor }}
                data-testid="org-logo-placeholder"
              >
                {orgProfile.companyName.substring(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          {/* Company Name */}
          <h1 className="poster-head text-5xl text-[#F3F3F3] mb-4 uppercase" data-testid="org-name">
            {orgProfile.companyName}
          </h1>

          {/* Mission Statement */}
          {orgProfile.missionStatement && (
            <p className="text-[#9ca3af] text-lg max-w-3xl mx-auto mb-8" data-testid="mission-statement">
              {orgProfile.missionStatement}
            </p>
          )}

          {/* Quick Metrics Bar */}
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6 max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Commissions Paid */}
              <div className="text-center" data-testid="metric-commissions">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-[#28D1B4]" />
                  <p className="text-[#9ca3af] text-sm uppercase">Total Paid</p>
                </div>
                <p className="poster-num-lg text-[#28D1B4]">
                  ${orgProfile.totalCommissionsPaid?.toLocaleString() || "0"}
                </p>
              </div>

              {/* Six Figure Earners */}
              <div className="text-center" data-testid="metric-six-figure">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className="w-5 h-5 text-[#FF5F1F]" />
                  <p className="text-[#9ca3af] text-sm uppercase">Six Figure Earners</p>
                </div>
                <p className="poster-num-lg text-[#FF5F1F]">
                  {orgProfile.sixFigureEarnersCount || 0}
                </p>
              </div>

              {/* Fastest to 100K */}
              <div className="text-center" data-testid="metric-fastest-100k">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-[#28D1B4]" />
                  <p className="text-[#9ca3af] text-sm uppercase">Fastest to $100K</p>
                  {orgProfile.fastestTo100KProofUrl && (
                    <CheckCircle className="w-4 h-4 text-[#28D1B4]" data-testid="fastest-100k-verified" />
                  )}
                </div>
                {orgProfile.fastestTo100K ? (
                  <>
                    <p className="poster-head text-xl text-[#F3F3F3]">{orgProfile.fastestTo100K}</p>
                    <p className="text-[#28D1B4] text-sm">{orgProfile.fastestTo100KDays} days</p>
                  </>
                ) : (
                  <p className="text-[#9ca3af] text-sm">N/A</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Partner Companies Section */}
        {partnersLoading ? (
          <div className="mb-16">
            <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">Loading partners...</div>
          </div>
        ) : partnerCompanies.length > 0 ? (
          <div className="mb-16" data-testid="partner-companies-section">
            <h2 className="poster-head text-4xl text-[#F3F3F3] mb-8 uppercase">Companies We Represent</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {partnerCompanies.map((partner) => (
                <div 
                  key={partner.id} 
                  className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6 hover:-translate-y-1 transition-all duration-300"
                  data-testid={`partner-card-${partner.id}`}
                >
                  {/* Partner Logo */}
                  <div className="flex items-center justify-between mb-4">
                    {partner.logoUrl ? (
                      <img 
                        src={partner.logoUrl} 
                        alt={partner.companyName}
                        className="w-12 h-12 rounded-lg object-cover"
                        data-testid={`partner-logo-${partner.id}`}
                      />
                    ) : (
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center poster-head text-lg text-[#0B0B0C]"
                        style={{ backgroundColor: orgProfile.accentColor }}
                      >
                        {partner.companyName.substring(0, 1).toUpperCase()}
                      </div>
                    )}
                    {partner.verified === 1 && (
                      <CheckCircle className="w-5 h-5 text-[#28D1B4]" data-testid={`partner-verified-${partner.id}`} />
                    )}
                  </div>

                  {/* Partner Name */}
                  <h3 className="poster-head text-xl text-[#F3F3F3] mb-4 uppercase" data-testid={`partner-name-${partner.id}`}>
                    {partner.companyName}
                  </h3>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[#9ca3af] text-xs uppercase mb-1">Total Paid</p>
                      <p className="poster-num text-[#28D1B4]" data-testid={`partner-total-paid-${partner.id}`}>
                        ${partner.totalPaid?.toLocaleString() || "0"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#9ca3af] text-xs uppercase mb-1">Reps</p>
                      <p className="poster-num text-[#FF5F1F]" data-testid={`partner-rep-count-${partner.id}`}>
                        {partner.repCount || 0}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Team Culture Section */}
        {teamCultureImages.length > 0 && (
          <div className="mb-16" data-testid="team-culture-section">
            <h2 className="poster-head text-4xl text-[#F3F3F3] mb-8 uppercase">Our Team Culture</h2>
            
            <div className="relative bg-[#1a1a1a] border border-[#333] rounded-xl overflow-hidden">
              {/* Image */}
              <div className="aspect-video">
                <img 
                  src={teamCultureImages[currentCultureImageIndex]} 
                  alt={`Team culture ${currentCultureImageIndex + 1}`}
                  className="w-full h-full object-cover"
                  data-testid={`culture-image-${currentCultureImageIndex}`}
                />
              </div>

              {/* Navigation Arrows (show only if multiple images) */}
              {hasMultipleCultureImages && (
                <>
                  <button
                    onClick={prevCultureImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                    aria-label="Previous image"
                    data-testid="culture-prev-button"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={nextCultureImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                    aria-label="Next image"
                    data-testid="culture-next-button"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              {/* Progress Dots */}
              {hasMultipleCultureImages && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2" data-testid="culture-progress-dots">
                  {teamCultureImages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentCultureImageIndex(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === currentCultureImageIndex 
                          ? 'bg-white w-6' 
                          : 'bg-white/40 hover:bg-white/60'
                      }`}
                      aria-label={`Go to image ${index + 1}`}
                      data-testid={`culture-dot-${index}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Record Breakers Section */}
        {recordsLoading ? (
          <div className="mb-16">
            <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">Loading records...</div>
          </div>
        ) : orgRecords.length > 0 ? (
          <div className="mb-16" data-testid="record-breakers-section">
            <h2 className="poster-head text-4xl text-[#F3F3F3] mb-8 uppercase">Record Breakers</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orgRecords.map((record) => {
                const RecordIcon = getRecordIcon(record.recordType);
                return (
                  <div 
                    key={record.id} 
                    className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6 hover:-translate-y-1 transition-all duration-300"
                    data-testid={`record-card-${record.id}`}
                  >
                    {/* Icon and Verification */}
                    <div className="flex items-center justify-between mb-4">
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${orgProfile.accentColor}20` }}
                      >
                        <RecordIcon className="w-6 h-6" style={{ color: orgProfile.accentColor }} />
                      </div>
                      {record.verified === 1 && (
                        <CheckCircle className="w-5 h-5 text-[#28D1B4]" data-testid={`record-verified-${record.id}`} />
                      )}
                    </div>

                    {/* Record Type */}
                    <h3 className="poster-head text-lg text-[#F3F3F3] mb-3 uppercase" data-testid={`record-type-${record.id}`}>
                      {record.recordType}
                    </h3>

                    {/* Record Value */}
                    <p 
                      className="poster-num-lg mb-3" 
                      style={{ color: orgProfile.accentColor }}
                      data-testid={`record-value-${record.id}`}
                    >
                      {record.recordValue}
                    </p>

                    {/* Holder Name */}
                    {record.holderName && (
                      <p className="text-[#9ca3af] text-sm" data-testid={`record-holder-${record.id}`}>
                        Held by {record.holderName}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Active Opportunities Section */}
        {opportunitiesLoading ? (
          <div className="mb-16">
            <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">Loading opportunities...</div>
          </div>
        ) : orgOpportunities.length > 0 ? (
          <div className="mb-16" data-testid="active-opportunities-section">
            <h2 className="poster-head text-4xl text-[#F3F3F3] mb-8 uppercase">Current Openings</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orgOpportunities.map((opportunity) => (
                <div key={opportunity.id} className="relative">
                  <OpportunityPosterCard opportunity={opportunity} />
                  {/* View Details Button Overlay */}
                  <Link href={`/opportunities#${opportunity.id}`}>
                    <a 
                      className="absolute inset-0 flex items-end justify-center pb-6 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-xl"
                      data-testid={`view-details-${opportunity.id}`}
                    >
                      <button className="px-6 py-2 bg-[#28D1B4] text-[#0B0B0C] poster-head rounded-lg hover:bg-[#28D1B4]/90 transition-colors">
                        VIEW DETAILS
                      </button>
                    </a>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ) : null}

      </div>
    </div>
  );
}
