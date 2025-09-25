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
      case "SUNRUN": return "bg-yellow-500";
      case "VIVINT": return "bg-blue-500";
      case "ADT": return "bg-red-600";
      default: return "bg-accent";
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
    <section className="py-20 grain-texture relative" data-testid="opportunities-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-6xl md:text-7xl font-bebas text-center text-foreground mb-16 tracking-wider"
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
              className="poster-card bg-card border-2 border-red-500/30 rounded-2xl overflow-hidden relative group"
              data-testid={`opportunity-card-${opportunity.id}`}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 ${getOrgBgColor(opportunity.orgName)} rounded-lg flex items-center justify-center font-bebas text-xl text-background`}>
                      {opportunity.orgLogo}
                    </div>
                    <div>
                      <h3 className="font-bebas text-xl text-foreground">{opportunity.orgName}</h3>
                      <p className="text-muted-foreground text-sm">Sales Opportunity</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-space font-bold text-red-500" data-testid={`earnings-${opportunity.id}`}>
                      {opportunity.avgEarnings}
                    </div>
                    <p className="text-muted-foreground text-sm">per week</p>
                  </div>
                </div>
                
                <div className="mb-4">
                  <h4 className="font-bebas text-2xl text-foreground mb-2">{opportunity.role}</h4>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                    <span className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {opportunity.location}
                    </span>
                    <span>{opportunity.duration}</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {opportunity.benefits.map((benefit, i) => (
                      <span 
                        key={i}
                        className="px-3 py-1 bg-red-500/20 text-red-500 rounded-full text-xs font-medium"
                        data-testid={`benefit-${opportunity.id}-${i}`}
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                  
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Availability</span>
                      <span className="font-space font-bold text-foreground" data-testid={`availability-${opportunity.id}`}>
                        {opportunity.availableSpots}/{opportunity.totalSpots}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-red-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(opportunity.availableSpots / opportunity.totalSpots) * 100}%` }}
                      />
                    </div>
                  </div>
                  
                  <p className="text-foreground text-sm mb-4" data-testid={`description-${opportunity.id}`}>
                    {opportunity.description}
                  </p>
                </div>
                
                <button 
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-bebas py-3 rounded-lg tracking-wide transition-colors"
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
