import LeaderboardStrip from "@/components/recognition/LeaderboardStrip";
import SpotlightCarousel from "@/components/recognition/SpotlightCarousel";
import RecognitionPosterCard from "@/components/recognition/RecognitionPosterCard";
import { posters } from "@/data/recognition";

export default function Recognition() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] p-6" data-testid="recognition-page">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="text-center space-y-4">
          <h1 className="poster-head-xl text-[#F3F3F3] uppercase" data-testid="recognition-title">
            Community Recognition
          </h1>
          <div className="flex justify-center space-x-8 text-[#28D1B4] poster-head text-lg uppercase tracking-wider">
            <span data-testid="recognition-nav-legends">Legends</span>
            <span data-testid="recognition-nav-rookies">Rookies</span>
            <span data-testid="recognition-nav-records">Record Breakers</span>
          </div>
        </div>

        {/* Leaderboard Strip */}
        <LeaderboardStrip />

        {/* Spotlight Carousel */}
        <SpotlightCarousel />

        {/* Recognition Grid */}
        <div className="space-y-6">
          <h2 className="poster-head text-xl text-[#F3F3F3] uppercase" data-testid="recognition-grid-heading">
            Achievement Gallery
          </h2>
          
          {/* Responsive grid: 1 col mobile, 2 col tablet, 4 col desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {posters.map((poster, index) => (
              <RecognitionPosterCard
                key={index}
                img={poster.img}
                statValue={poster.statValue}
                statLabel={poster.statLabel}
                name={poster.name}
                org={poster.org}
                ctaLabel="View Profile"
              />
            ))}
          </div>
        </div>
        
      </div>
    </div>
  );
}