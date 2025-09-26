import { profile } from "@/data/profile";

export default function ProfileProgress() {
  return (
    <div className="space-y-6">
      <h2 className="poster-head text-xl text-[#F3F3F3] uppercase" data-testid="progress-heading">
        Profile Progress
      </h2>

      {/* Profile Strength */}
      <div className="bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <span className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider">
            Profile Strength
          </span>
          <span className="poster-num text-[#F3F3F3]" data-testid="strength-percentage">
            {profile.strength}%
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-[#F3F3F3]/20 rounded-full h-3">
          <div 
            className="bg-[#28D1B4] h-3 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${profile.strength}%` }}
            data-testid="strength-bar"
          />
        </div>
      </div>

      {/* Badges */}
      <div className="bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-xl p-6">
        <h3 className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-4">
          Badges
        </h3>
        <div className="flex flex-wrap gap-2">
          {profile.badges.map((badge, index) => (
            <span 
              key={index}
              className="px-3 py-1 bg-[#28D1B4]/20 text-[#28D1B4] rounded-full text-xs poster-head uppercase tracking-wide"
              data-testid={`badge-${index}`}
            >
              {badge}
            </span>
          ))}
        </div>
      </div>

      {/* Recent Milestones */}
      <div className="bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-xl p-6">
        <h3 className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-4">
          Recent Milestones
        </h3>
        <div className="space-y-3">
          {profile.milestones.map((milestone, index) => (
            <div 
              key={index}
              className="flex items-start space-x-3 py-2"
              data-testid={`milestone-${index}`}
            >
              <div className="w-2 h-2 bg-[#28D1B4] rounded-full mt-2 flex-shrink-0"></div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 text-sm text-[#F3F3F3]/70">
                  <span data-testid={`milestone-date-${index}`}>
                    {new Date(milestone.date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                  <span>•</span>
                  <span className="text-[#F3F3F3]" data-testid={`milestone-text-${index}`}>
                    {milestone.text}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}