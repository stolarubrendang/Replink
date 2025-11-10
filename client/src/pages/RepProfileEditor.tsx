import { useState, useEffect } from "react";
import { Plus, X, Upload, Trash2, Video, Camera } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { uploadFile, uploadVideo } from "@/lib/upload";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navigation from "@/components/navigation";
import { AvatarUpload } from "@/components/profile/AvatarUpload";
import { apiRequest } from "@/lib/queryClient";
import type { RepProfile, IndustryAchievement, RepAward, FieldGallery } from "@shared/schema";

type BasicStatsData = {
  photoUrl: string | null;
  introVideoUrl: string | null;
  totalEarnings: number | null;
  doorsKnocked: number | null;
  closeRate: string;
  isPublic: boolean;
};

type AchievementFormData = {
  id?: string;
  industry: string;
  earnings: number;
  year: number;
  achievement: string;
  proofUrl: string | null;
};

type AwardFormData = {
  id?: string;
  awardType: string;
  year: number;
  proofUrl: string | null;
};

type GalleryFormData = {
  id?: string;
  photoUrl: string;
  caption: string;
};

const AWARD_TYPES = [
  "Golden Door",
  "President's Club",
  "Platinum",
  "Top 10",
  "Rookie of Year",
  "Other"
];

const INDUSTRIES = [
  "Pest Control",
  "Solar",
  "Roofing",
  "Security",
  "Telecommunications",
  "HVAC",
  "Windows/Siding",
  "Landscaping",
  "Cleaning Services",
  "Other"
];

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

const COMPENSATION_TYPES = [
  "Commission Only",
  "Base + Commission",
  "Hourly"
];

const TRAVEL_OPTIONS = [
  "Local Only",
  "Regional",
  "National"
];

