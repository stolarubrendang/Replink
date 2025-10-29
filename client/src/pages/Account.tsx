import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";
import Navigation from "@/components/navigation";

export default function Account() {
  const { user, repProfile, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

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

  // For org users, show basic account info
  if (user.role === "org") {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="max-w-4xl mx-auto p-8">
          <h1 className="poster-head text-4xl text-[#F3F3F3] mb-8">ACCOUNT</h1>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6 space-y-4">
            <div>
              <p className="text-[#9ca3af] text-sm">Display Name</p>
              <p className="text-[#F3F3F3] text-xl poster-head">{user.displayName}</p>
            </div>
            <div>
              <p className="text-[#9ca3af] text-sm">Username</p>
              <p className="text-[#F3F3F3]">{user.username}</p>
            </div>
            <div>
              <p className="text-[#9ca3af] text-sm">Account Type</p>
              <p className="text-[#F3F3F3] uppercase">Organization</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // For rep users, show full profile
  if (!repProfile) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="max-w-4xl mx-auto p-8">
          <h1 className="poster-head text-4xl text-[#F3F3F3] mb-8">ACCOUNT</h1>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <p className="text-[#9ca3af]">No profile data found. Please complete your onboarding.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="account-page">
      <Navigation />
      
      <div className="max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="poster-head text-5xl text-[#F3F3F3] mb-2">{user.displayName}</h1>
          <p className="text-[#9ca3af] text-lg">@{user.username}</p>
        </div>

        {/* Profile Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Experience & Background */}
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Experience</h2>
            <div className="space-y-4">
              <div>
                <p className="text-[#9ca3af] text-sm">Years of Experience</p>
                <p className="text-[#F3F3F3] text-2xl poster-num">{repProfile.yearsExperience || "Not set"}</p>
              </div>
              {repProfile.accomplishments && repProfile.accomplishments.length > 0 && (
                <div>
                  <p className="text-[#9ca3af] text-sm mb-2">Accomplishments</p>
                  <div className="space-y-2">
                    {repProfile.accomplishments.map((acc, i) => (
                      <div key={i} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-3">
                        <p className="text-[#F3F3F3] text-sm">{acc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Industry & Location Preferences */}
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Preferences</h2>
            <div className="space-y-4">
              {repProfile.industries && repProfile.industries.length > 0 && (
                <div>
                  <p className="text-[#9ca3af] text-sm mb-2">Industries</p>
                  <div className="flex flex-wrap gap-2">
                    {repProfile.industries.map((ind, i) => (
                      <span key={i} className="px-3 py-1 bg-[#28D1B4]/20 text-[#28D1B4] rounded-full text-sm poster-head">
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {repProfile.preferredLocations && repProfile.preferredLocations.length > 0 && (
                <div>
                  <p className="text-[#9ca3af] text-sm mb-2">Preferred Locations</p>
                  <div className="flex flex-wrap gap-2">
                    {repProfile.preferredLocations.map((loc, i) => (
                      <span key={i} className="px-3 py-1 bg-[#FF5F1F]/20 text-[#FF5F1F] rounded-full text-sm">
                        {loc.city}, {loc.state}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Culture Preferences */}
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Culture & Work Style</h2>
            <div className="space-y-3">
              {repProfile.culturePreferences?.managementStyle && repProfile.culturePreferences.managementStyle.length > 0 && (
                <div>
                  <p className="text-[#9ca3af] text-sm">Management Style</p>
                  <p className="text-[#F3F3F3]">{repProfile.culturePreferences.managementStyle.join(", ")}</p>
                </div>
              )}
              {repProfile.culturePreferences?.teamSize && (
                <div>
                  <p className="text-[#9ca3af] text-sm">Team Size</p>
                  <p className="text-[#F3F3F3]">{repProfile.culturePreferences.teamSize}</p>
                </div>
              )}
              {repProfile.culturePreferences?.trainingImportance && (
                <div>
                  <p className="text-[#9ca3af] text-sm">Training Importance</p>
                  <p className="text-[#F3F3F3]">{repProfile.culturePreferences.trainingImportance}</p>
                </div>
              )}
              {repProfile.culturePreferences?.scheduleFlexibility && (
                <div>
                  <p className="text-[#9ca3af] text-sm">Schedule Flexibility</p>
                  <p className="text-[#F3F3F3]">{repProfile.culturePreferences.scheduleFlexibility}</p>
                </div>
              )}
            </div>
          </div>

          {/* Compensation Preferences */}
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Compensation</h2>
            <div className="space-y-3">
              {repProfile.compensationPreferences?.minWeeklyEarnings && (
                <div>
                  <p className="text-[#9ca3af] text-sm">Minimum Weekly Earnings</p>
                  <p className="text-[#28D1B4] text-3xl poster-num">${repProfile.compensationPreferences.minWeeklyEarnings.toLocaleString()}</p>
                </div>
              )}
              {repProfile.compensationPreferences?.preferredStructure && repProfile.compensationPreferences.preferredStructure.length > 0 && (
                <div>
                  <p className="text-[#9ca3af] text-sm">Preferred Structure</p>
                  <p className="text-[#F3F3F3]">{repProfile.compensationPreferences.preferredStructure.join(", ")}</p>
                </div>
              )}
            </div>
          </div>

          {/* Photo & Video */}
          {(repProfile.photoUrl || repProfile.videoUrl) && (
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6 lg:col-span-2">
              <h2 className="poster-head text-2xl text-[#F3F3F3] mb-4 uppercase">Media</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {repProfile.photoUrl && (
                  <div>
                    <p className="text-[#9ca3af] text-sm mb-2">Profile Photo</p>
                    <div className="bg-[#0B0B0C] border border-[#333] rounded-lg p-3">
                      <p className="text-[#F3F3F3] text-sm truncate">{repProfile.photoUrl}</p>
                    </div>
                  </div>
                )}
                {repProfile.videoUrl && (
                  <div>
                    <p className="text-[#9ca3af] text-sm mb-2">Video Introduction</p>
                    <div className="bg-[#0B0B0C] border border-[#333] rounded-lg p-3">
                      <p className="text-[#F3F3F3] text-sm truncate">{repProfile.videoUrl}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}