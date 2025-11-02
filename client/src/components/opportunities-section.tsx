import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { motion } from "framer-motion";
import type { Opportunity } from "@shared/schema";

export default function OpportunitiesSection() {
  const { data: opportunities = [], isLoading } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
  });

  const getOrgBgColor = (orgName: string) => {
    switch (orgName) {
      case "SUNRUN": return "bg-[#FF5F1F]";
      case "VIVINT": return "bg-[#FF5F1F]";
      case "ADT": return "bg-[#FF5F1F]";
      default: return "bg-[#FF5F1F]";
    }
  };

  if (isLoading) {
    return (
      <section className="py-20 grain-texture relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-6xl font-bebas text-foreground">LOADING OPPORTUNITIES...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 grain relative bg-[#0B0B0C]" data-testid="opportunities-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="poster-head text-6xl md:text-7xl text-center text-[#F3F3F3] mb-16 tracking-wider uppercase"
        >
          BEST UPCOMING OPPORTUNITIES
        </motion.h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {opportunities.map((opportunity, index) => (
            <motion.div
              key={opportunity.id}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-[#1a1a1a] border border-[#333] rounded-xl overflow-hidden relative group hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
              data-testid={`opportunity-card-${opportunity.id}`}
            >
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {opportunity.logoUrl ? (
                      <img 
                        src={opportunity.logoUrl} 
                        alt={opportunity.orgName}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className={`w-12 h-12 ${getOrgBgColor(opportunity.orgName)} rounded-lg flex items-center justify-center poster-head text-xl text-black`}>
                        {opportunity.orgLogo}
                      </div>
                    )}
                    <div>
                      <h3 className="poster-head text-xl text-[#F3F3F3] uppercase">{opportunity.orgName}</h3>
                      <p className="text-[#9ca3af] text-sm">{opportunity.role}</p>
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="poster-num text-[clamp(32px,4.5vw,72px)] text-[#FF5F1F] leading-none" data-testid={`earnings-${opportunity.id}`}>
                    {opportunity.avgEarnings}
                  </div>
                  <p className="poster-head text-sm uppercase text-[#9ca3af] tracking-wider mt-1">/WEEK</p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-[#9ca3af]">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{typeof opportunity.location === 'string' ? opportunity.location : `${opportunity.location.city}, ${opportunity.location.state}`}</span>
                    <span className="ml-auto">{opportunity.duration}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {opportunity.benefits.map((benefit, i) => (
                      <span 
                        key={i}
                        className="px-3 py-1 bg-[#FF5F1F]/20 text-[#FF5F1F] rounded-full text-xs font-medium"
                        data-testid={`benefit-${opportunity.id}-${i}`}
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-[#9ca3af]">Availability</span>
                      <span className="poster-num text-[#F3F3F3]" data-testid={`availability-${opportunity.id}`}>
                        {opportunity.availableSpots}/{opportunity.totalSpots}
                      </span>
                    </div>
                    <div className="w-full bg-[#333] rounded-full h-2">
                      <div 
                        className="bg-[#FF5F1F] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(opportunity.availableSpots / opportunity.totalSpots) * 100}%` }}
                      />
                    </div>
                  </div>
                  
                  <p className="text-[#F3F3F3] text-sm leading-relaxed" data-testid={`description-${opportunity.id}`}>
                    {opportunity.description}
                  </p>
                </div>
                
                <button 
                  className="bg-[#F3F3F3] text-black px-4 py-3 rounded-md hover:opacity-90 poster-head tracking-wide transition-opacity uppercase w-full"
                  data-testid={`button-apply-${opportunity.id}`}
                >
                  APPLY NOW
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
