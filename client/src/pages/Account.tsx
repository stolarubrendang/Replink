import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Edit, Eye, Video, Award, Image, Building2, Users, Trophy } from "lucide-react";
import type { RepProfile, OrgProfile, IndustryAchievement, RepAward, FieldGallery, PartnerCompany, OrgRecord } from "@shared/schema";

export default function Account() {
  const { user, repProfile: oldRepProfile, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

  // Fetch Phase 2 rep profile data
  const { data: repProfile } = useQuery<RepProfile>({
    queryKey: [`/api/rep-profile`],
    queryFn: async () => {
      const res = await fetch(`/api/rep-profile`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rep profile");
      return res.json();
    },
    enabled: !!user && user.role === "rep",
  });

  const { data: achievements = [] } = useQuery<IndustryAchievement[]>({
    queryKey: [`/api/industry-achievements/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/industry-achievements/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  const { data: awards = [] } = useQuery<RepAward[]>({
    queryKey: [`/api/rep-awards/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/rep-awards/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  const { data: gallery = [] } = useQuery<FieldGallery[]>({
    queryKey: [`/api/field-gallery/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/field-gallery/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch Phase 2 org profile data
  const { data: orgProfile } = useQuery<OrgProfile>({
    queryKey: [`/api/org-profile`],
    queryFn: async () => {
      const res = await fetch(`/api/org-profile`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch org profile");
      return res.json();
    },
    enabled: !!user && user.role === "org",
  });

  const { data: partnerCompanies = [] } = useQuery<PartnerCompany[]>({
    queryKey: [`/api/partner-companies/${user?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/partner-companies/${user?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "org",
  });

  const { data: orgRecords = [] } = useQuery<OrgRecord[]>({
    queryKey: [`/api/org-records/${user?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/org-records/${user?.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "org",
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">
            LOADING...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // For org users
  if (user.role === "org") {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="max-w-6xl mx-auto p-8">
          {/* Header with action buttons */}
          <div className="mb-8 flex items-start justify-between">
            <div>
              <h1 className="poster-head text-5xl text-[#F3F3F3] mb-2">{user.displayName}</h1>
              <p className="text-[#9ca3af] text-lg">@{user.username} • Organization</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => setLocation(`/org/${user.id}`)}
                variant="outline"
                className="border-[#FF5F1F] text-[#FF5F1F] hover:bg-[#FF5F1F] hover:text-white"
                data-testid="button-view-public-profile"
              >
                <Eye className="w-4 h-4 mr-2" />
                View Public Page
              </Button>
              <Button
                onClick={() => setLocation("/org/edit")}
                className="bg-[#FF5F1F] hover:bg-[#FF5F1F]/80 text-white"
                data-testid="button-edit-profile"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Company Profile
              </Button>
            </div>
          </div>

          {/* Profile Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Building2 className="w-5 h-5 text-[#28D1B4]" />
                <p className="text-[#9ca3af] text-sm">Company Mission</p>
              </div>
              <p className="text-[#F3F3F3] text-sm line-clamp-2">
                {orgProfile?.missionStatement || "Not set"}
              </p>
            </div>

            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-5 h-5 text-[#FF5F1F]" />
                <p className="text-[#9ca3af] text-sm">Partner Companies</p>
              </div>
              <p className="text-[#F3F3F3] text-3xl poster-num">{partnerCompanies.length}</p>
            </div>

            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Trophy className="w-5 h-5 text-[#FFD700]" />
                <p className="text-[#9ca3af] text-sm">Record Breakers</p>
              </div>
              <p className="text-[#F3F3F3] text-3xl poster-num">{orgRecords.length}</p>
            </div>

            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-5 h-5 text-[#28D1B4]" />
                <p className="text-[#9ca3af] text-sm">6-Figure Earners</p>
              </div>
              <p className="text-[#28D1B4] text-3xl poster-num">
                {orgProfile?.sixFigureEarnersCount || 0}
              </p>
            </div>
          </div>

          {/* Company Metrics */}
          {orgProfile && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
                <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Company Metrics</h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-[#9ca3af] text-sm">Total Commissions Paid</p>
                    <p className="text-[#28D1B4] text-3xl poster-num">
                      ${(orgProfile.totalCommissionsPaid || 0).toLocaleString()}
                    </p>
                  </div>
                  {orgProfile.fastestTo100K && (
                    <div>
                      <p className="text-[#9ca3af] text-sm">Fastest to $100K</p>
                      <p className="text-[#F3F3F3] text-xl poster-head">{orgProfile.fastestTo100K}</p>
                      <p className="text-[#FF5F1F] text-lg">
                        {orgProfile.fastestTo100KDays} days
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
                <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Basic Info</h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-[#9ca3af] text-sm">Display Name</p>
                    <p className="text-[#F3F3F3] text-xl">{user.displayName}</p>
                  </div>
                  <div>
                    <p className="text-[#9ca3af] text-sm">Username</p>
                    <p className="text-[#F3F3F3]">@{user.username}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // For rep users
  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="account-page">
      <Navigation />
      
      <div className="max-w-6xl mx-auto p-8">
        {/* Header with action buttons */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="poster-head text-5xl text-[#F3F3F3] mb-2">{user.displayName}</h1>
            <p className="text-[#9ca3af] text-lg">@{user.username} • Sales Representative</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => setLocation(`/profile/${user.id}`)}
              variant="outline"
              className="border-[#28D1B4] text-[#28D1B4] hover:bg-[#28D1B4] hover:text-white"
              data-testid="button-view-public-profile"
            >
              <Eye className="w-4 h-4 mr-2" />
              View Public Profile
            </Button>
            <Button
              onClick={() => setLocation("/profile/edit")}
              className="bg-[#28D1B4] hover:bg-[#28D1B4]/80 text-white"
              data-testid="button-edit-profile"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Profile Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Video className="w-5 h-5 text-[#FF5F1F]" />
              <p className="text-[#9ca3af] text-sm">Intro Video</p>
            </div>
            <p className="text-[#F3F3F3] text-lg poster-head">
              {repProfile?.introVideoUrl ? "Uploaded" : "Not uploaded"}
            </p>
          </div>

          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Trophy className="w-5 h-5 text-[#FFD700]" />
              <p className="text-[#9ca3af] text-sm">Achievements</p>
            </div>
            <p className="text-[#F3F3F3] text-3xl poster-num">{achievements.length}</p>
          </div>

          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-5 h-5 text-[#28D1B4]" />
              <p className="text-[#9ca3af] text-sm">Awards</p>
            </div>
            <p className="text-[#F3F3F3] text-3xl poster-num">{awards.length}</p>
          </div>

          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Image className="w-5 h-5 text-[#FF5F1F]" />
              <p className="text-[#9ca3af] text-sm">Field Gallery</p>
            </div>
            <p className="text-[#F3F3F3] text-3xl poster-num">{gallery.length}</p>
          </div>
        </div>

        {/* Career Stats */}
        {repProfile && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <h2 className="poster-head text-xl text-[#F3F3F3] mb-4 uppercase">Total Earnings</h2>
              <p className="text-[#28D1B4] text-4xl poster-num">
                ${(repProfile.totalEarnings || 0).toLocaleString()}
              </p>
            </div>

            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <h2 className="poster-head text-xl text-[#F3F3F3] mb-4 uppercase">Doors Knocked</h2>
              <p className="text-[#FF5F1F] text-4xl poster-num">
                {(repProfile.doorsKnocked || 0).toLocaleString()}
              </p>
            </div>

            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <h2 className="poster-head text-xl text-[#F3F3F3] mb-4 uppercase">Close Rate</h2>
              <p className="text-[#FFD700] text-4xl poster-num">
                {repProfile.closeRate || 0}%
              </p>
            </div>
          </div>
        )}

        {/* Old profile data from onboarding (if exists) */}
        {oldRepProfile && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Experience & Background */}
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Experience</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-[#9ca3af] text-sm">Years of Experience</p>
                  <p className="text-[#F3F3F3] text-2xl poster-num">{oldRepProfile.yearsExperience || "Not set"}</p>
                </div>
                {oldRepProfile.accomplishments && oldRepProfile.accomplishments.length > 0 && (
                  <div>
                    <p className="text-[#9ca3af] text-sm mb-2">Accomplishments</p>
                    <div className="space-y-2">
                      {oldRepProfile.accomplishments.map((acc, i) => (
                        <div key={i} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-3">
                          <p className="text-[#F3F3F3] text-sm">{acc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Preferences */}
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Preferences</h2>
              <div className="space-y-4">
                {oldRepProfile.industries && oldRepProfile.industries.length > 0 && (
                  <div>
                    <p className="text-[#9ca3af] text-sm mb-2">Industries</p>
                    <div className="flex flex-wrap gap-2">
                      {oldRepProfile.industries.map((ind, i) => (
                        <span key={i} className="px-3 py-1 bg-[#28D1B4]/20 text-[#28D1B4] rounded-full text-sm poster-head">
                          {ind}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {oldRepProfile.preferredLocations && oldRepProfile.preferredLocations.length > 0 && (
                  <div>
                    <p className="text-[#9ca3af] text-sm mb-2">Preferred Locations</p>
                    <div className="flex flex-wrap gap-2">
                      {oldRepProfile.preferredLocations.map((loc, i) => (
                        <span key={i} className="px-3 py-1 bg-[#FF5F1F]/20 text-[#FF5F1F] rounded-full text-sm">
                          {loc.city}, {loc.state}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Prompt to complete profile if empty */}
        {!repProfile && !oldRepProfile && (
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-8 text-center">
            <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4">Complete Your Profile</h2>
            <p className="text-[#9ca3af] mb-6">
              Add your intro video, achievements, awards, and field gallery to showcase your sales career!
            </p>
            <Button
              onClick={() => setLocation("/profile/edit")}
              className="bg-[#28D1B4] hover:bg-[#28D1B4]/80 text-white"
              data-testid="button-complete-profile"
            >
              <Edit className="w-4 h-4 mr-2" />
              Complete Profile
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
