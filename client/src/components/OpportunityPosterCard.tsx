import { MapPin, Calendar, Clock } from "lucide-react";
import type { Opportunity } from "@shared/schema";

interface OpportunityPosterCardProps {
  opportunity: Opportunity;
  brand?: { primary: string; accent: string; logo?: string; bgImage?: string };
}

export default function OpportunityPosterCard({ opportunity, brand }: OpportunityPosterCardProps) {
  const availabilityPercentage = (opportunity.availableSpots / opportunity.totalSpots) * 100;
  const isFillingFast = availabilityPercentage < 25;

  // Brand colors with fallbacks to site defaults
  const primaryColor = brand?.primary || "#FF5F1F";
  const accentColor = brand?.accent || "#28D1B4";
  
  // Format location object to string
  const locationString = typeof opportunity.location === 'string' 
    ? opportunity.location 
    : `${opportunity.location.city}, ${opportunity.location.state}`;

  return (
    <div 
      className="relative bg-[#1a1a1a] border border-[#333] rounded-xl overflow-hidden group cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
      data-testid={`opportunity-poster-card-${opportunity.id}`}
    >
      {/* Background overlay for hover effect - no gradients */}
      <div className="absolute inset-0 bg-[#FF5F1F]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative p-6 space-y-4">
        {/* Org Logo + Name */}
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-lg flex items-center justify-center poster-head text-lg text-[#0B0B0C]"
            style={{ backgroundColor: primaryColor }}
          >
            {brand?.logo || opportunity.orgLogo}
          </div>
          <h3 className="poster-head text-lg text-[#F3F3F3] uppercase">{opportunity.orgName}</h3>
        </div>

        {/* Role Title */}
        <h2 className="poster-head text-2xl text-[#F3F3F3] uppercase leading-tight" data-testid={`role-${opportunity.id}`}>
          {opportunity.role}
        </h2>

        {/* Avg Earnings - Big */}
        <div className="text-center py-2">
          <div className="poster-num-lg" style={{ color: primaryColor }} data-testid={`earnings-${opportunity.id}`}>
            {opportunity.avgEarnings}
          </div>
          <p className="poster-head text-sm uppercase text-[#9ca3af] tracking-wider">/WEEK</p>
        </div>

        {/* Location, Duration */}
        <div className="space-y-2">
          <div className="flex items-center text-sm text-[#9ca3af]">
            <MapPin className="w-4 h-4 mr-2" />
            <span data-testid={`location-${opportunity.id}`}>{locationString}</span>
            <span className="ml-auto" data-testid={`duration-${opportunity.id}`}>{opportunity.duration}</span>
          </div>
        </div>

        {/* Benefits Pills */}
        <div className="flex flex-wrap gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
          {opportunity.benefits.map((benefit, i) => (
            <span 
              key={i}
              className="px-3 py-1 rounded-full text-xs font-medium poster-head uppercase tracking-wide border"
              style={{ 
                backgroundColor: `${accentColor}20`, 
                color: accentColor,
                borderColor: `${accentColor}40`
              }}
              data-testid={`benefit-${opportunity.id}-${i}`}
            >
              {benefit}
            </span>
          ))}
        </div>

        {/* Availability Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-[#9ca3af]">Availability</span>
            <div className="flex items-center space-x-2">
              <span className="poster-num text-[#F3F3F3]" data-testid={`availability-${opportunity.id}`}>
                {opportunity.availableSpots}/{opportunity.totalSpots}
              </span>
              {isFillingFast && (
                <span className="text-[#FF5F1F] text-xs poster-head uppercase tracking-wide" data-testid={`filling-fast-${opportunity.id}`}>
                  Filling Fast
                </span>
              )}
            </div>
          </div>
          <div className="w-full bg-[#333] rounded-full h-2">
            <div 
              className="bg-[#FF5F1F] h-2 rounded-full transition-all duration-300"
              style={{ width: `${availabilityPercentage}%` }}
            />
          </div>
        </div>

        {/* Hook/Description */}
        <p className="text-[#F3F3F3] text-sm leading-relaxed" data-testid={`description-${opportunity.id}`}>
          {opportunity.description}
        </p>

        {/* Apply Now CTA */}
        <button 
          className="w-full px-4 py-3 rounded-md hover:opacity-90 poster-head tracking-wide transition-opacity uppercase text-[#0B0B0C]"
          style={{ backgroundColor: accentColor }}
          data-testid={`button-apply-${opportunity.id}`}
        >
          APPLY NOW
        </button>
      </div>
    </div>
  );
}