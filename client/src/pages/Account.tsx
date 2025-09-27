import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStats from "@/components/profile/ProfileStats";
import ProfileAbout from "@/components/profile/ProfileAbout";
import ProfileGallery from "@/components/profile/ProfileGallery";
import ProfileProgress from "@/components/profile/ProfileProgress";
import ProfileMetrics from "@/components/profile/ProfileMetrics";
import { profile } from "@/data/profile";

export default function Account() {
  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="account-page">
      {/* Full-width Header Band */}
      <ProfileHeader />
      
      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Performance Metrics */}
        <div className="mb-8">
          <ProfileMetrics metrics={profile.metrics} />
        </div>
        {/* Two Column Layout on lg+ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Left Column: Stats, About, Progress */}
          <div className="space-y-8" data-testid="account-left-column">
            <ProfileStats />
            <ProfileAbout />
            <ProfileProgress />
          </div>
          
          {/* Right Column: Gallery */}
          <div className="space-y-8" data-testid="account-right-column">
            <ProfileGallery />
          </div>
          
        </div>
      </div>
    </div>
  );
}