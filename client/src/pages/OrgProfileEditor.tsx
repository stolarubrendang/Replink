import { useState, useEffect } from "react";
import { Plus, X, Upload, Trash2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { uploadFile, uploadMultipleFiles } from "@/lib/upload";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navigation from "@/components/navigation";
import { AvatarUpload } from "@/components/profile/AvatarUpload";
import { apiRequest } from "@/lib/queryClient";
import type { OrgProfile, PartnerCompany, OrgRecord } from "@shared/schema";

type CompanyOverviewData = {
  logoUrl: string | null;
  missionStatement: string;
  totalCommissionsPaid: number | null;
  sixFigureEarnersCount: number | null;
  fastestTo100K: string;
  fastestTo100KDays: number | null;
  fastestTo100KProofUrl: string | null;
};

type PartnerCompanyFormData = {
  id?: string;
  companyName: string;
  logoUrl: string | null;
  totalPaid: number | null;
  repCount: number | null;
  proofUrl: string | null;
};

type OrgRecordFormData = {
  id?: string;
  recordType: string;
  recordValue: string;
  holderName: string;
  proofUrl: string | null;
};

const RECORD_TYPES = [
  "Highest Single Week",
  "Most Doors in a Day",
  "Longest Streak",
  "Other"
];

export default function OrgProfileEditor() {
  const [companyOverview, setCompanyOverview] = useState<CompanyOverviewData>({
    logoUrl: null,
    missionStatement: "",
    totalCommissionsPaid: null,
    sixFigureEarnersCount: null,
    fastestTo100K: "",
    fastestTo100KDays: null,
    fastestTo100KProofUrl: null,
  });
  
  const [partnerCompanies, setPartnerCompanies] = useState<PartnerCompanyFormData[]>([]);
  const [orgRecords, setOrgRecords] = useState<OrgRecordFormData[]>([]);
  const [teamCultureImages, setTeamCultureImages] = useState<string[]>([]);
  
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Fetch existing org profile
  const { data: orgProfile } = useQuery<OrgProfile | null>({
    queryKey: [`/api/org-profile`],
    queryFn: async () => {
      const res = await fetch(`/api/org-profile`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch org profile");
      return res.json();
    },
    enabled: !!user && user.role === "org",
  });

  // Fetch existing partner companies
  const { data: existingPartners = [] } = useQuery<PartnerCompany[]>({
    queryKey: [`/api/partner-companies/${user?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/partner-companies/${user?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch partner companies");
      return res.json();
    },
    enabled: !!user?.id,
  });

  // Fetch existing org records
  const { data: existingRecords = [] } = useQuery<OrgRecord[]>({
    queryKey: [`/api/org-records/${user?.id}`],
    queryFn: async () => {
      const res = await fetch(`/api/org-records/${user?.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch org records");
      return res.json();
    },
    enabled: !!user?.id,
  });

  // Populate form with existing data
  useEffect(() => {
    if (orgProfile) {
      setCompanyOverview({
        logoUrl: orgProfile.logoUrl,
        missionStatement: orgProfile.missionStatement || "",
        totalCommissionsPaid: orgProfile.totalCommissionsPaid,
        sixFigureEarnersCount: orgProfile.sixFigureEarnersCount,
        fastestTo100K: orgProfile.fastestTo100K || "",
        fastestTo100KDays: orgProfile.fastestTo100KDays,
        fastestTo100KProofUrl: orgProfile.fastestTo100KProofUrl,
      });
      setTeamCultureImages(orgProfile.teamCultureImages || []);
    }
  }, [orgProfile]);

  useEffect(() => {
    if (existingPartners.length > 0) {
      setPartnerCompanies(existingPartners.map(p => ({
        id: p.id,
        companyName: p.companyName,
        logoUrl: p.logoUrl,
        totalPaid: p.totalPaid,
        repCount: p.repCount,
        proofUrl: p.proofUrl,
      })));
    }
  }, [existingPartners]);

  useEffect(() => {
    if (existingRecords.length > 0) {
      setOrgRecords(existingRecords.map(r => ({
        id: r.id,
        recordType: r.recordType,
        recordValue: r.recordValue,
        holderName: r.holderName || "",
        proofUrl: r.proofUrl,
      })));
    }
  }, [existingRecords]);

  // Logo upload handler
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadFile(file, "logos");
      setCompanyOverview(prev => ({ ...prev, logoUrl: url }));
      toast({ title: "Logo uploaded successfully!" });
    } catch (error) {
      toast({ title: "Failed to upload logo", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setCompanyOverview(prev => ({ ...prev, logoUrl: null }));
  };

  // Fastest to 100K proof upload
  const handleFastestProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadFile(file, "proofs");
      setCompanyOverview(prev => ({ ...prev, fastestTo100KProofUrl: url }));
      toast({ title: "Proof uploaded successfully!" });
    } catch (error) {
      toast({ title: "Failed to upload proof", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  // Partner Companies handlers
  const addPartnerCompany = () => {
    setPartnerCompanies([...partnerCompanies, {
      companyName: "",
      logoUrl: null,
      totalPaid: null,
      repCount: null,
      proofUrl: null,
    }]);
  };

  const removePartnerCompany = (index: number) => {
    setPartnerCompanies(partnerCompanies.filter((_, i) => i !== index));
  };

  const updatePartnerCompany = (index: number, field: keyof PartnerCompanyFormData, value: any) => {
    const updated = [...partnerCompanies];
    updated[index] = { ...updated[index], [field]: value };
    setPartnerCompanies(updated);
  };

  const handlePartnerLogoUpload = async (index: number, file: File) => {
    setIsUploading(true);
    try {
      const url = await uploadFile(file, "logos");
      updatePartnerCompany(index, "logoUrl", url);
      toast({ title: "Partner logo uploaded!" });
    } catch (error) {
      toast({ title: "Failed to upload logo", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handlePartnerProofUpload = async (index: number, file: File) => {
    setIsUploading(true);
    try {
      const url = await uploadFile(file, "proofs");
      updatePartnerCompany(index, "proofUrl", url);
      toast({ title: "Proof uploaded!" });
    } catch (error) {
      toast({ title: "Failed to upload proof", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  // Org Records handlers
  const addOrgRecord = () => {
    setOrgRecords([...orgRecords, {
      recordType: "",
      recordValue: "",
      holderName: "",
      proofUrl: null,
    }]);
  };

  const removeOrgRecord = (index: number) => {
    setOrgRecords(orgRecords.filter((_, i) => i !== index));
  };

  const updateOrgRecord = (index: number, field: keyof OrgRecordFormData, value: any) => {
    const updated = [...orgRecords];
    updated[index] = { ...updated[index], [field]: value };
    setOrgRecords(updated);
  };

  const handleRecordProofUpload = async (index: number, file: File) => {
    setIsUploading(true);
    try {
      const url = await uploadFile(file, "proofs");
      updateOrgRecord(index, "proofUrl", url);
      toast({ title: "Proof uploaded!" });
    } catch (error) {
      toast({ title: "Failed to upload proof", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  // Team Culture Photos handlers
  const handleCulturePhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const urls = await uploadMultipleFiles(files, "culture");
      setTeamCultureImages([...teamCultureImages, ...urls]);
      toast({ title: `${files.length} photo(s) uploaded!` });
    } catch (error) {
      toast({ title: "Failed to upload photos", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const removeCulturePhoto = (index: number) => {
    setTeamCultureImages(teamCultureImages.filter((_, i) => i !== index));
  };

  // Form submission
  const handleSave = async () => {
    if (!user) {
      toast({ title: "Not authenticated", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      // 1. Create/Update org profile
      const profileData = {
        userId: user.id,
        companyName: orgProfile?.companyName || user.displayName,
        accentColor: orgProfile?.accentColor || "#28D1B4",
        logoUrl: companyOverview.logoUrl,
        missionStatement: companyOverview.missionStatement,
        totalCommissionsPaid: companyOverview.totalCommissionsPaid,
        sixFigureEarnersCount: companyOverview.sixFigureEarnersCount,
        fastestTo100K: companyOverview.fastestTo100K,
        fastestTo100KDays: companyOverview.fastestTo100KDays,
        fastestTo100KProofUrl: companyOverview.fastestTo100KProofUrl,
        teamCultureImages,
      };

      const profileResponse = await apiRequest(
        orgProfile ? "PATCH" : "POST",
        "/api/org-profile",
        profileData
      );

      const savedProfile = await profileResponse.json();
      const orgProfileId = savedProfile.id;

      // 2. Save partner companies
      for (const partner of partnerCompanies) {
        if (partner.companyName.trim()) {
          const partnerData = {
            orgProfileId,
            companyName: partner.companyName,
            logoUrl: partner.logoUrl,
            totalPaid: partner.totalPaid,
            repCount: partner.repCount,
            proofUrl: partner.proofUrl,
          };

          if (partner.id) {
            // Update existing
            await apiRequest("PATCH", `/api/partner-companies/${partner.id}`, partnerData);
          } else {
            // Create new
            await apiRequest("POST", "/api/partner-companies", partnerData);
          }
        }
      }

      // 3. Save org records
      for (const record of orgRecords) {
        if (record.recordType && record.recordValue.trim()) {
          const recordData = {
            orgProfileId,
            recordType: record.recordType,
            recordValue: record.recordValue,
            holderName: record.holderName,
            proofUrl: record.proofUrl,
          };

          if (record.id) {
            // Update existing
            await apiRequest("PATCH", `/api/org-records/${record.id}`, recordData);
          } else {
            // Create new
            await apiRequest("POST", "/api/org-records", recordData);
          }
        }
      }

      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-companies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/org-records"] });

      toast({
        title: "Profile saved!",
        description: "Your organization profile has been updated successfully.",
      });

      // Redirect to org profile page
      setLocation(`/org/${user.id}`);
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

  if (!user || user.role !== "org") {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="poster-head text-2xl text-[#F3F3F3]">
            Access denied. Organizations only.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0C]">
      <Navigation />
      
      <div className="max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="poster-head text-5xl text-[#F3F3F3] mb-2" data-testid="text-page-title">
            EDIT ORGANIZATION PROFILE
          </h1>
          <p className="text-[#9ca3af] text-lg">
            Showcase your company's achievements and attract top sales talent
          </p>
        </div>

        <div className="space-y-8">
          {/* Section 1: Company Overview */}
          <Card className="bg-[#1a1a1a] border-[#333] p-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3] mb-6 uppercase" data-testid="text-section-overview">
              Company Overview
            </h2>
            
            <div className="space-y-6">
              {/* Logo Upload */}
              <AvatarUpload
                value={companyOverview.logoUrl}
                onUpload={async (file) => {
                  if (!user?.id) {
                    toast({ title: "Please wait for profile to load", variant: "destructive" });
                    return;
                  }
                  
                  setIsUploadingLogo(true);
                  let uploadedUrl: string | null = null;
                  
                  try {
                    // Upload file to object storage
                    uploadedUrl = await uploadFile(file, "logos");
                    setCompanyOverview(prev => ({ ...prev, logoUrl: uploadedUrl }));
                    
                    // Auto-save to database immediately (always PUT since profile exists)
                    await apiRequest("PUT", "/api/org-profile", { logoUrl: uploadedUrl });
                    
                    // Refresh the profile data
                    await queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
                    await queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
                    
                    toast({ title: "Company logo uploaded successfully!" });
                  } catch (error) {
                    // Rollback local state on save failure
                    setCompanyOverview(prev => ({ ...prev, logoUrl: companyOverview.logoUrl }));
                    toast({ title: "Failed to save company logo", variant: "destructive" });
                  } finally {
                    setIsUploadingLogo(false);
                  }
                }}
                onRemove={async () => {
                  if (!user?.id) return;
                  
                  const previousLogoUrl = companyOverview.logoUrl;
                  setCompanyOverview(prev => ({ ...prev, logoUrl: null }));
                  
                  try {
                    // Auto-save removal to database
                    await apiRequest("PUT", "/api/org-profile", { logoUrl: null });
                    await queryClient.invalidateQueries({ queryKey: ["/api/org-profile"] });
                    await queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
                    toast({ title: "Company logo removed" });
                  } catch (error) {
                    // Rollback on failure
                    setCompanyOverview(prev => ({ ...prev, logoUrl: previousLogoUrl }));
                    toast({ title: "Failed to remove company logo", variant: "destructive" });
                  }
                }}
                isUploading={isUploadingLogo}
                label="Company Logo"
                name={user?.displayName || "Company"}
                aspectRatio="square"
                testId="company-logo"
              />

              {/* Mission Statement */}
              <div>
                <Label htmlFor="mission" className="text-[#F3F3F3] mb-2 block">
                  Mission Statement
                </Label>
                <Textarea
                  id="mission"
                  value={companyOverview.missionStatement}
                  onChange={(e) => setCompanyOverview(prev => ({ ...prev, missionStatement: e.target.value }))}
                  placeholder="Describe your company's mission and values..."
                  className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3] min-h-[100px]"
                  data-testid="input-mission-statement"
                />
              </div>

              {/* Total Commissions Paid */}
              <div>
                <Label htmlFor="totalCommissions" className="text-[#F3F3F3] mb-2 block">
                  Total Commissions Paid
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]">$</span>
                  <Input
                    id="totalCommissions"
                    type="number"
                    value={companyOverview.totalCommissionsPaid || ""}
                    onChange={(e) => setCompanyOverview(prev => ({ 
                      ...prev, 
                      totalCommissionsPaid: e.target.value ? parseInt(e.target.value) : null 
                    }))}
                    placeholder="0"
                    className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3] pl-7"
                    data-testid="input-total-commissions"
                  />
                </div>
              </div>

              {/* Six Figure Earners Count */}
              <div>
                <Label htmlFor="sixFigure" className="text-[#F3F3F3] mb-2 block">
                  Six Figure Earners Count
                </Label>
                <Input
                  id="sixFigure"
                  type="number"
                  value={companyOverview.sixFigureEarnersCount || ""}
                  onChange={(e) => setCompanyOverview(prev => ({ 
                    ...prev, 
                    sixFigureEarnersCount: e.target.value ? parseInt(e.target.value) : null 
                  }))}
                  placeholder="0"
                  className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
                  data-testid="input-six-figure-earners"
                />
              </div>

              {/* Fastest to 100K */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="fastestName" className="text-[#F3F3F3] mb-2 block">
                    Fastest to $100K - Name
                  </Label>
                  <Input
                    id="fastestName"
                    value={companyOverview.fastestTo100K}
                    onChange={(e) => setCompanyOverview(prev => ({ ...prev, fastestTo100K: e.target.value }))}
                    placeholder="Rep name"
                    className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
                    data-testid="input-fastest-name"
                  />
                </div>
                <div>
                  <Label htmlFor="fastestDays" className="text-[#F3F3F3] mb-2 block">
                    Days to $100K
                  </Label>
                  <Input
                    id="fastestDays"
                    type="number"
                    value={companyOverview.fastestTo100KDays || ""}
                    onChange={(e) => setCompanyOverview(prev => ({ 
                      ...prev, 
                      fastestTo100KDays: e.target.value ? parseInt(e.target.value) : null 
                    }))}
                    placeholder="0"
                    className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
                    data-testid="input-fastest-days"
                  />
                </div>
                <div>
                  <Label className="text-[#F3F3F3] mb-2 block">Proof Upload</Label>
                  {companyOverview.fastestTo100KProofUrl ? (
                    <div className="flex items-center gap-2">
                      <span className="text-[#28D1B4] text-sm flex-1 truncate" data-testid="text-fastest-proof-uploaded">
                        ✓ Uploaded
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCompanyOverview(prev => ({ ...prev, fastestTo100KProofUrl: null }))}
                        className="text-[#F3F3F3]"
                        data-testid="button-remove-fastest-proof"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFastestProofUpload}
                      disabled={isUploading}
                      className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
                      data-testid="input-fastest-proof-upload"
                    />
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Section 2: Partner Companies */}
          <Card className="bg-[#1a1a1a] border-[#333] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="poster-head text-2xl text-[#F3F3F3] uppercase" data-testid="text-section-partners">
                Partner Companies
              </h2>
              <Button
                onClick={addPartnerCompany}
                className="bg-[#28D1B4] text-[#0B0B0C] hover:bg-[#28D1B4]/90"
                data-testid="button-add-partner"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Partner
              </Button>
            </div>

            <div className="space-y-6">
              {partnerCompanies.map((partner, index) => (
                <Card key={index} className="bg-[#0B0B0C] border-[#333] p-4" data-testid={`card-partner-${index}`}>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-[#F3F3F3] font-semibold">Partner #{index + 1}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removePartnerCompany(index)}
                      className="text-red-500 hover:text-red-400"
                      data-testid={`button-remove-partner-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Company Name</Label>
                      <Input
                        value={partner.companyName}
                        onChange={(e) => updatePartnerCompany(index, "companyName", e.target.value)}
                        placeholder="Partner company name"
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-partner-name-${index}`}
                      />
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Logo Upload</Label>
                      {partner.logoUrl ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[#28D1B4] text-sm flex-1" data-testid={`text-partner-logo-uploaded-${index}`}>
                            ✓ Uploaded
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updatePartnerCompany(index, "logoUrl", null)}
                            className="text-[#F3F3F3]"
                            data-testid={`button-remove-partner-logo-${index}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handlePartnerLogoUpload(index, file);
                          }}
                          disabled={isUploading}
                          className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                          data-testid={`input-partner-logo-${index}`}
                        />
                      )}
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Total Paid</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9ca3af]">$</span>
                        <Input
                          type="number"
                          value={partner.totalPaid || ""}
                          onChange={(e) => updatePartnerCompany(index, "totalPaid", e.target.value ? parseInt(e.target.value) : null)}
                          placeholder="0"
                          className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3] pl-7"
                          data-testid={`input-partner-total-${index}`}
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Rep Count</Label>
                      <Input
                        type="number"
                        value={partner.repCount || ""}
                        onChange={(e) => updatePartnerCompany(index, "repCount", e.target.value ? parseInt(e.target.value) : null)}
                        placeholder="0"
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-partner-reps-${index}`}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label className="text-[#F3F3F3] mb-2 block">Proof Upload</Label>
                      {partner.proofUrl ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[#28D1B4] text-sm flex-1" data-testid={`text-partner-proof-uploaded-${index}`}>
                            ✓ Proof uploaded
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updatePartnerCompany(index, "proofUrl", null)}
                            className="text-[#F3F3F3]"
                            data-testid={`button-remove-partner-proof-${index}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handlePartnerProofUpload(index, file);
                          }}
                          disabled={isUploading}
                          className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                          data-testid={`input-partner-proof-${index}`}
                        />
                      )}
                    </div>
                  </div>
                </Card>
              ))}

              {partnerCompanies.length === 0 && (
                <p className="text-[#9ca3af] text-center py-8" data-testid="text-no-partners">
                  No partner companies added yet. Click "Add Partner" to get started.
                </p>
              )}
            </div>
          </Card>

          {/* Section 3: Record Breakers / Hall of Fame */}
          <Card className="bg-[#1a1a1a] border-[#333] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="poster-head text-2xl text-[#F3F3F3] uppercase" data-testid="text-section-records">
                Record Breakers / Hall of Fame
              </h2>
              <Button
                onClick={addOrgRecord}
                className="bg-[#28D1B4] text-[#0B0B0C] hover:bg-[#28D1B4]/90"
                data-testid="button-add-record"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Record
              </Button>
            </div>

            <div className="space-y-6">
              {orgRecords.map((record, index) => (
                <Card key={index} className="bg-[#0B0B0C] border-[#333] p-4" data-testid={`card-record-${index}`}>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-[#F3F3F3] font-semibold">Record #{index + 1}</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeOrgRecord(index)}
                      className="text-red-500 hover:text-red-400"
                      data-testid={`button-remove-record-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Record Type</Label>
                      <Select
                        value={record.recordType}
                        onValueChange={(value) => updateOrgRecord(index, "recordType", value)}
                      >
                        <SelectTrigger 
                          className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                          data-testid={`input-record-type-${index}`}
                        >
                          <SelectValue placeholder="Select record type" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#1a1a1a] border-[#333]">
                          {RECORD_TYPES.map((type) => (
                            <SelectItem 
                              key={type} 
                              value={type}
                              className="text-[#F3F3F3] focus:bg-[#0B0B0C] focus:text-[#F3F3F3]"
                            >
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Record Value</Label>
                      <Input
                        value={record.recordValue}
                        onChange={(e) => updateOrgRecord(index, "recordValue", e.target.value)}
                        placeholder='e.g. "$8,200" or "247 doors"'
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-record-value-${index}`}
                      />
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Holder Name (Optional)</Label>
                      <Input
                        value={record.holderName}
                        onChange={(e) => updateOrgRecord(index, "holderName", e.target.value)}
                        placeholder="Rep name"
                        className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                        data-testid={`input-record-holder-${index}`}
                      />
                    </div>

                    <div>
                      <Label className="text-[#F3F3F3] mb-2 block">Proof Upload</Label>
                      {record.proofUrl ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[#28D1B4] text-sm flex-1" data-testid={`text-record-proof-uploaded-${index}`}>
                            ✓ Proof uploaded
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateOrgRecord(index, "proofUrl", null)}
                            className="text-[#F3F3F3]"
                            data-testid={`button-remove-record-proof-${index}`}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleRecordProofUpload(index, file);
                          }}
                          disabled={isUploading}
                          className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3]"
                          data-testid={`input-record-proof-${index}`}
                        />
                      )}
                    </div>
                  </div>
                </Card>
              ))}

              {orgRecords.length === 0 && (
                <p className="text-[#9ca3af] text-center py-8" data-testid="text-no-records">
                  No records added yet. Click "Add Record" to get started.
                </p>
              )}
            </div>
          </Card>

          {/* Section 4: Team Culture Photos */}
          <Card className="bg-[#1a1a1a] border-[#333] p-6">
            <h2 className="poster-head text-2xl text-[#F3F3F3] mb-6 uppercase" data-testid="text-section-culture">
              Team Culture Photos
            </h2>

            <div className="space-y-4">
              <div>
                <Label className="text-[#F3F3F3] mb-2 block">Upload Photos</Label>
                <Input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleCulturePhotosUpload}
                  disabled={isUploading}
                  className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3]"
                  data-testid="input-culture-photos"
                />
              </div>

              {teamCultureImages.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {teamCultureImages.map((url, index) => (
                    <div key={index} className="relative group" data-testid={`img-culture-photo-${index}`}>
                      <img
                        src={url}
                        alt={`Culture photo ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border border-[#333]"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeCulturePhoto(index)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`button-remove-culture-photo-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {teamCultureImages.length === 0 && (
                <p className="text-[#9ca3af] text-center py-8" data-testid="text-no-culture-photos">
                  No culture photos uploaded yet. Upload photos to showcase your team culture.
                </p>
              )}
            </div>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end gap-4">
            <Button
              variant="outline"
              onClick={() => setLocation(`/org/${user.id}`)}
              disabled={isSaving}
              className="border-[#333] text-[#F3F3F3] hover:bg-[#1a1a1a]"
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving || isUploading}
              className="bg-[#28D1B4] text-[#0B0B0C] hover:bg-[#28D1B4]/90 px-8"
              data-testid="button-save"
            >
              {isSaving ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
