import { leaderboard } from "@/data/recognition";

export default function LeaderboardStrip() {
  const formatRevenue = (revenue: number) => {
    if (revenue >= 1000000) {
      return `$${(revenue / 1000000).toFixed(1)}M`;
    } else if (revenue >= 1000) {
      return `$${Math.floor(revenue / 1000)}K`;
    }
    return `$${revenue}`;
  };

  return (
    <div className="bg-[#0B0B0C] border border-[#28D1B4]/20 rounded-xl p-6">
      <h2 className="poster-head text-xl text-[#F3F3F3] uppercase mb-6" data-testid="leaderboard-heading">
        Top Performers
      </h2>
      
      {/* Desktop: 4-column grid */}
      <div className="hidden md:block">
        <div className="grid grid-cols-4 gap-6 text-sm">
          {/* Header */}
          <div className="poster-head uppercase text-[#F3F3F3]/70 tracking-wider">Rank</div>
          <div className="poster-head uppercase text-[#F3F3F3]/70 tracking-wider">Name</div>
          <div className="poster-head uppercase text-[#F3F3F3]/70 tracking-wider">Organization</div>
          <div className="poster-head uppercase text-[#F3F3F3]/70 tracking-wider">Revenue</div>
          
          {/* Data rows */}
          {leaderboard.map((entry) => (
            <div key={entry.rank} className="contents" data-testid={`leaderboard-entry-${entry.rank}`}>
              <div className="py-3 poster-num text-[#F3F3F3] font-feature-settings-tnum" data-testid={`rank-${entry.rank}`}>
                #{entry.rank}
              </div>
              <div className="py-3 text-[#F3F3F3]" data-testid={`name-${entry.rank}`}>
                {entry.name}
              </div>
              <div className="py-3 text-[#F3F3F3]/70" data-testid={`org-${entry.rank}`}>
                {entry.org}
              </div>
              <div className="py-3 poster-num text-[#28D1B4] font-feature-settings-tnum" data-testid={`revenue-${entry.rank}`}>
                {formatRevenue(entry.revenue)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: Horizontal scroll strip */}
      <div className="md:hidden overflow-x-auto">
        <div className="flex space-x-4 pb-2">
          {leaderboard.map((entry) => (
            <div 
              key={entry.rank}
              className="flex-shrink-0 bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-lg p-4 min-w-[200px]"
              data-testid={`leaderboard-card-${entry.rank}`}
            >
              <div className="text-center space-y-2">
                <div className="poster-num text-[#28D1B4] font-feature-settings-tnum" data-testid={`mobile-rank-${entry.rank}`}>
                  #{entry.rank}
                </div>
                <div className="text-[#F3F3F3] font-medium" data-testid={`mobile-name-${entry.rank}`}>
                  {entry.name}
                </div>
                <div className="text-[#F3F3F3]/70 text-sm" data-testid={`mobile-org-${entry.rank}`}>
                  {entry.org}
                </div>
                <div className="poster-num text-[#28D1B4] font-feature-settings-tnum" data-testid={`mobile-revenue-${entry.rank}`}>
                  {formatRevenue(entry.revenue)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}