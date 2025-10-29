import { useState } from "react";
import { Plus, X, Upload } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

type OpportunityData = {
  title: string;
  role: string;
  startDate: string;
  endDate: string;
  duration: string;
  location: { city: string; state: string };
  avgEarnings: string;
  benefits: string[];
  brandColors: { primary: string; accent: string };
  logo?: string;
  bgImage?: string;
  availableSpots: number;
  totalSpots: number;
  hookText: string;
};

const defaultOpportunity: OpportunityData = {
  title: "SUNRUN",
  role: "PHOENIX BLITZ",
  startDate: "2025-04-01",
  endDate: "2025-04-05",
  duration: "4 days",
  location: { city: "Phoenix", state: "AZ" },
  avgEarnings: "$2,500",
  benefits: ["FLIGHTS", "HOTEL", "Brand-New Leads"],
  brandColors: { primary: "#FF5F1F", accent: "#28D1B4" },
  availableSpots: 12,
  totalSpots: 15,
  hookText: "Join our Phoenix blitz — reps average 5.8k in just 3 days. Flights + hotel covered."
};

export default function OpportunityEditor() {
  const [opportunity, setOpportunity] = useState<OpportunityData>(defaultOpportunity);
  const [newBenefit, setNewBenefit] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { orgProfile } = useAuth();

  const createOpportunityMutation = useMutation({
    mutationFn: async (data: OpportunityData) => {
      const res = await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: data.role,
          location: data.location,
          duration: data.duration,
          avgEarnings: data.avgEarnings,
          benefits: data.benefits,
          compPlan: "Commission Only", // Default for now
          availableSpots: data.availableSpots,
          totalSpots: data.totalSpots,
          description: data.hookText,
        }),
        credentials: "include",
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create opportunity");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/opportunities/mine"] });
      toast({
        title: "Opportunity created!",
        description: "Your opportunity is now live and visible to sales reps.",
      });
      // Reset form
      setOpportunity(defaultOpportunity);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create opportunity",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    createOpportunityMutation.mutate(opportunity);
  };

  const predefinedBenefits = ["FLIGHTS", "HOTEL", "BONUS", "Brand-New Leads", "Top-Notch Training"];

  const handleAddBenefit = () => {
    if (newBenefit.trim() && !opportunity.benefits.includes(newBenefit.trim())) {
      setOpportunity(prev => ({
        ...prev,
        benefits: [...prev.benefits, newBenefit.trim()]
      }));
      setNewBenefit("");
    }
  };

  const handleRemoveBenefit = (benefit: string) => {
    setOpportunity(prev => ({
      ...prev,
      benefits: prev.benefits.filter(b => b !== benefit)
    }));
  };

  const handlePredefinedBenefit = (benefit: string) => {
    if (!opportunity.benefits.includes(benefit)) {
      setOpportunity(prev => ({
        ...prev,
        benefits: [...prev.benefits, benefit]
      }));
    }
  };

  const PreviewCard = () => (
    <div className="bg-[#0B0B0C] rounded-2xl overflow-hidden border-2" style={{ borderColor: opportunity.brandColors.primary }}>
      {/* Header with brand colors */}
      <div className="p-4" style={{ backgroundColor: `${opportunity.brandColors.primary}20` }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div 
              className="w-10 h-10 rounded-lg flex items-center justify-center poster-head text-lg text-[#0B0B0C]"
              style={{ backgroundColor: opportunity.brandColors.primary }}
            >
              {opportunity.logo || opportunity.title[0]}
            </div>
            <div>
              <h3 className="poster-head text-sm text-[#F3F3F3]">{opportunity.title}</h3>
              <p className="text-xs text-[#F3F3F3]/70">{opportunity.location.city}, {opportunity.location.state}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#F3F3F3]/60">{opportunity.availableSpots}/{opportunity.totalSpots} spots</div>
            <div 
              className="text-xs px-2 py-1 rounded"
              style={{ backgroundColor: opportunity.brandColors.accent, color: '#0B0B0C' }}
            >
              {opportunity.duration}
            </div>
          </div>
        </div>
        
        <h2 className="poster-head-xl text-[#F3F3F3] mb-2">{opportunity.role}</h2>
        <p className="text-sm text-[#F3F3F3]/80 mb-4">{opportunity.hookText}</p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {opportunity.benefits.map((benefit) => (
            <span 
              key={benefit}
              className="text-xs px-2 py-1 rounded border"
              style={{ 
                borderColor: opportunity.brandColors.accent,
                color: opportunity.brandColors.accent,
                backgroundColor: `${opportunity.brandColors.accent}10`
              }}
            >
              {benefit}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="poster-num-lg text-[#F3F3F3]">{opportunity.avgEarnings}</div>
          <button 
            className="px-4 py-2 rounded poster-head text-sm uppercase tracking-wide transition-colors"
            style={{ 
              backgroundColor: opportunity.brandColors.accent,
              color: '#0B0B0C'
            }}
          >
            Apply Now
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6" data-testid="opportunity-editor">
      <h1 className="poster-head-xl text-[#F3F3F3] mb-8">Opportunity Editor</h1>
      
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Editor Panel */}
        <div className="card p-6">
          <h2 className="poster-head text-xl mb-6">Edit Opportunity</h2>
          
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm opacity-80 mb-2">Organization Name</label>
                <input 
                  type="text"
                  value={opportunity.title}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-org-name"
                />
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">Role/Position</label>
                <input 
                  type="text"
                  value={opportunity.role}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-role"
                />
              </div>
            </div>

            {/* Location */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm opacity-80 mb-2">City</label>
                <input 
                  type="text"
                  value={opportunity.location.city}
                  onChange={(e) => setOpportunity(prev => ({ 
                    ...prev, 
                    location: { ...prev.location, city: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-city"
                />
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">State</label>
                <input 
                  type="text"
                  value={opportunity.location.state}
                  onChange={(e) => setOpportunity(prev => ({ 
                    ...prev, 
                    location: { ...prev.location, state: e.target.value }
                  }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-state"
                />
              </div>
            </div>

            {/* Dates & Duration */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm opacity-80 mb-2">Start Date</label>
                <input 
                  type="date"
                  value={opportunity.startDate}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-start-date"
                />
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">End Date</label>
                <input 
                  type="date"
                  value={opportunity.endDate}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-end-date"
                />
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">Duration</label>
                <input 
                  type="text"
                  value={opportunity.duration}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, duration: e.target.value }))}
                  placeholder="e.g. 4 days"
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-duration"
                />
              </div>
            </div>

            {/* Earnings & Availability */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm opacity-80 mb-2">Avg Earnings</label>
                <input 
                  type="text"
                  value={opportunity.avgEarnings}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, avgEarnings: e.target.value }))}
                  placeholder="$2,500"
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-earnings"
                />
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">Available Spots</label>
                <input 
                  type="number"
                  value={opportunity.availableSpots}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, availableSpots: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-available-spots"
                />
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">Total Spots</label>
                <input 
                  type="number"
                  value={opportunity.totalSpots}
                  onChange={(e) => setOpportunity(prev => ({ ...prev, totalSpots: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-total-spots"
                />
              </div>
            </div>

            {/* Brand Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm opacity-80 mb-2">Primary Color</label>
                <div className="flex gap-2">
                  <input 
                    type="color"
                    value={opportunity.brandColors.primary}
                    onChange={(e) => setOpportunity(prev => ({ 
                      ...prev, 
                      brandColors: { ...prev.brandColors, primary: e.target.value }
                    }))}
                    className="w-12 h-10 rounded border border-[#28D1B4]/20"
                    data-testid="input-primary-color"
                  />
                  <input 
                    type="text"
                    value={opportunity.brandColors.primary}
                    onChange={(e) => setOpportunity(prev => ({ 
                      ...prev, 
                      brandColors: { ...prev.brandColors, primary: e.target.value }
                    }))}
                    className="flex-1 px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">Accent Color</label>
                <div className="flex gap-2">
                  <input 
                    type="color"
                    value={opportunity.brandColors.accent}
                    onChange={(e) => setOpportunity(prev => ({ 
                      ...prev, 
                      brandColors: { ...prev.brandColors, accent: e.target.value }
                    }))}
                    className="w-12 h-10 rounded border border-[#28D1B4]/20"
                    data-testid="input-accent-color"
                  />
                  <input 
                    type="text"
                    value={opportunity.brandColors.accent}
                    onChange={(e) => setOpportunity(prev => ({ 
                      ...prev, 
                      brandColors: { ...prev.brandColors, accent: e.target.value }
                    }))}
                    className="flex-1 px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  />
                </div>
              </div>
            </div>

            {/* Hook Text */}
            <div>
              <label className="block text-sm opacity-80 mb-2">Hook Text</label>
              <textarea 
                value={opportunity.hookText}
                onChange={(e) => setOpportunity(prev => ({ ...prev, hookText: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3] resize-none"
                data-testid="input-hook-text"
              />
            </div>

            {/* Benefits */}
            <div>
              <label className="block text-sm opacity-80 mb-2">Benefits</label>
              
              {/* Predefined Benefits */}
              <div className="flex flex-wrap gap-2 mb-3">
                {predefinedBenefits.map((benefit) => (
                  <button
                    key={benefit}
                    type="button"
                    onClick={() => handlePredefinedBenefit(benefit)}
                    disabled={opportunity.benefits.includes(benefit)}
                    className={`text-xs px-3 py-1 rounded border transition-colors ${
                      opportunity.benefits.includes(benefit)
                        ? 'border-[#28D1B4] bg-[#28D1B4]/20 text-[#28D1B4] opacity-50 cursor-not-allowed'
                        : 'border-[#F3F3F3]/30 text-[#F3F3F3]/70 hover:border-[#28D1B4] hover:text-[#28D1B4]'
                    }`}
                    data-testid={`button-add-benefit-${benefit.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    + {benefit}
                  </button>
                ))}
              </div>

              {/* Custom Benefit Input */}
              <div className="flex gap-2 mb-3">
                <input 
                  type="text"
                  value={newBenefit}
                  onChange={(e) => setNewBenefit(e.target.value)}
                  placeholder="Add custom benefit..."
                  className="flex-1 px-3 py-2 bg-[#0B0B0C] border border-[#28D1B4]/20 rounded text-[#F3F3F3]"
                  data-testid="input-custom-benefit"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddBenefit()}
                />
                <button 
                  type="button"
                  onClick={handleAddBenefit}
                  className="px-4 py-2 bg-[#28D1B4] text-[#0B0B0C] rounded hover:bg-[#28D1B4]/80 transition-colors"
                  data-testid="button-add-custom-benefit"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Current Benefits */}
              <div className="flex flex-wrap gap-2">
                {opportunity.benefits.map((benefit) => (
                  <span 
                    key={benefit}
                    className="flex items-center gap-2 text-xs px-3 py-1 rounded border border-[#28D1B4] bg-[#28D1B4]/20 text-[#28D1B4]"
                  >
                    {benefit}
                    <button
                      type="button"
                      onClick={() => handleRemoveBenefit(benefit)}
                      className="hover:text-red-400 transition-colors"
                      data-testid={`button-remove-benefit-${benefit.replace(/\s+/g, '-').toLowerCase()}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* File Uploads */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm opacity-80 mb-2">Logo Upload</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="logo-upload"
                    data-testid="input-logo-upload"
                  />
                  <label 
                    htmlFor="logo-upload"
                    className="flex items-center gap-2 px-4 py-2 bg-[#F3F3F3]/10 border border-[#F3F3F3]/20 rounded text-[#F3F3F3] cursor-pointer hover:bg-[#F3F3F3]/20 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Choose Logo
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm opacity-80 mb-2">Background Image</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="bg-upload"
                    data-testid="input-bg-upload"
                  />
                  <label 
                    htmlFor="bg-upload"
                    className="flex items-center gap-2 px-4 py-2 bg-[#F3F3F3]/10 border border-[#F3F3F3]/20 rounded text-[#F3F3F3] cursor-pointer hover:bg-[#F3F3F3]/20 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Choose Background
                  </label>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button 
              onClick={handleSave}
              disabled={createOpportunityMutation.isPending}
              className="w-full px-6 py-3 bg-[#28D1B4] text-[#0B0B0C] rounded poster-head uppercase tracking-wide hover:bg-[#28D1B4]/80 transition-colors disabled:opacity-50"
              data-testid="button-save-opportunity"
            >
              {createOpportunityMutation.isPending ? "CREATING..." : "CREATE OPPORTUNITY"}
            </button>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="space-y-6">
          <h2 className="poster-head text-xl text-[#F3F3F3]">Live Preview</h2>
          <PreviewCard />
          <p className="text-sm text-[#F3F3F3]/60">
            This preview shows how your opportunity card will appear to sales reps. 
            Brand colors are applied to the border, logo background, duration badge, benefit chips, and CTA button.
          </p>
        </div>
      </div>
    </div>
  );
}