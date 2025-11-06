import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Edit, Eye, Users, TrendingUp, DollarSign, Trophy, Award, Target, ExternalLink, Video } from "lucide-react";
import type { RepProfile, IndustryAchievement, RepAward, FieldGallery, Opportunity, User } from "@shared/schema";
import { useAuth } from "@/contexts/AuthContext";

export default function RepProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const [, setLocation] = useLocation();
  const { user: currentUser } = useAuth();

  // Check if current user owns this profile
  const isOwner = currentUser?.id === userId;

  // Fetch user data to get displayName and username
  const { data: profileUser } = useQuery<User>({
    queryKey: [`/api/user/${userId}`],
    queryFn: async () => {
      const res = await fetch(`/api/user/${userId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json();
    },
    enabled: !!userId,
  });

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
  const { data: achievements = [] } = useQuery<IndustryAchievement[]>({
    queryKey: [`/api/industry-achievements/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/industry-achievements/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch rep awards
  const { data: awards = [] } = useQuery<RepAward[]>({
    queryKey: [`/api/rep-awards/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/rep-awards/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch field gallery
  const { data: gallery = [] } = useQuery<FieldGallery[]>({
    queryKey: [`/api/field-gallery/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/field-gallery/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch opportunities for preview
  const { data: opportunities = [] } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
    queryFn: async () => {
      const res = await fetch("/api/opportunities", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  // Loading state
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse" data-testid="loading-profile">
            LOADING...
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

  const topAchievements = achievements.slice(0, 4);
  const topAwards = awards.slice(0, 4);
  const galleryPhotos = gallery.slice(0, 8);
  const matchedOpportunities = opportunities.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="rep-profile-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {/* Hero Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#28D1B4] to-[#FF5F1F] rounded-2xl flex items-center justify-center">
              <span className="text-2xl md:text-3xl font-bold text-white poster-head">
                {(profileUser?.displayName || "REP").substring(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-[#F3F3F3] poster-head" data-testid="rep-name">
                {profileUser?.displayName || "Sales Rep"}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[#28D1B4] text-sm flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  Sales Representative
                </span>
                <span className="text-[#9ca3af] text-sm">@{profileUser?.username || "user"}</span>
              </div>
            </div>
          </div>
          {isOwner && (
            <div className="flex gap-2 md:gap-3">
              <Button
                onClick={() => setLocation("/account")}
                variant="outline"
                className="border-[#333] text-[#F3F3F3] hover:bg-[#1a1a1a] text-xs md:text-sm px-2 md:px-4"
                size="sm"
                data-testid="button-view-account"
              >
                <Eye className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
                <span className="hidden sm:inline">Account</span>
              </Button>
              <Button
                onClick={() => setLocation("/profile/edit")}
                className="bg-[#28D1B4] hover:bg-[#28D1B4]/80 text-white text-xs md:text-sm px-2 md:px-4"
                size="sm"
                data-testid="button-edit-profile"
              >
                <Edit className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
                <span className="hidden sm:inline">Edit Profile</span>
              </Button>
            </div>
          )}
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4" data-testid="stat-earnings">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              Total Earnings
            </div>
            <div className="text-[#28D1B4] text-xl md:text-2xl font-bold poster-num">
              ${((repProfile?.totalEarnings || 0) / 1000).toFixed(0)}K
            </div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4" data-testid="stat-achievements">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              Achievements
            </div>
            <div className="text-[#FFD700] text-xl md:text-2xl font-bold poster-num">{achievements.length}</div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4" data-testid="stat-awards">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <Award className="w-3 h-3" />
              Awards
            </div>
            <div className="text-[#FF5F1F] text-xl md:text-2xl font-bold poster-num">{awards.length}</div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4" data-testid="stat-doors">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <Target className="w-3 h-3" />
              Doors Knocked
            </div>
            <div className="text-[#F3F3F3] text-xl md:text-2xl font-bold poster-num">
              {((repProfile?.doorsKnocked || 0) / 1000).toFixed(1)}K
            </div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4" data-testid="stat-close-rate">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Close Rate
            </div>
            <div className="text-[#28D1B4] text-xl md:text-2xl font-bold poster-num">
              {repProfile?.closeRate || 0}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Introduction */}
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#F3F3F3] poster-head">Video Introduction</h2>
                <span className="text-[#9ca3af] text-xs flex items-center gap-1">
                  <Video className="w-3 h-3" />
                  60 sec max
                </span>
              </div>
              {repProfile?.introVideoUrl ? (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-[#0B0B0C] border border-[#333]">
                  <video 
                    controls 
                    className="w-full h-full"
                    data-testid="video-intro"
                  >
                    <source src={repProfile.introVideoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : (
                <div className="text-center py-12 text-[#9ca3af] border-2 border-dashed border-[#333] rounded-lg">
                  <Video className="w-12 h-12 mx-auto mb-3 text-[#28D1B4]" />
                  <p className="mb-2 font-medium">No intro video yet</p>
                  <p className="text-sm mb-4">Record a 60-second pitch about your sales style</p>
                  {isOwner && (
                    <Button 
                      onClick={() => setLocation("/profile/edit")}
                      className="bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                      data-testid="button-add-video"
                    >
                      Record Intro Video
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Field Gallery */}
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#F3F3F3] poster-head">Field Gallery</h2>
                {isOwner && (
                  <button 
                    onClick={() => setLocation("/profile/edit")}
                    className="text-[#28D1B4] text-sm hover:underline flex items-center gap-1"
                    data-testid="link-view-all-gallery"
                  >
                    View all
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
              {galleryPhotos.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {galleryPhotos.map((photo) => (
                    <div key={photo.id} className="relative">
                      <div className="aspect-square rounded-lg overflow-hidden bg-[#0B0B0C] border border-[#333]">
                        <img 
                          src={photo.photoUrl} 
                          alt={photo.caption || "Field photo"} 
                          className="w-full h-full object-cover"
                          data-testid={`gallery-image-${photo.id}`}
                        />
                      </div>
                      {photo.caption && (
                        <p className="text-[#9ca3af] text-xs mt-1 truncate">{photo.caption}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[#9ca3af]">
                  <p>No field photos yet</p>
                  {isOwner && (
                    <Button 
                      onClick={() => setLocation("/profile/edit")}
                      className="mt-3 bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                      data-testid="button-add-photos"
                    >
                      Add Photos
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Accomplishments */}
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#F3F3F3] poster-head">Accomplishments</h2>
                <span className="text-[#9ca3af] text-sm">Badges</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Top Achievements */}
                {topAchievements.map((achievement) => (
                  <div key={achievement.id} className="bg-[#0B0B0C] border border-[#FFD700]/30 rounded-lg p-4 flex items-center gap-3" data-testid={`achievement-${achievement.id}`}>
                    <div className="w-12 h-12 bg-[#FFD700]/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Trophy className="w-6 h-6 text-[#FFD700]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[#F3F3F3] font-bold poster-head truncate">{achievement.achievement}</div>
                      <div className="text-[#FFD700] text-sm">{achievement.industry} • {achievement.year}</div>
                    </div>
                  </div>
                ))}
                {/* Top Awards */}
                {topAwards.map((award) => (
                  <div key={award.id} className="bg-[#0B0B0C] border border-[#28D1B4]/30 rounded-lg p-4 flex items-center gap-3" data-testid={`award-${award.id}`}>
                    <div className="w-12 h-12 bg-[#28D1B4]/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Award className="w-6 h-6 text-[#28D1B4]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[#F3F3F3] font-bold poster-head truncate">{award.awardType}</div>
                      <div className="text-[#28D1B4] text-sm">{award.year}</div>
                    </div>
                  </div>
                ))}
                {/* Add more if empty */}
                {achievements.length === 0 && awards.length === 0 && (
                  <div className="col-span-2 text-center py-8 text-[#9ca3af]">
                    <p>No accomplishments yet</p>
                    {isOwner && (
                      <Button 
                        onClick={() => setLocation("/profile/edit")}
                        className="mt-3 bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                        data-testid="button-add-achievements"
                      >
                        Add Achievements
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Opportunities */}
          <div className="space-y-6">
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#F3F3F3] poster-head">Opportunities</h2>
                <span className="text-[#9ca3af] text-xs">Top Matches</span>
              </div>
              {matchedOpportunities.length > 0 ? (
                <div className="space-y-3">
                  {matchedOpportunities.map((opp) => (
                    <div key={opp.id} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4" data-testid={`opportunity-${opp.id}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-[#28D1B4] rounded-full"></div>
                          <span className="text-[#F3F3F3] font-bold text-sm poster-head">
                            {opp.location.city}, {opp.location.state}
                          </span>
                        </div>
                      </div>
                      <div className="text-[#F3F3F3] font-bold mb-1">{opp.role}</div>
                      <div className="text-[#28D1B4] text-lg font-bold poster-num mb-2">
                        {opp.avgEarnings}/week
                      </div>
                      <div className="flex items-center gap-2 text-[#9ca3af] text-xs mb-3">
                        <span>{opp.duration}</span>
                        <span>•</span>
                        <span>{opp.availableSpots} seats left</span>
                      </div>
                      <Button 
                        className="w-full bg-[#28D1B4] hover:bg-[#28D1B4]/80 text-white"
                        size="sm"
                        onClick={() => setLocation("/opportunities")}
                        data-testid="button-apply-opportunity"
                      >
                        Apply
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[#9ca3af]">
                  <p className="mb-3">No opportunities available</p>
                  <Button 
                    onClick={() => setLocation("/opportunities")}
                    className="bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                    size="sm"
                    data-testid="button-browse-opportunities"
                  >
                    Browse All
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
