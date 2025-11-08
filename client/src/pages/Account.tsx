import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Edit, Eye, MessageSquare, Calendar, ExternalLink, Trophy, Award, Users, TrendingUp, DollarSign, Target, Video, Clock, CheckCircle, XCircle, Check, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { RepProfile, OrgProfile, IndustryAchievement, RepAward, FieldGallery, PartnerCompany, OrgRecord, Opportunity, Application } from "@shared/schema";

export default function Account() {
  const { user, repProfile: oldRepProfile, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<{id: string; action: 'accept' | 'decline'} | null>(null);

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

  // Fetch opportunities for preview (org users)
  const { data: opportunities = [] } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
    queryFn: async () => {
      const res = await fetch("/api/opportunities", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "org",
  });
  
  // Fetch matched opportunities for rep users
  type OpportunityWithScore = Opportunity & { matchScore?: number };
  const { data: matchedOpportunities = [] } = useQuery<OpportunityWithScore[]>({
    queryKey: ["/api/opportunities/matches"],
    queryFn: async () => {
      const res = await fetch("/api/opportunities/matches", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user && user.role === "rep",
  });

  // Fetch applications for both rep and org views
  type ApplicationWithDetails = Application & { 
    opportunity?: Opportunity;
    repProfile?: RepProfile;
  };
  
  const { data: applications = [] } = useQuery<ApplicationWithDetails[]>({
    queryKey: ["/api/applications"],
    queryFn: async () => {
      const res = await fetch("/api/applications", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user,
  });

  // Mutation to update application status
  const updateApplicationStatus = useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: string; status: 'accepted' | 'declined' }) => {
      const response = await fetch(`/api/applications/${applicationId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to update application status');
      }
      return response.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({
        title: variables.status === 'accepted' ? "Application Accepted" : "Application Declined",
        description: variables.status === 'accepted' 
          ? "The representative will be notified of your decision." 
          : "The representative has been notified.",
      });
      setActionDialogOpen(false);
      setSelectedApplication(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update application status. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApplicationAction = (applicationId: string, action: 'accept' | 'decline') => {
    setSelectedApplication({ id: applicationId, action });
    setActionDialogOpen(true);
  };

  const confirmApplicationAction = () => {
    if (selectedApplication) {
      updateApplicationStatus.mutate({
        applicationId: selectedApplication.id,
        status: selectedApplication.action === 'accept' ? 'accepted' : 'declined',
      });
    }
  };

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
    const activeOpportunities = opportunities.filter(opp => opp.orgUserId === user.id).slice(0, 3);
    const teamPhotos = orgProfile?.teamCultureImages || [];
    const goldenDoorCount = orgRecords.filter(r => r.recordType === "Golden Door").length;
    const avgWeeklyPayout = (orgProfile?.totalCommissionsPaid || 0) > 0 ? Math.round((orgProfile?.totalCommissionsPaid || 0) / 52) : 0;

    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="max-w-7xl mx-auto p-6 md:p-8">
          {/* Hero Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#28D1B4] to-[#FF5F1F] rounded-2xl flex items-center justify-center">
                <span className="text-2xl md:text-3xl font-bold text-white poster-head">
                  {orgProfile?.logo || user.displayName.substring(0, 2).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-2xl md:text-4xl font-bold text-[#F3F3F3] poster-head">{user.displayName}</h1>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[#28D1B4] text-sm flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    Direct Sales
                  </span>
                  {orgProfile?.companyName && (
                    <span className="text-[#9ca3af] text-sm flex items-center gap-1">
                      <ExternalLink className="w-4 h-4" />
                      {orgProfile.companyName}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2 md:gap-3">
              <Button
                onClick={() => setLocation(`/org/${user.id}`)}
                variant="outline"
                className="border-[#333] text-[#F3F3F3] hover:bg-[#1a1a1a] text-xs md:text-sm px-2 md:px-4"
                size="sm"
                data-testid="button-view-public-profile"
              >
                <Eye className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
                <span className="hidden sm:inline">View Public</span>
              </Button>
              <Button
                onClick={() => setLocation("/org/edit")}
                className="bg-[#FF5F1F] hover:bg-[#FF5F1F]/80 text-white text-xs md:text-sm px-2 md:px-4"
                size="sm"
                data-testid="button-edit-profile"
              >
                <Edit className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
                <span className="hidden sm:inline">Edit Profile</span>
              </Button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
              <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                Commissions
              </div>
              <div className="text-[#F3F3F3] text-xl md:text-2xl font-bold poster-num">
                ${((orgProfile?.totalCommissionsPaid || 0) / 1000000).toFixed(1)}M
              </div>
            </div>
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
              <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                Golden Door
              </div>
              <div className="text-[#FFD700] text-xl md:text-2xl font-bold poster-num">{goldenDoorCount}</div>
            </div>
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
              <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
                <Users className="w-3 h-3" />
                Six Figure
              </div>
              <div className="text-[#28D1B4] text-xl md:text-2xl font-bold poster-num">
                {orgProfile?.sixFigureEarnersCount || 0}
              </div>
            </div>
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
              <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Fastest 100K
              </div>
              <div className="text-[#FF5F1F] text-xl md:text-2xl font-bold poster-num">
                {orgProfile?.fastestTo100KDays || 0} days
              </div>
            </div>
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
              <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                Avg Weekly
              </div>
              <div className="text-[#28D1B4] text-xl md:text-2xl font-bold poster-num">
                ${avgWeeklyPayout.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Team Gallery */}
              <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#F3F3F3] poster-head">Team Gallery</h2>
                  <button 
                    onClick={() => setLocation("/org/edit")}
                    className="text-[#28D1B4] text-sm hover:underline flex items-center gap-1"
                    data-testid="link-view-all-gallery"
                  >
                    View all
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
                {teamPhotos.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {teamPhotos.slice(0, 8).map((photo, idx) => (
                      <div key={idx} className="relative aspect-square rounded-lg overflow-hidden bg-[#0B0B0C] border border-[#333]">
                        <img 
                          src={photo} 
                          alt={`Team photo ${idx + 1}`} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-[#9ca3af]">
                    <p>No team photos yet</p>
                    <Button 
                      onClick={() => setLocation("/org/edit")}
                      className="mt-3 bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                      data-testid="button-add-gallery-photos"
                    >
                      Add Photos
                    </Button>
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
                  {/* Golden Door Badge */}
                  {goldenDoorCount > 0 && (
                    <div className="bg-[#0B0B0C] border border-[#FFD700]/30 rounded-lg p-4 flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#FFD700]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <Trophy className="w-6 h-6 text-[#FFD700]" />
                      </div>
                      <div>
                        <div className="text-[#F3F3F3] font-bold poster-head">Golden Door</div>
                        <div className="text-[#FFD700] text-sm">x {goldenDoorCount}</div>
                      </div>
                    </div>
                  )}
                  {/* Partner Companies */}
                  {partnerCompanies.length > 0 && (
                    <div className="bg-[#0B0B0C] border border-[#28D1B4]/30 rounded-lg p-4 flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#28D1B4]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <Users className="w-6 h-6 text-[#28D1B4]" />
                      </div>
                      <div>
                        <div className="text-[#F3F3F3] font-bold poster-head">Partners</div>
                        <div className="text-[#28D1B4] text-sm">{partnerCompanies.length} companies</div>
                      </div>
                    </div>
                  )}
                  {/* Six Figure Earners */}
                  {(orgProfile?.sixFigureEarnersCount || 0) > 0 && (
                    <div className="bg-[#0B0B0C] border border-[#FF5F1F]/30 rounded-lg p-4 flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#FF5F1F]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <Award className="w-6 h-6 text-[#FF5F1F]" />
                      </div>
                      <div>
                        <div className="text-[#F3F3F3] font-bold poster-head">Six Figure Club</div>
                        <div className="text-[#FF5F1F] text-sm">{orgProfile?.sixFigureEarnersCount || 0} members</div>
                      </div>
                    </div>
                  )}
                  {/* Records */}
                  {orgRecords.length > 0 && (
                    <div className="bg-[#0B0B0C] border border-[#9ca3af]/30 rounded-lg p-4 flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#9ca3af]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <Target className="w-6 h-6 text-[#9ca3af]" />
                      </div>
                      <div>
                        <div className="text-[#F3F3F3] font-bold poster-head">Records</div>
                        <div className="text-[#9ca3af] text-sm">{orgRecords.length} achievements</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Opportunities & Applications */}
            <div className="space-y-6">
              <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
                <Tabs defaultValue="postings" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-[#0B0B0C] mb-4">
                    <TabsTrigger value="postings" data-testid="tab-my-postings">
                      My Postings
                    </TabsTrigger>
                    <TabsTrigger value="applications" data-testid="tab-applications-received">
                      Applications ({applications.length})
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="postings" className="mt-0">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[#9ca3af] text-xs">{activeOpportunities.length} Active</span>
                    </div>
                    {activeOpportunities.length > 0 ? (
                      <div className="space-y-3">
                        {activeOpportunities.map((opp) => (
                          <div key={opp.id} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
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
                            <div className="flex items-center gap-2 text-[#9ca3af] text-xs">
                              <span>{opp.duration}</span>
                              <span>•</span>
                              <span>{opp.availableSpots} seats left</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-[#9ca3af]">
                        <p className="mb-3">No active opportunities</p>
                        <Button 
                          onClick={() => setLocation("/create-opportunity")}
                          className="bg-[#FF5F1F] hover:bg-[#FF5F1F]/80"
                          size="sm"
                          data-testid="button-create-opportunity"
                        >
                          Create One
                        </Button>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="applications" className="mt-0">
                    {applications.length > 0 ? (
                      <div className="space-y-3">
                        {applications.map((app) => (
                          <div key={app.id} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="text-[#F3F3F3] font-bold text-sm poster-head mb-1">
                                  {app.repProfile?.userId ? user?.displayName : "Representative"}
                                </div>
                                <div className="text-[#9ca3af] text-xs">
                                  {app.opportunity?.role}
                                </div>
                              </div>
                              <span className={`text-xs px-2 py-1 rounded ${
                                app.status === "pending" ? "bg-yellow-500/20 text-yellow-500" :
                                app.status === "accepted" ? "bg-[#28D1B4]/20 text-[#28D1B4]" :
                                "bg-red-500/20 text-red-500"
                              }`} data-testid={`status-${app.id}`}>
                                {app.status}
                              </span>
                            </div>
                            {app.coverMessage && (
                              <p className="text-[#9ca3af] text-xs mb-3 line-clamp-2">
                                "{app.coverMessage}"
                              </p>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-[#9ca3af] text-xs">
                                <Clock className="w-3 h-3" />
                                <span>{formatDistanceToNow(new Date(app.appliedAt), { addSuffix: true })}</span>
                              </div>
                              {app.status === "pending" && (
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleApplicationAction(app.id, 'accept')}
                                    className="h-8 px-3 bg-[#28D1B4]/10 hover:bg-[#28D1B4]/20 text-[#28D1B4] border border-[#28D1B4]/30"
                                    data-testid={`button-accept-${app.id}`}
                                  >
                                    <Check className="w-4 h-4 mr-1" />
                                    Accept
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleApplicationAction(app.id, 'decline')}
                                    className="h-8 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30"
                                    data-testid={`button-decline-${app.id}`}
                                  >
                                    <X className="w-4 h-4 mr-1" />
                                    Decline
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-[#9ca3af]">
                        <p>No applications yet</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>

        <AlertDialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
          <AlertDialogContent className="bg-[#0B0B0C] border-[#333]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[#F3F3F3] poster-head">
                {selectedApplication?.action === 'accept' ? 'Accept Application' : 'Decline Application'}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[#9ca3af]">
                {selectedApplication?.action === 'accept' 
                  ? 'Are you sure you want to accept this application? The representative will be notified and can proceed with onboarding.'
                  : 'Are you sure you want to decline this application? The representative will be notified of your decision.'}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel 
                className="bg-transparent border-[#333] text-[#F3F3F3] hover:bg-[#1a1a1a]"
                data-testid="button-cancel-action"
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmApplicationAction}
                className={selectedApplication?.action === 'accept' 
                  ? "bg-[#28D1B4] hover:bg-[#28D1B4]/80 text-white"
                  : "bg-red-500 hover:bg-red-500/80 text-white"}
                disabled={updateApplicationStatus.isPending}
                data-testid="button-confirm-action"
              >
                {updateApplicationStatus.isPending ? 'Processing...' : selectedApplication?.action === 'accept' ? 'Accept' : 'Decline'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    );
  }

  // For rep users
  const topAchievements = achievements.slice(0, 4);
  const topAwards = awards.slice(0, 4);
  const galleryPhotos = gallery.slice(0, 8);
  // matchedOpportunities is now fetched directly from /api/opportunities/matches (see line 108)

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="account-page">
      <Navigation />
      
      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {/* Hero Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#28D1B4] to-[#FF5F1F] rounded-2xl flex items-center justify-center">
              <span className="text-2xl md:text-3xl font-bold text-white poster-head">
                {user.displayName.substring(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-[#F3F3F3] poster-head">{user.displayName}</h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[#28D1B4] text-sm flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  Sales Representative
                </span>
                <span className="text-[#9ca3af] text-sm">@{user.username}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 md:gap-3">
            <Button
              onClick={() => setLocation(`/profile/${user.id}`)}
              variant="outline"
              className="border-[#333] text-[#F3F3F3] hover:bg-[#1a1a1a] text-xs md:text-sm px-2 md:px-4"
              size="sm"
              data-testid="button-view-public-profile"
            >
              <Eye className="w-3 h-3 md:w-4 md:h-4 md:mr-2" />
              <span className="hidden sm:inline">View Public</span>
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
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              Total Earnings
            </div>
            <div className="text-[#28D1B4] text-xl md:text-2xl font-bold poster-num">
              ${((repProfile?.totalEarnings || 0) / 1000).toFixed(0)}K
            </div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              Achievements
            </div>
            <div className="text-[#FFD700] text-xl md:text-2xl font-bold poster-num">{achievements.length}</div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <Award className="w-3 h-3" />
              Awards
            </div>
            <div className="text-[#FF5F1F] text-xl md:text-2xl font-bold poster-num">{awards.length}</div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
            <div className="text-[#9ca3af] text-xs mb-1 flex items-center gap-1">
              <Target className="w-3 h-3" />
              Doors Knocked
            </div>
            <div className="text-[#F3F3F3] text-xl md:text-2xl font-bold poster-num">
              {((repProfile?.doorsKnocked || 0) / 1000).toFixed(1)}K
            </div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-4">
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
                  <Button 
                    onClick={() => setLocation("/profile/edit")}
                    className="bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                    data-testid="button-add-video"
                  >
                    Record Intro Video
                  </Button>
                </div>
              )}
            </div>

            {/* Field Gallery */}
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[#F3F3F3] poster-head">Field Gallery</h2>
                <button 
                  onClick={() => setLocation("/profile/edit")}
                  className="text-[#28D1B4] text-sm hover:underline flex items-center gap-1"
                  data-testid="link-view-all-gallery"
                >
                  View all
                  <ExternalLink className="w-3 h-3" />
                </button>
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
                  <Button 
                    onClick={() => setLocation("/profile/edit")}
                    className="mt-3 bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                    data-testid="button-add-photos"
                  >
                    Add Photos
                  </Button>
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
                  <div key={achievement.id} className="bg-[#0B0B0C] border border-[#FFD700]/30 rounded-lg p-4 flex items-center gap-3">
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
                  <div key={award.id} className="bg-[#0B0B0C] border border-[#28D1B4]/30 rounded-lg p-4 flex items-center gap-3">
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
                    <Button 
                      onClick={() => setLocation("/profile/edit")}
                      className="mt-3 bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                      data-testid="button-add-achievements"
                    >
                      Add Achievements
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Opportunities & Applications */}
          <div className="space-y-6">
            <div className="bg-[#1a1a1a] border border-[#333] rounded-xl p-6">
              <Tabs defaultValue="matches" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-[#0B0B0C] mb-4">
                  <TabsTrigger value="matches" data-testid="tab-available-opportunities">
                    Available
                  </TabsTrigger>
                  <TabsTrigger value="applications" data-testid="tab-my-applications">
                    My Applications ({applications.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="matches" className="mt-0">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[#9ca3af] text-xs">Top Matches</span>
                  </div>
                  {matchedOpportunities.length > 0 ? (
                    <div className="space-y-3">
                      {matchedOpportunities.slice(0, 5).map((opp) => (
                        <div key={opp.id} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-[#28D1B4] rounded-full"></div>
                              <span className="text-[#F3F3F3] font-bold text-sm poster-head">
                                {opp.location.city}, {opp.location.state}
                              </span>
                            </div>
                            {opp.matchScore !== undefined && (
                              <span className={`text-xs font-bold px-2 py-1 rounded ${
                                opp.matchScore >= 80 ? "bg-[#28D1B4]/20 text-[#28D1B4]" :
                                opp.matchScore >= 60 ? "bg-yellow-500/20 text-yellow-500" :
                                "bg-[#9ca3af]/20 text-[#9ca3af]"
                              }`} data-testid="badge-match-score">
                                {opp.matchScore}% match
                              </span>
                            )}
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
                </TabsContent>

                <TabsContent value="applications" className="mt-0">
                  {applications.length > 0 ? (
                    <div className="space-y-3">
                      {applications.map((app) => (
                        <div key={app.id} className="bg-[#0B0B0C] border border-[#333] rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="text-[#F3F3F3] font-bold text-sm poster-head mb-1">
                                {app.opportunity?.orgName || "Organization"}
                              </div>
                              <div className="text-[#9ca3af] text-xs">
                                {app.opportunity?.role}
                              </div>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded ${
                              app.status === "pending" ? "bg-yellow-500/20 text-yellow-500" :
                              app.status === "accepted" ? "bg-[#28D1B4]/20 text-[#28D1B4]" :
                              "bg-red-500/20 text-red-500"
                            }`}>
                              {app.status}
                            </span>
                          </div>
                          {app.opportunity && (
                            <div className="text-[#28D1B4] text-lg font-bold poster-num mb-2">
                              {app.opportunity.avgEarnings}/week
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-[#9ca3af] text-xs">
                            <Clock className="w-3 h-3" />
                            <span>{formatDistanceToNow(new Date(app.appliedAt), { addSuffix: true })}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-[#9ca3af]">
                      <p className="mb-3">No applications yet</p>
                      <Button 
                        onClick={() => setLocation("/opportunities")}
                        className="bg-[#28D1B4] hover:bg-[#28D1B4]/80"
                        size="sm"
                        data-testid="button-browse-opportunities"
                      >
                        Browse Opportunities
                      </Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
