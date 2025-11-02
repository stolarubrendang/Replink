import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/navigation";
import { CheckCircle, Clock, Lock, DollarSign, Target, TrendingUp, Award } from "lucide-react";
import type { RepProfile, IndustryAchievement, RepAward, FieldGallery } from "@shared/schema";
import { useState } from "react";

export default function RepProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const [visiblePhotos, setVisiblePhotos] = useState(12);

  // Fetch rep profile
  const { data: repProfile, isLoading: profileLoading, error: profileError } = useQuery<RepProfile | null>({
    queryKey: [`/api/rep-profile/${userId}`],
    queryFn: async () => {
      const res = await fetch(`/api/rep-profile/${userId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rep profile");
      return res.json();
    },
    enabled: !!userId,
  });

  // Fetch industry achievements
  const { data: achievements = [], isLoading: achievementsLoading } = useQuery<IndustryAchievement[]>({
    queryKey: [`/api/industry-achievements/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/industry-achievements/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch industry achievements");
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch rep awards
  const { data: awards = [], isLoading: awardsLoading } = useQuery<RepAward[]>({
    queryKey: [`/api/rep-awards/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/rep-awards/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rep awards");
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch field gallery
  const { data: gallery = [], isLoading: galleryLoading } = useQuery<FieldGallery[]>({
    queryKey: [`/api/field-gallery/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/field-gallery/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch field gallery");
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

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
            <p className="text-[#9ca3af]">Unable to load profile data. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  // Profile not found
  if (!repProfile) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="poster-head text-2xl text-[#F3F3F3] mb-4" data-testid="not-found-profile">
              PROFILE NOT FOUND
            </div>
            <p className="text-[#9ca3af]">This rep profile does not exist.</p>
          </div>
        </div>
      </div>
    );
  }

  // Privacy check
  const isOwner = user?.id === userId;
  const isPrivate = repProfile.isPublic === 0;
  if (isPrivate && !isOwner) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center" data-testid="private-profile">
            <Lock className="w-16 h-16 text-[#FF5F1F] mx-auto mb-4" />
            <div className="poster-head text-2xl text-[#F3F3F3] mb-4">
              PRIVATE PROFILE
            </div>
            <p className="text-[#9ca3af]">This profile is private and cannot be viewed.</p>
          </div>
        </div>
      </div>
    );
  }

  // Award badge styling
  const getAwardStyle = (awardType: string) => {
    const type = awardType.toLowerCase();
    if (type.includes("golden door")) {
      return { bg: "bg-gradient-to-br from-yellow-400 to-yellow-600", text: "text-yellow-900", border: "border-yellow-500" };
    }
    if (type.includes("president")) {
      return { bg: "bg-gradient-to-br from-gray-300 to-gray-400", text: "text-gray-900", border: "border-gray-400" };
    }
    if (type.includes("platinum")) {
      return { bg: "bg-gradient-to-br from-blue-400 to-blue-600", text: "text-blue-900", border: "border-blue-500" };
    }
    return { bg: "bg-gradient-to-br from-orange-400 to-orange-600", text: "text-orange-900", border: "border-orange-500" };
  };

  const visibleGalleryPhotos = gallery.slice(0, visiblePhotos);
  const hasMorePhotos = visiblePhotos < gallery.length;

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="rep-profile-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {/* Video Player */}
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl overflow-hidden" data-testid="video-section">
            {repProfile.introVideoUrl ? (
              <video 
                controls 
                className="w-full h-full object-cover"
                poster={repProfile.photoUrl || undefined}
                data-testid="intro-video"
              >
                <source src={repProfile.introVideoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : repProfile.photoUrl ? (
              <img 
                src={repProfile.photoUrl} 
                alt="Profile" 
                className="w-full h-full object-cover"
                data-testid="profile-photo"
              />
            ) : (
              <div className="flex items-center justify-center h-64 bg-[#0B0B0C]">
                <p className="text-[#9ca3af] poster-head">NO MEDIA AVAILABLE</p>
              </div>
            )}
          </div>

          {/* Quick Stats Dashboard */}
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-8" data-testid="stats-dashboard">
            <h2 className="poster-head text-3xl text-[#F3F3F3] mb-6 uppercase">Performance Stats</h2>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Total Earnings */}
              <div className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-[#28D1B4]" />
                  <p className="text-[#9ca3af] text-sm uppercase">Total Earnings</p>
                </div>
                <p className="poster-num-lg text-[#28D1B4]" data-testid="stat-earnings">
                  ${repProfile.totalEarnings?.toLocaleString() || "0"}
                </p>
              </div>

              {/* Doors Knocked */}
              <div className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-[#FF5F1F]" />
                  <p className="text-[#9ca3af] text-sm uppercase">Doors Knocked</p>
                </div>
                <p className="poster-num-lg text-[#FF5F1F]" data-testid="stat-doors">
                  {repProfile.doorsKnocked?.toLocaleString() || "0"}
                </p>
              </div>

              {/* Close Rate */}
              <div className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-[#28D1B4]" />
                  <p className="text-[#9ca3af] text-sm uppercase">Close Rate</p>
                </div>
                <p className="poster-num-lg text-[#28D1B4]" data-testid="stat-close-rate">
                  {repProfile.closeRate || "N/A"}
                </p>
              </div>

              {/* Awards Count */}
              <div className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-[#FF5F1F]" />
                  <p className="text-[#9ca3af] text-sm uppercase">Awards</p>
                </div>
                <p className="poster-num-lg text-[#FF5F1F]" data-testid="stat-awards">
                  {repProfile.awardsCount || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Career Achievements Section */}
        {achievementsLoading ? (
          <div className="mb-16">
            <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">Loading achievements...</div>
          </div>
        ) : achievements.length > 0 ? (
          <div className="mb-16" data-testid="achievements-section">
            <h2 className="poster-head text-4xl text-[#F3F3F3] mb-8 uppercase">Career Achievements</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement) => (
                <div 
                  key={achievement.id} 
                  className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6 hover:-translate-y-1 transition-transform duration-200"
                  data-testid={`achievement-card-${achievement.id}`}
                >
                  {/* Industry & Verification */}
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="poster-head text-xl text-[#F3F3F3] uppercase">{achievement.industry}</h3>
                    {achievement.verified === 1 ? (
                      <div className="flex items-center gap-1 px-2 py-1 rounded bg-[#28D1B4]/20 border border-[#28D1B4]">
                        <CheckCircle className="w-3 h-3 text-[#28D1B4]" />
                        <span className="text-[#28D1B4] text-xs" data-testid={`verified-${achievement.id}`}>Verified</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 px-2 py-1 rounded bg-orange-500/20 border border-orange-500">
                        <Clock className="w-3 h-3 text-orange-500" />
                        <span className="text-orange-500 text-xs" data-testid={`pending-${achievement.id}`}>Under Review</span>
                      </div>
                    )}
                  </div>

                  {/* Earnings */}
                  <div className="mb-4">
                    <p className="poster-num text-4xl text-[#28D1B4]" data-testid={`earnings-${achievement.id}`}>
                      ${achievement.earnings.toLocaleString()}
                    </p>
                    <p className="text-[#9ca3af] text-sm">Year: {achievement.year}</p>
                  </div>

                  {/* Achievement Text */}
                  {achievement.achievement && (
                    <p className="text-[#F3F3F3] text-sm mb-3" data-testid={`achievement-text-${achievement.id}`}>
                      {achievement.achievement}
                    </p>
                  )}

                  {/* Proof Indicator */}
                  {achievement.proofUrl && (
                    <div className="flex items-center gap-2 text-[#9ca3af] text-xs">
                      <CheckCircle className="w-3 h-3" />
                      <span>Proof uploaded</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Awards & Recognition Section */}
        {awardsLoading ? (
          <div className="mb-16">
            <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">Loading awards...</div>
          </div>
        ) : awards.length > 0 ? (
          <div className="mb-16" data-testid="awards-section">
            <h2 className="poster-head text-4xl text-[#F3F3F3] mb-8 uppercase">Awards & Recognition</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {awards.map((award) => {
                const style = getAwardStyle(award.awardType);
                return (
                  <div 
                    key={award.id} 
                    className={`${style.bg} ${style.text} border-2 ${style.border} rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200`}
                    data-testid={`award-badge-${award.id}`}
                  >
                    <Award className="w-12 h-12 mx-auto mb-3" />
                    <h3 className="poster-head text-lg uppercase mb-2" data-testid={`award-type-${award.id}`}>
                      {award.awardType}
                    </h3>
                    <p className="poster-num text-xl mb-2">{award.year}</p>
                    
                    {/* Verification Status */}
                    {award.verified === 1 ? (
                      <div className="flex items-center justify-center gap-1 mt-2">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-xs" data-testid={`award-verified-${award.id}`}>Verified</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1 mt-2">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs" data-testid={`award-pending-${award.id}`}>Under Review</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Field Gallery Section */}
        {galleryLoading ? (
          <div className="mb-16">
            <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">Loading gallery...</div>
          </div>
        ) : gallery.length > 0 ? (
          <div className="mb-16" data-testid="gallery-section">
            <h2 className="poster-head text-4xl text-[#F3F3F3] mb-8 uppercase">Field Gallery</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleGalleryPhotos.map((photo) => (
                <div 
                  key={photo.id} 
                  className="relative group overflow-hidden rounded-xl bg-[#1a1a1a] border border-[#333] aspect-square"
                  data-testid={`gallery-photo-${photo.id}`}
                >
                  <img 
                    src={photo.photoUrl} 
                    alt={photo.caption || "Field photo"} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  
                  {/* Caption Overlay on Hover */}
                  {photo.caption && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                      <p className="text-[#F3F3F3] text-sm p-4" data-testid={`caption-${photo.id}`}>
                        {photo.caption}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Load More Button */}
            {hasMorePhotos && (
              <div className="text-center mt-8">
                <button 
                  onClick={() => setVisiblePhotos(prev => prev + 12)}
                  className="px-8 py-3 bg-[#FF5F1F] text-[#0B0B0C] rounded-md hover:opacity-90 poster-head tracking-wide transition-opacity uppercase"
                  data-testid="button-load-more"
                >
                  Load More
                </button>
              </div>
            )}
          </div>
        ) : null}

      </div>
    </div>
  );
}
