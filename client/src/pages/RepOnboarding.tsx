import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Camera, Video, ChevronRight, ChevronLeft, Check } from "lucide-react";

type OnboardingStep = 1 | 2 | 3 | 4 | 5;

interface OnboardingData {
  yearsExperience: number | null;
  accomplishments: string[];
  industries: string[];
  preferredLocations: { city: string; state: string }[];
  culturePreferences: {
    managementStyle: string[];
    teamSize: string;
    trainingImportance: string;
    scheduleFlexibility: string;
  };
  compensationPreferences: {
    minWeeklyEarnings: number | null;
    preferredStructure: string[];
  };
  photoUrl: string | null;
  videoUrl: string | null;
}

const defaultData: OnboardingData = {
  yearsExperience: null,
  accomplishments: [],
  industries: [],
  preferredLocations: [],
  culturePreferences: {
    managementStyle: [],
    teamSize: "",
    trainingImportance: "",
    scheduleFlexibility: "",
  },
  compensationPreferences: {
    minWeeklyEarnings: null,
    preferredStructure: [],
  },
  photoUrl: null,
  videoUrl: null,
};

export default function RepOnboarding() {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(1);
  const [data, setData] = useState<OnboardingData>(defaultData);
  const [newAccomplishment, setNewAccomplishment] = useState("");
  const [newLocation, setNewLocation] = useState({ city: "", state: "" });
  
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const saveProfileMutation = useMutation({
    mutationFn: async (profileData: OnboardingData) => {
      const res = await fetch("/api/rep-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profileData,
          onboardingCompleted: 1,
        }),
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to save profile");
      }
      return res.json();
    },
    onSuccess: async () => {
      // Wait for session to refresh before redirecting
      await queryClient.invalidateQueries({ queryKey: ["/auth/session"] });
      await queryClient.refetchQueries({ queryKey: ["/auth/session"] });
      
      toast({
        title: "Profile completed!",
        description: "Welcome to RepLink. Let's find you the perfect opportunity.",
      });
      
      // Small delay to ensure cache is updated
      setTimeout(() => {
        setLocation("/");
      }, 100);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to save profile",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep((prev) => (prev + 1) as OnboardingStep);
    } else {
      saveProfileMutation.mutate(data);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as OnboardingStep);
    }
  };

  const addAccomplishment = () => {
    if (newAccomplishment.trim() && !data.accomplishments.includes(newAccomplishment.trim())) {
      setData({ ...data, accomplishments: [...data.accomplishments, newAccomplishment.trim()] });
      setNewAccomplishment("");
    }
  };

  const removeAccomplishment = (accomplishment: string) => {
    setData({ ...data, accomplishments: data.accomplishments.filter(a => a !== accomplishment) });
  };

  const addLocation = () => {
    if (newLocation.city.trim() && newLocation.state.trim()) {
      setData({ ...data, preferredLocations: [...data.preferredLocations, { ...newLocation }] });
      setNewLocation({ city: "", state: "" });
    }
  };

  const removeLocation = (index: number) => {
    setData({ ...data, preferredLocations: data.preferredLocations.filter((_, i) => i !== index) });
  };

  const toggleIndustry = (industry: string) => {
    if (data.industries.includes(industry)) {
      setData({ ...data, industries: data.industries.filter(i => i !== industry) });
    } else {
      setData({ ...data, industries: [...data.industries, industry] });
    }
  };

  const toggleManagementStyle = (style: string) => {
    const current = data.culturePreferences.managementStyle;
    if (current.includes(style)) {
      setData({
        ...data,
        culturePreferences: {
          ...data.culturePreferences,
          managementStyle: current.filter(s => s !== style),
        },
      });
    } else {
      setData({
        ...data,
        culturePreferences: {
          ...data.culturePreferences,
          managementStyle: [...current, style],
        },
      });
    }
  };

  const toggleCompensationStructure = (structure: string) => {
    const current = data.compensationPreferences.preferredStructure;
    if (current.includes(structure)) {
      setData({
        ...data,
        compensationPreferences: {
          ...data.compensationPreferences,
          preferredStructure: current.filter(s => s !== structure),
        },
      });
    } else {
      setData({
        ...data,
        compensationPreferences: {
          ...data.compensationPreferences,
          preferredStructure: [...current, structure],
        },
      });
    }
  };

  const industries = ["Solar", "Pest Control", "Fiber/Internet", "Home Security", "HVAC", "Roofing", "Windows/Siding"];
  const managementStyles = ["Hands-on coaching", "Autonomous", "Data-driven", "Culture-first"];
  const compensationStructures = ["Base + Commission", "Commission Only", "Tiered Commission", "Residuals"];

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F3F3F3] py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="poster-head-xl text-[#28D1B4]">COMPLETE YOUR PROFILE</h1>
            <span className="poster-head text-[#F3F3F3]/60">STEP {currentStep}/5</span>
          </div>
          <div className="w-full h-2 bg-[#F3F3F3]/10 rounded-full">
            <div
              className="h-full bg-[#28D1B4] rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-[#F3F3F3]/5 rounded-2xl p-8 border border-[#28D1B4]/20">
          {/* Step 1: Experience & Background */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="poster-head text-2xl text-[#28D1B4] mb-2">EXPERIENCE & BACKGROUND</h2>
                <p className="text-[#F3F3F3]/70 mb-6">Tell us about your sales experience so we can match you with the right opportunities.</p>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-2 block">
                  Years of D2D Experience
                </label>
                <input
                  type="number"
                  min="0"
                  value={data.yearsExperience || ""}
                  onChange={(e) => setData({ ...data, yearsExperience: parseInt(e.target.value) || null })}
                  className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none"
                  placeholder="0"
                  data-testid="input-years-experience"
                />
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-2 block">
                  Top Accomplishments
                </label>
                <p className="text-xs text-[#F3F3F3]/50 mb-3">Add your biggest wins (revenue records, awards, rankings, etc.)</p>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newAccomplishment}
                    onChange={(e) => setNewAccomplishment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addAccomplishment()}
                    className="flex-1 bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none"
                    placeholder="e.g., Top 10 rep in solar nationwide, $350k in 3 months"
                    data-testid="input-accomplishment"
                  />
                  <button
                    onClick={addAccomplishment}
                    className="px-6 py-3 bg-[#28D1B4] text-[#0B0B0C] rounded-lg poster-head text-sm hover:bg-[#28D1B4]/90 transition-colors"
                    data-testid="button-add-accomplishment"
                  >
                    ADD
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.accomplishments.map((accomplishment, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 bg-[#28D1B4]/10 border border-[#28D1B4]/30 rounded-lg px-3 py-2"
                    >
                      <span className="text-sm text-[#F3F3F3]">{accomplishment}</span>
                      <button
                        onClick={() => removeAccomplishment(accomplishment)}
                        className="text-[#FF5F1F] hover:text-[#FF5F1F]/80"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Industry & Location Preferences */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="poster-head text-2xl text-[#28D1B4] mb-2">INDUSTRY & LOCATION</h2>
                <p className="text-[#F3F3F3]/70 mb-6">Which industries and locations interest you?</p>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Preferred Industries (Select all that apply)
                </label>
                <div className="flex flex-wrap gap-3">
                  {industries.map((industry) => (
                    <button
                      key={industry}
                      onClick={() => toggleIndustry(industry)}
                      className={`px-4 py-2 rounded-lg poster-head text-sm transition-colors ${
                        data.industries.includes(industry)
                          ? "bg-[#28D1B4] text-[#0B0B0C]"
                          : "bg-[#F3F3F3]/5 text-[#F3F3F3] border border-[#28D1B4]/20 hover:border-[#28D1B4]"
                      }`}
                      data-testid={`button-industry-${industry.toLowerCase().replace(/\//g, '-')}`}
                    >
                      {industry}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Preferred Locations
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newLocation.city}
                    onChange={(e) => setNewLocation({ ...newLocation, city: e.target.value })}
                    className="flex-1 bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none"
                    placeholder="City"
                    data-testid="input-location-city"
                  />
                  <input
                    type="text"
                    value={newLocation.state}
                    onChange={(e) => setNewLocation({ ...newLocation, state: e.target.value })}
                    className="w-24 bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none"
                    placeholder="ST"
                    data-testid="input-location-state"
                    maxLength={2}
                  />
                  <button
                    onClick={addLocation}
                    className="px-6 py-3 bg-[#28D1B4] text-[#0B0B0C] rounded-lg poster-head text-sm hover:bg-[#28D1B4]/90 transition-colors"
                    data-testid="button-add-location"
                  >
                    ADD
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.preferredLocations.map((location, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 bg-[#28D1B4]/10 border border-[#28D1B4]/30 rounded-lg px-3 py-2"
                    >
                      <span className="text-sm text-[#F3F3F3]">
                        {location.city}, {location.state}
                      </span>
                      <button
                        onClick={() => removeLocation(index)}
                        className="text-[#FF5F1F] hover:text-[#FF5F1F]/80"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Culture & Work Style */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="poster-head text-2xl text-[#28D1B4] mb-2">CULTURE & WORK STYLE</h2>
                <p className="text-[#F3F3F3]/70 mb-6">Help us find organizations that match your working style.</p>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Management Style Preferences
                </label>
                <div className="flex flex-wrap gap-3">
                  {managementStyles.map((style) => (
                    <button
                      key={style}
                      onClick={() => toggleManagementStyle(style)}
                      className={`px-4 py-2 rounded-lg poster-head text-sm transition-colors ${
                        data.culturePreferences.managementStyle.includes(style)
                          ? "bg-[#28D1B4] text-[#0B0B0C]"
                          : "bg-[#F3F3F3]/5 text-[#F3F3F3] border border-[#28D1B4]/20 hover:border-[#28D1B4]"
                      }`}
                      data-testid={`button-management-${style.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Team Size Preference
                </label>
                <div className="flex gap-3">
                  {["Small (5-15)", "Medium (16-50)", "Large (50+)", "No Preference"].map((size) => (
                    <button
                      key={size}
                      onClick={() => setData({ ...data, culturePreferences: { ...data.culturePreferences, teamSize: size } })}
                      className={`px-4 py-2 rounded-lg poster-head text-sm transition-colors ${
                        data.culturePreferences.teamSize === size
                          ? "bg-[#28D1B4] text-[#0B0B0C]"
                          : "bg-[#F3F3F3]/5 text-[#F3F3F3] border border-[#28D1B4]/20 hover:border-[#28D1B4]"
                      }`}
                      data-testid={`button-team-size-${size.toLowerCase().replace(/[()]/g, '').replace(/\s+/g, '-')}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Training Importance
                </label>
                <div className="flex gap-3">
                  {["Very Important", "Somewhat Important", "Not Important"].map((importance) => (
                    <button
                      key={importance}
                      onClick={() => setData({ ...data, culturePreferences: { ...data.culturePreferences, trainingImportance: importance } })}
                      className={`px-4 py-2 rounded-lg poster-head text-sm transition-colors ${
                        data.culturePreferences.trainingImportance === importance
                          ? "bg-[#28D1B4] text-[#0B0B0C]"
                          : "bg-[#F3F3F3]/5 text-[#F3F3F3] border border-[#28D1B4]/20 hover:border-[#28D1B4]"
                      }`}
                      data-testid={`button-training-${importance.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {importance}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Schedule Flexibility
                </label>
                <div className="flex gap-3">
                  {["Need flexibility", "Standard hours OK", "No Preference"].map((flexibility) => (
                    <button
                      key={flexibility}
                      onClick={() => setData({ ...data, culturePreferences: { ...data.culturePreferences, scheduleFlexibility: flexibility } })}
                      className={`px-4 py-2 rounded-lg poster-head text-sm transition-colors ${
                        data.culturePreferences.scheduleFlexibility === flexibility
                          ? "bg-[#28D1B4] text-[#0B0B0C]"
                          : "bg-[#F3F3F3]/5 text-[#F3F3F3] border border-[#28D1B4]/20 hover:border-[#28D1B4]"
                      }`}
                      data-testid={`button-flexibility-${flexibility.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {flexibility}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Compensation Preferences */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="poster-head text-2xl text-[#28D1B4] mb-2">COMPENSATION PREFERENCES</h2>
                <p className="text-[#F3F3F3]/70 mb-6">Set your minimum expectations so we can show you relevant opportunities.</p>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-2 block">
                  Minimum Weekly Earnings ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={data.compensationPreferences.minWeeklyEarnings || ""}
                  onChange={(e) =>
                    setData({
                      ...data,
                      compensationPreferences: {
                        ...data.compensationPreferences,
                        minWeeklyEarnings: parseInt(e.target.value) || null,
                      },
                    })
                  }
                  className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none"
                  placeholder="e.g., 2000"
                  data-testid="input-min-weekly-earnings"
                />
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Preferred Compensation Structure
                </label>
                <div className="flex flex-wrap gap-3">
                  {compensationStructures.map((structure) => (
                    <button
                      key={structure}
                      onClick={() => toggleCompensationStructure(structure)}
                      className={`px-4 py-2 rounded-lg poster-head text-sm transition-colors ${
                        data.compensationPreferences.preferredStructure.includes(structure)
                          ? "bg-[#28D1B4] text-[#0B0B0C]"
                          : "bg-[#F3F3F3]/5 text-[#F3F3F3] border border-[#28D1B4]/20 hover:border-[#28D1B4]"
                      }`}
                      data-testid={`button-compensation-${structure.toLowerCase().replace(/\s+/g, '-').replace(/\+/g, 'plus')}`}
                    >
                      {structure}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Photo & Video */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="poster-head text-2xl text-[#28D1B4] mb-2">PHOTO & VIDEO INTRO</h2>
                <p className="text-[#F3F3F3]/70 mb-6">
                  Help recruiters get to know you with a profile photo and a short video intro.
                </p>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Profile Photo (Optional)
                </label>
                <div className="flex items-center gap-4">
                  {data.photoUrl ? (
                    <div className="relative">
                      <img src={data.photoUrl} alt="Profile" className="w-24 h-24 rounded-lg object-cover" />
                      <button
                        onClick={() => setData({ ...data, photoUrl: null })}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-[#FF5F1F] text-white rounded-full flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="w-24 h-24 bg-[#F3F3F3]/5 border-2 border-dashed border-[#28D1B4]/30 rounded-lg flex items-center justify-center">
                      <Camera className="w-8 h-8 text-[#28D1B4]/50" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="text"
                      value={data.photoUrl || ""}
                      onChange={(e) => setData({ ...data, photoUrl: e.target.value || null })}
                      className="w-full bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none"
                      placeholder="Paste image URL or upload later"
                      data-testid="input-photo-url"
                    />
                    <p className="text-xs text-[#F3F3F3]/50 mt-1">We'll add file upload soon. For now, paste a URL.</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-3 block">
                  Video Intro (Optional)
                </label>
                <p className="text-xs text-[#F3F3F3]/50 mb-3">
                  Record or upload a 60-90 second video introducing yourself. Share your background, what you're looking for, and why
                  you're great at sales.
                </p>
                <div className="flex items-center gap-4">
                  {data.videoUrl ? (
                    <div className="relative flex-1 aspect-video bg-black rounded-lg overflow-hidden">
                      <video src={data.videoUrl} controls className="w-full h-full" />
                      <button
                        onClick={() => setData({ ...data, videoUrl: null })}
                        className="absolute top-2 right-2 w-6 h-6 bg-[#FF5F1F] text-white rounded-full flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 aspect-video bg-[#F3F3F3]/5 border-2 border-dashed border-[#28D1B4]/30 rounded-lg flex flex-col items-center justify-center">
                      <Video className="w-12 h-12 text-[#28D1B4]/50 mb-2" />
                      <p className="text-sm text-[#F3F3F3]/60">No video yet</p>
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  value={data.videoUrl || ""}
                  onChange={(e) => setData({ ...data, videoUrl: e.target.value || null })}
                  className="w-full mt-3 bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg px-4 py-3 text-[#F3F3F3] focus:border-[#28D1B4] focus:outline-none"
                  placeholder="Paste video URL (Loom, YouTube, etc.)"
                  data-testid="input-video-url"
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#F3F3F3]/10">
            {currentStep > 1 ? (
              <button
                onClick={handleBack}
                className="flex items-center gap-2 px-6 py-3 bg-[#F3F3F3]/5 text-[#F3F3F3] rounded-lg poster-head text-sm hover:bg-[#F3F3F3]/10 transition-colors"
                data-testid="button-back"
              >
                <ChevronLeft className="w-4 h-4" />
                BACK
              </button>
            ) : (
              <div />
            )}
            <button
              onClick={handleNext}
              disabled={saveProfileMutation.isPending}
              className="flex items-center gap-2 px-8 py-3 bg-[#28D1B4] text-[#0B0B0C] rounded-lg poster-head text-sm hover:bg-[#28D1B4]/90 transition-colors disabled:opacity-50"
              data-testid="button-next"
            >
              {currentStep === 5 ? (
                saveProfileMutation.isPending ? (
                  "SAVING..."
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    COMPLETE PROFILE
                  </>
                )
              ) : (
                <>
                  NEXT
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