export default function RepProfileEditor() {
  const [basicStats, setBasicStats] = useState<BasicStatsData>({
    photoUrl: null,
    introVideoUrl: null,
    totalEarnings: null,
    doorsKnocked: null,
    closeRate: "",
    isPublic: true,
  });
  
  const [achievements, setAchievements] = useState<AchievementFormData[]>([]);
  const [awards, setAwards] = useState<AwardFormData[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryFormData[]>([]);
  
  // Job Preferences state
  const [jobPreferences, setJobPreferences] = useState({
    allStates: true,
    preferredStates: [] as string[],
    allIndustries: true,
    preferredIndustries: [] as string[],
    anyCompensation: true,
    compensationTypes: [] as string[],
    minWeeklyEarnings: null as number | null,
    travelWillingness: null as string | null,
  });
  
  const [videoUploadProgress, setVideoUploadProgress] = useState(0);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Fetch existing rep profile
  const { data: repProfile } = useQuery<RepProfile | null>({
    queryKey: [`/api/rep-profile`],
    queryFn: async () => {
      const res = await fetch(`/api/rep-profile`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rep profile");
      return res.json();
    },
    enabled: !!user,
  });

  // Fetch existing achievements
  const { data: existingAchievements = [] } = useQuery<IndustryAchievement[]>({
    queryKey: [`/api/industry-achievements/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/industry-achievements/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch industry achievements");
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch existing awards
  const { data: existingAwards = [] } = useQuery<RepAward[]>({
    queryKey: [`/api/rep-awards/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/rep-awards/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rep awards");
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Fetch existing gallery
  const { data: existingGallery = [] } = useQuery<FieldGallery[]>({
    queryKey: [`/api/field-gallery/${repProfile?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/field-gallery/${repProfile?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch field gallery");
      return res.json();
    },
    enabled: !!repProfile?.id,
  });

  // Populate form with existing data
  useEffect(() => {
    if (repProfile) {
      setBasicStats({
        photoUrl: repProfile.photoUrl,
        introVideoUrl: repProfile.introVideoUrl,
        totalEarnings: repProfile.totalEarnings,
        doorsKnocked: repProfile.doorsKnocked,
        closeRate: repProfile.closeRate || "",
        isPublic: repProfile.isPublic === 1,
      });
      
      // Populate job preferences
      setJobPreferences({
        allStates: !repProfile.preferredStates || repProfile.preferredStates.length === 0,
        preferredStates: repProfile.preferredStates || [],
        allIndustries: !repProfile.preferredIndustries || repProfile.preferredIndustries.length === 0,
        preferredIndustries: repProfile.preferredIndustries || [],
        anyCompensation: !repProfile.compensationTypes || repProfile.compensationTypes.length === 0,
        compensationTypes: repProfile.compensationTypes || [],
        minWeeklyEarnings: repProfile.minWeeklyEarnings,
        travelWillingness: repProfile.travelWillingness,
      });
    }
  }, [repProfile]);

  useEffect(() => {
    if (existingAchievements.length > 0) {
      setAchievements(existingAchievements.map(a => ({
        id: a.id,
        industry: a.industry,
        earnings: a.earnings,
        year: a.year,
        achievement: a.achievement || "",
        proofUrl: a.proofUrl,
      })));
    }
  }, [existingAchievements]);

  useEffect(() => {
    if (existingAwards.length > 0) {
      setAwards(existingAwards.map(a => ({
        id: a.id,
        awardType: a.awardType,
        year: a.year,
        proofUrl: a.proofUrl,
      })));
    }
  }, [existingAwards]);

  useEffect(() => {
    if (existingGallery.length > 0) {
      setGalleryPhotos(existingGallery.map(g => ({
        id: g.id,
        photoUrl: g.photoUrl,
        caption: g.caption || "",
      })));
    }
  }, [existingGallery]);

  // Profile picture upload handler
  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      const url = await uploadFile(file, "profile-pictures");
      setBasicStats(prev => ({ ...prev, photoUrl: url }));
      toast({ title: "Profile picture uploaded successfully!" });
    } catch (error) {
      toast({ title: "Failed to upload profile picture", variant: "destructive" });
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  // Video upload handler
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingVideo(true);
    setVideoUploadProgress(0);

    try {
      const url = await uploadVideo(file, (progress) => {
        setVideoUploadProgress(progress);
      });
      setBasicStats(prev => ({ ...prev, introVideoUrl: url }));
      toast({ title: "Video uploaded successfully!" });
    } catch (error) {
      toast({ title: "Failed to upload video", variant: "destructive" });
    } finally {
      setIsUploadingVideo(false);
      setVideoUploadProgress(0);
    }
  };

  // Achievement handlers
  const addAchievement = () => {
    setAchievements([...achievements, {
      industry: "",
      earnings: 0,
      year: new Date().getFullYear(),
      achievement: "",
      proofUrl: null,
    }]);
  };

  const removeAchievement = (index: number) => {
    setAchievements(achievements.filter((_, i) => i !== index));
  };

  const updateAchievement = (index: number, field: keyof AchievementFormData, value: any) => {
    const updated = [...achievements];
    updated[index] = { ...updated[index], [field]: value };
    setAchievements(updated);
  };

  const handleAchievementProofUpload = async (index: number, file: File) => {
    setIsUploading(true);
    try {
      const url = await uploadFile(file, "achievements");
      updateAchievement(index, "proofUrl", url);
      toast({ title: "Proof uploaded successfully!" });
    } catch (error) {
      toast({ title: "Failed to upload proof", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  // Award handlers
  const addAward = () => {
    setAwards([...awards, {
      awardType: "",
      year: new Date().getFullYear(),
      proofUrl: null,
    }]);
  };

  const removeAward = (index: number) => {
    setAwards(awards.filter((_, i) => i !== index));
  };

  const updateAward = (index: number, field: keyof AwardFormData, value: any) => {
    const updated = [...awards];
    updated[index] = { ...updated[index], [field]: value };
    setAwards(updated);
  };

  const handleAwardProofUpload = async (index: number, file: File) => {
    setIsUploading(true);
    try {
      const url = await uploadFile(file, "awards");
      updateAward(index, "proofUrl", url);
      toast({ title: "Proof uploaded successfully!" });
    } catch (error) {
      toast({ title: "Failed to upload proof", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  // Gallery handlers
  const handleGalleryPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadPromises = files.map(file => uploadFile(file, "gallery"));
      const urls = await Promise.all(uploadPromises);
      
      const newPhotos = urls.map(url => ({
        photoUrl: url,
        caption: "",
      }));
      
      setGalleryPhotos([...galleryPhotos, ...newPhotos]);
      toast({ title: `${files.length} photo(s) uploaded!` });
    } catch (error) {
      toast({ title: "Failed to upload photos", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const removeGalleryPhoto = (index: number) => {
    setGalleryPhotos(galleryPhotos.filter((_, i) => i !== index));
  };

  const updateGalleryCaption = (index: number, caption: string) => {
    const updated = [...galleryPhotos];
    updated[index] = { ...updated[index], caption };
    setGalleryPhotos(updated);
  };

  // Form submission
  const handleSave = async () => {
    if (!user) {
      toast({ title: "Not authenticated", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      // 1. Create/Update rep profile
      const profileData = {
        photoUrl: basicStats.photoUrl || null,
        introVideoUrl: basicStats.introVideoUrl || null,
        totalEarnings: basicStats.totalEarnings || null,
        doorsKnocked: basicStats.doorsKnocked || null,
        closeRate: basicStats.closeRate || null,
        isPublic: basicStats.isPublic ? 1 : 0,
        awardsCount: awards.length,
        // Job Preferences (null/empty means "All")
        preferredStates: jobPreferences.allStates ? null : jobPreferences.preferredStates,
        preferredIndustries: jobPreferences.allIndustries ? null : jobPreferences.preferredIndustries,
        compensationTypes: jobPreferences.anyCompensation ? null : jobPreferences.compensationTypes,
        minWeeklyEarnings: jobPreferences.minWeeklyEarnings,
        travelWillingness: jobPreferences.travelWillingness,
      };

      // Use POST to create if profile doesn't exist, PUT to update if it does
      const method = repProfile ? "PUT" : "POST";
      await apiRequest(method, "/api/rep-profile", profileData);

      // Refresh profile to get ID
      await queryClient.invalidateQueries({ queryKey: ["/api/rep-profile"] });
      const updatedProfile = await queryClient.fetchQuery<RepProfile>({
        queryKey: ["/api/rep-profile"],
      });

      if (!updatedProfile) {
        throw new Error("Failed to get updated profile");
      }

      // 2. Save achievements
      for (const achievement of achievements) {
        const achievementData = {
          repProfileId: updatedProfile.id,
          industry: achievement.industry,
          earnings: achievement.earnings,
          year: achievement.year,
          achievement: achievement.achievement,
          proofUrl: achievement.proofUrl,
          verified: 0,
        };

        if (achievement.id) {
          // Update existing
          await apiRequest("PATCH", `/api/industry-achievements/${achievement.id}`, achievementData);
        } else {
          // Create new
          await apiRequest("POST", "/api/industry-achievements", achievementData);
        }
      }

      // 3. Save awards
      for (const award of awards) {
        const awardData = {
          repProfileId: updatedProfile.id,
          awardType: award.awardType,
          year: award.year,
          proofUrl: award.proofUrl,
          verified: 0,
        };

        if (award.id) {
          // Update existing
          await apiRequest("PATCH", `/api/rep-awards/${award.id}`, awardData);
        } else {
          // Create new
          await apiRequest("POST", "/api/rep-awards", awardData);
        }
      }

      // 4. Save gallery photos
      for (const photo of galleryPhotos) {
        if (!photo.id) {
          // Create new photo
          await apiRequest("POST", "/api/field-gallery", {
            repProfileId: updatedProfile.id,
            photoUrl: photo.photoUrl,
            caption: photo.caption,
          });
        }
      }

      // Invalidate all queries
      queryClient.invalidateQueries({ queryKey: ["/api/rep-profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/industry-achievements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rep-awards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/field-gallery"] });

      toast({
        title: "Profile saved!",
        description: "Your rep profile has been updated successfully.",
      });

      // Redirect to profile page
      setLocation(`/profile/${user.id}`);
    } catch (error: any) {
      toast({
        title: "Failed to save profile",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!user || user.role !== "rep") {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="poster-head text-2xl text-[#F3F3F3] mb-4">ACCESS DENIED</div>
            <p className="text-[#9ca3af]">Only reps can edit their profile.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="rep-profile-editor">
      <Navigation />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="poster-head text-4xl text-[#F3F3F3] mb-2">EDIT YOUR PROFILE</h1>
          <p className="text-[#9ca3af]">Showcase your achievements and stats to attract top opportunities</p>
        </div>

        {/* Section 1: Basic Stats */}
        <Card className="bg-[#1a1a1a] border-[#333] p-6 mb-6" data-testid="section-basic-stats">
          <h2 className="poster-head text-2xl text-[#F3F3F3] mb-6">BASIC STATS</h2>
          
          {/* Profile Picture Upload */}
          <AvatarUpload
            value={basicStats.photoUrl}
            onUpload={async (file) => {
              if (!user?.id) {
                toast({ title: "Please wait for profile to load", variant: "destructive" });
                return;
              }
              
              setIsUploadingPhoto(true);
              let uploadedUrl: string | null = null;
              
              try {
                // Upload file to object storage
                uploadedUrl = await uploadFile(file, "profile-pictures");
                setBasicStats(prev => ({ ...prev, photoUrl: uploadedUrl }));
                
                // Auto-save to database immediately (always PUT since profile exists)
                await apiRequest("PUT", "/api/rep-profile", { photoUrl: uploadedUrl });
                
                // Refresh the profile data
                await queryClient.invalidateQueries({ queryKey: ["/api/rep-profile"] });
                await queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
                
                toast({ title: "Profile picture uploaded successfully!" });
              } catch (error) {
                // Rollback local state on save failure
                setBasicStats(prev => ({ ...prev, photoUrl: basicStats.photoUrl }));
                toast({ title: "Failed to save profile picture", variant: "destructive" });
              } finally {
                setIsUploadingPhoto(false);
              }
            }}
            onRemove={async () => {
              if (!user?.id) return;
              
              const previousPhotoUrl = basicStats.photoUrl;
              setBasicStats(prev => ({ ...prev, photoUrl: null }));
              
              try {
                // Auto-save removal to database
                await apiRequest("PUT", "/api/rep-profile", { photoUrl: null });
                await queryClient.invalidateQueries({ queryKey: ["/api/rep-profile"] });
                await queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
                toast({ title: "Profile picture removed" });
              } catch (error) {
                // Rollback on failure
                setBasicStats(prev => ({ ...prev, photoUrl: previousPhotoUrl }));
                toast({ title: "Failed to remove profile picture", variant: "destructive" });
              }
            }}
            isUploading={isUploadingPhoto}
            label="Profile Picture"
            name={user?.displayName || "User"}
            testId="profile-picture"
          />
          
          {/* Video Upload */}
          <div className="mb-6">
            <Label htmlFor="video-upload" className="text-[#F3F3F3] mb-2 block">
              Intro Video
            </Label>
            {basicStats.introVideoUrl ? (
              <div className="space-y-4">
                <video 
                  controls 
                  className="w-full max-w-md rounded-lg border border-[#333]"
                  data-testid="video-preview"
                >
                  <source src={basicStats.introVideoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                <Button
                  variant="outline"
                  onClick={() => setBasicStats(prev => ({ ...prev, introVideoUrl: null }))}
                  className="bg-[#0B0B0C] border-[#FF5F1F] text-[#FF5F1F] hover:bg-[#FF5F1F] hover:text-[#0B0B0C]"
                  data-testid="button-remove-video"
                >
                  <X className="w-4 h-4 mr-2" />
                  Remove Video
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Input
                  id="video-upload"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  disabled={isUploadingVideo}
                  className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
                  data-testid="input-video-upload"
                />
                {isUploadingVideo && (
                  <div className="space-y-2">
                    <Progress value={videoUploadProgress} className="w-full" data-testid="progress-video" />
                    <p className="text-sm text-[#9ca3af]">{Math.round(videoUploadProgress)}% uploaded</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Total Earnings */}
          <div className="mb-6">
            <Label htmlFor="total-earnings" className="text-[#F3F3F3] mb-2 block">
              Total Earnings
            </Label>
            <Input
              id="total-earnings"
              type="number"
              value={basicStats.totalEarnings || ""}
              onChange={(e) => setBasicStats(prev => ({ ...prev, totalEarnings: parseInt(e.target.value) || null }))}
              placeholder="0"
              className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
              data-testid="input-total-earnings"
            />
          </div>

          {/* Doors Knocked */}
          <div className="mb-6">
            <Label htmlFor="doors-knocked" className="text-[#F3F3F3] mb-2 block">
              Doors Knocked
            </Label>
            <Input
              id="doors-knocked"
              type="number"
              value={basicStats.doorsKnocked || ""}
              onChange={(e) => setBasicStats(prev => ({ ...prev, doorsKnocked: parseInt(e.target.value) || null }))}
              placeholder="0"
              className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
              data-testid="input-doors-knocked"
            />
          </div>

          {/* Close Rate */}
          <div className="mb-6">
            <Label htmlFor="close-rate" className="text-[#F3F3F3] mb-2 block">
              Close Rate (e.g., "23.4%")
            </Label>
            <Input
              id="close-rate"
              type="text"
              value={basicStats.closeRate}
              onChange={(e) => setBasicStats(prev => ({ ...prev, closeRate: e.target.value }))}
              placeholder="23.4%"
              className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
              data-testid="input-close-rate"
            />
          </div>

          {/* Public/Private Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="is-public" className="text-[#F3F3F3] mb-1 block">
                Profile Visibility
              </Label>
              <p className="text-sm text-[#9ca3af]">
                {basicStats.isPublic ? "Public - Anyone can view your profile" : "Private - Only you can view your profile"}
              </p>
            </div>
            <Switch
              id="is-public"
              checked={basicStats.isPublic}
              onCheckedChange={(checked) => setBasicStats(prev => ({ ...prev, isPublic: checked }))}
              data-testid="switch-is-public"
            />
          </div>
        </Card>

        {/* Section 2: Job Preferences */}
        <Card className="bg-[#1a1a1a] border-[#333] p-6 mb-6" data-testid="section-job-preferences">
          <h2 className="poster-head text-2xl text-[#F3F3F3] mb-2">JOB PREFERENCES</h2>
          <p className="text-sm text-[#9ca3af] mb-6">
            Set your job preferences to see better-matched opportunities. All preferences are optional - toggle "All" to skip any category.
          </p>

          {/* States Preference */}
          <div className="mb-6 pb-6 border-b border-[#333]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Label className="text-[#F3F3F3] mb-1 block">Location Preferences</Label>
                <p className="text-sm text-[#9ca3af]">
                  {jobPreferences.allStates ? "Willing to work in all states" : `${jobPreferences.preferredStates.length} states selected`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="all-states" className="text-[#F3F3F3]">All States</Label>
                <Switch
                  id="all-states"
                  checked={jobPreferences.allStates}
                  onCheckedChange={(checked) => setJobPreferences(prev => ({ ...prev, allStates: checked }))}
                  data-testid="switch-all-states"
                />
              </div>
            </div>
            {!jobPreferences.allStates && (
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {US_STATES.map(state => (
                  <button
                    key={state}
                    type="button"
                    onClick={() => {
                      const isSelected = jobPreferences.preferredStates.includes(state);
                      setJobPreferences(prev => ({
                        ...prev,
                        preferredStates: isSelected
                          ? prev.preferredStates.filter(s => s !== state)
                          : [...prev.preferredStates, state]
                      }));
                    }}
                    className={`px-2 py-1 rounded text-sm font-medium transition-colors ${
                      jobPreferences.preferredStates.includes(state)
                        ? "bg-[#28D1B4] text-[#0B0B0C]"
                        : "bg-[#0B0B0C] text-[#F3F3F3] border border-[#333] hover:border-[#28D1B4]"
                    }`}
                    data-testid={`button-state-${state.toLowerCase()}`}
                  >
                    {state}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Industries Preference */}
          <div className="mb-6 pb-6 border-b border-[#333]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Label className="text-[#F3F3F3] mb-1 block">Industry Preferences</Label>
                <p className="text-sm text-[#9ca3af]">
                  {jobPreferences.allIndustries ? "Open to all industries" : `${jobPreferences.preferredIndustries.length} industries selected`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="all-industries" className="text-[#F3F3F3]">All Industries</Label>
                <Switch
                  id="all-industries"
                  checked={jobPreferences.allIndustries}
                  onCheckedChange={(checked) => setJobPreferences(prev => ({ ...prev, allIndustries: checked }))}
                  data-testid="switch-all-industries"
                />
              </div>
            </div>
            {!jobPreferences.allIndustries && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {INDUSTRIES.map(industry => (
                  <button
                    key={industry}
                    type="button"
                    onClick={() => {
                      const isSelected = jobPreferences.preferredIndustries.includes(industry);
                      setJobPreferences(prev => ({
                        ...prev,
                        preferredIndustries: isSelected
                          ? prev.preferredIndustries.filter(i => i !== industry)
                          : [...prev.preferredIndustries, industry]
                      }));
                    }}
                    className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                      jobPreferences.preferredIndustries.includes(industry)
                        ? "bg-[#28D1B4] text-[#0B0B0C]"
                        : "bg-[#0B0B0C] text-[#F3F3F3] border border-[#333] hover:border-[#28D1B4]"
                    }`}
                    data-testid={`button-industry-${industry.toLowerCase().replace(/\//g, '-').replace(/\s+/g, '-')}`}
                  >
                    {industry}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Compensation Preference */}
          <div className="mb-6 pb-6 border-b border-[#333]">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Label className="text-[#F3F3F3] mb-1 block">Compensation Structure</Label>
                <p className="text-sm text-[#9ca3af]">
                  {jobPreferences.anyCompensation ? "Any compensation type" : `${jobPreferences.compensationTypes.length} types selected`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="any-compensation" className="text-[#F3F3F3]">Any Type</Label>
                <Switch
                  id="any-compensation"
                  checked={jobPreferences.anyCompensation}
                  onCheckedChange={(checked) => setJobPreferences(prev => ({ ...prev, anyCompensation: checked }))}
                  data-testid="switch-any-compensation"
                />
              </div>
            </div>
            {!jobPreferences.anyCompensation && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {COMPENSATION_TYPES.map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      const isSelected = jobPreferences.compensationTypes.includes(type);
                      setJobPreferences(prev => ({
                        ...prev,
                        compensationTypes: isSelected
                          ? prev.compensationTypes.filter(t => t !== type)
                          : [...prev.compensationTypes, type]
                      }));
                    }}
                    className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                      jobPreferences.compensationTypes.includes(type)
                        ? "bg-[#28D1B4] text-[#0B0B0C]"
                        : "bg-[#0B0B0C] text-[#F3F3F3] border border-[#333] hover:border-[#28D1B4]"
                    }`}
                    data-testid={`button-compensation-${type.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Min Weekly Earnings */}
          <div className="mb-6 pb-6 border-b border-[#333]">
            <Label htmlFor="min-weekly-earnings" className="text-[#F3F3F3] mb-2 block">
              Minimum Weekly Earnings (Optional)
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]">$</span>
              <Input
                id="min-weekly-earnings"
                type="number"
                value={jobPreferences.minWeeklyEarnings || ""}
                onChange={(e) => setJobPreferences(prev => ({ 
                  ...prev, 
                  minWeeklyEarnings: e.target.value ? parseInt(e.target.value) : null 
                }))}
                placeholder="800"
                className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3] pl-7"
                data-testid="input-min-weekly-earnings"
              />
            </div>
            <p className="text-xs text-[#9ca3af] mt-1">
              Leave blank to see all opportunities regardless of earnings
            </p>
          </div>

          {/* Travel Willingness */}
          <div>
            <Label htmlFor="travel-willingness" className="text-[#F3F3F3] mb-2 block">
              Travel Willingness (Optional)
            </Label>
            <Select
              value={jobPreferences.travelWillingness || undefined}
              onValueChange={(value) => setJobPreferences(prev => ({ ...prev, travelWillingness: value || null }))}
            >
              <SelectTrigger className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]" data-testid="select-travel-willingness">
                <SelectValue placeholder="Select travel preference (optional)" />
              </SelectTrigger>
              <SelectContent>
                {TRAVEL_OPTIONS.map(option => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-[#9ca3af] mt-1">
              Leave blank to see all opportunities regardless of travel requirements
            </p>
          </div>
        </Card>

        {/* Section 3: Industry Achievements */}
        <Card className="bg-[#1a1a1a] border-[#333] p-6 mb-6" data-testid="section-achievements">
          <div className="flex items-center justify-between mb-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3]">INDUSTRY ACHIEVEMENTS</h2>
            <Button
              onClick={addAchievement}
              className="bg-[#28D1B4] hover:bg-[#28D1B4]/90 text-[#0B0B0C]"
              data-testid="button-add-achievement"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Achievement
            </Button>
          </div>

          {achievements.length === 0 ? (
            <p className="text-[#9ca3af] text-center py-8">No achievements yet. Click "Add Achievement" to get started.</p>
          ) : (
            <div className="space-y-6">
              {achievements.map((achievement, index) => (
                <div key={index} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4" data-testid={`achievement-${index}`}>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-[#F3F3F3] font-semibold">Achievement #{index + 1}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAchievement(index)}
                      className="text-[#FF5F1F] hover:text-[#FF5F1F] hover:bg-[#FF5F1F]/10"
                      data-testid={`button-remove-achievement-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Industry</Label>
                      <Input
                        value={achievement.industry}
                        onChange={(e) => updateAchievement(index, "industry", e.target.value)}
                        placeholder="e.g., Solar, Pest Control, Roofing"
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-achievement-industry-${index}`}
                      />
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Earnings</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]">$</span>
                        <Input
                          type="number"
                          value={achievement.earnings || ""}
                          onChange={(e) => updateAchievement(index, "earnings", parseInt(e.target.value) || 0)}
                          placeholder="0"
                          className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3] pl-7"
                          data-testid={`input-achievement-earnings-${index}`}
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Year</Label>
                      <Input
                        type="number"
                        value={achievement.year}
                        onChange={(e) => updateAchievement(index, "year", parseInt(e.target.value))}
                        placeholder="2025"
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-achievement-year-${index}`}
                      />
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Proof Upload</Label>
                      <Input
                        type="file"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAchievementProofUpload(index, file);
                        }}
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-achievement-proof-${index}`}
                      />
                      {achievement.proofUrl && (
                        <p className="text-xs text-[#28D1B4] mt-1">✓ Proof uploaded</p>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <Label className="text-[#F3F3F3] mb-2 block">Achievement Description</Label>
                      <Textarea
                        value={achievement.achievement}
                        onChange={(e) => updateAchievement(index, "achievement", e.target.value)}
                        placeholder="Describe your achievement..."
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        rows={3}
                        data-testid={`textarea-achievement-description-${index}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Section 3: Awards & Recognition */}
        <Card className="bg-[#1a1a1a] border-[#333] p-6 mb-6" data-testid="section-awards">
          <div className="flex items-center justify-between mb-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3]">AWARDS & RECOGNITION</h2>
            <Button
              onClick={addAward}
              className="bg-[#28D1B4] hover:bg-[#28D1B4]/90 text-[#0B0B0C]"
              data-testid="button-add-award"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Award
            </Button>
          </div>

          {awards.length === 0 ? (
            <p className="text-[#9ca3af] text-center py-8">No awards yet. Click "Add Award" to get started.</p>
          ) : (
            <div className="space-y-6">
              {awards.map((award, index) => (
                <div key={index} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4" data-testid={`award-${index}`}>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-[#F3F3F3] font-semibold">Award #{index + 1}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAward(index)}
                      className="text-[#FF5F1F] hover:text-[#FF5F1F] hover:bg-[#FF5F1F]/10"
                      data-testid={`button-remove-award-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Award Type</Label>
                      <Select
                        value={award.awardType}
                        onValueChange={(value) => updateAward(index, "awardType", value)}
                      >
                        <SelectTrigger className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]" data-testid={`select-award-type-${index}`}>
                          <SelectValue placeholder="Select award type" />
                        </SelectTrigger>
                        <SelectContent>
                          {AWARD_TYPES.map(type => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Year</Label>
                      <Input
                        type="number"
                        value={award.year}
                        onChange={(e) => updateAward(index, "year", parseInt(e.target.value))}
                        placeholder="2025"
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-award-year-${index}`}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label className="text-[#F3F3F3] mb-2 block">Proof Upload</Label>
                      <Input
                        type="file"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleAwardProofUpload(index, file);
                        }}
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-award-proof-${index}`}
                      />
                      {award.proofUrl && (
                        <p className="text-xs text-[#28D1B4] mt-1">✓ Proof uploaded</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Section 4: Field Gallery */}
        <Card className="bg-[#1a1a1a] border-[#333] p-6 mb-6" data-testid="section-gallery">
          <div className="flex items-center justify-between mb-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3]">FIELD GALLERY</h2>
            <div>
              <Input
                id="gallery-upload"
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryPhotosUpload}
                disabled={isUploading}
                className="hidden"
              />
              <Button
                onClick={() => document.getElementById("gallery-upload")?.click()}
                disabled={isUploading}
                className="bg-[#28D1B4] hover:bg-[#28D1B4]/90 text-[#0B0B0C]"
                data-testid="button-upload-photos"
              >
                <Upload className="w-4 h-4 mr-2" />
                {isUploading ? "Uploading..." : "Upload Photos"}
              </Button>
            </div>
          </div>

          {galleryPhotos.length === 0 ? (
            <p className="text-[#9ca3af] text-center py-8">No photos yet. Click "Upload Photos" to add images to your gallery.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {galleryPhotos.map((photo, index) => (
                <div key={index} className="bg-[#0B0B0C] border border-[#333] rounded-lg overflow-hidden" data-testid={`gallery-photo-${index}`}>
                  <div className="relative aspect-square">
                    <img 
                      src={photo.photoUrl} 
                      alt={`Gallery photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeGalleryPhoto(index)}
                      className="absolute top-2 right-2 bg-[#0B0B0C]/80 text-[#FF5F1F] hover:bg-[#FF5F1F] hover:text-[#0B0B0C]"
                      data-testid={`button-remove-photo-${index}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="p-3">
                    <Input
                      value={photo.caption}
                      onChange={(e) => updateGalleryCaption(index, e.target.value)}
                      placeholder="Add a caption..."
                      className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3] text-sm"
                      data-testid={`input-photo-caption-${index}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Save Button */}
        <div className="flex justify-end gap-4">
          <Button
            variant="outline"
            onClick={() => setLocation(`/profile/${user.id}`)}
            className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3] hover:bg-[#1a1a1a]"
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#28D1B4] hover:bg-[#28D1B4]/90 text-[#0B0B0C] px-8"
            data-testid="button-save"
          >
            {isSaving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </div>
    </div>
  );
}
