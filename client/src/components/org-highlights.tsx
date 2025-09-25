import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { OrgHighlight } from "@shared/schema";

export default function OrgHighlights() {
  const { data: orgHighlights = [], isLoading } = useQuery<OrgHighlight[]>({
    queryKey: ["/api/org-highlights"],
  });

  const getOrgBgColor = (orgName: string) => {
    if (orgName.includes("VIVINT")) return "bg-blue-500";
    if (orgName.includes("TESLA")) return "bg-red-500";
    if (orgName.includes("SUNRUN")) return "bg-yellow-500";
    return "bg-green-500";
  };

  if (isLoading) {
    return (
      <section className="py-20 grain-texture relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-6xl font-bebas text-foreground">LOADING HIGHLIGHTS...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 grain-texture relative overflow-hidden" data-testid="org-highlights-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-6xl font-bebas text-center text-foreground mb-16 tracking-wider"
        >
          ORGANIZATION HIGHLIGHTS
        </motion.h2>
        
        <div className="flex space-x-6 overflow-x-auto pb-6 scrollbar-hide" style={{ scrollBehavior: 'smooth' }}>
          {orgHighlights.map((highlight, index) => (
            <motion.div
              key={highlight.id}
              initial={{ x: 40, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="poster-card relative overflow-hidden rounded-2xl border-2 border-green-500/30 min-w-80 h-64 group cursor-pointer flex-shrink-0"
              data-testid={`org-highlight-card-${highlight.id}`}
            >
              <img
                src={highlight.imageUrl}
                alt={`${highlight.orgName} Team Success`}
                className="absolute inset-0 w-full h-full object-cover blur-image"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-background/20"></div>
              
              <div className="absolute inset-0 flex items-center justify-center stat-overlay">
                <div className="text-center">
                  <div className="text-5xl font-space font-bold text-green-500 count-animation" data-testid={`stat-${highlight.id}`}>
                    {highlight.stat}
                  </div>
                  <p className="text-xl font-bebas text-foreground mt-2 tracking-wider">
                    {highlight.statLabel}
                  </p>
                  <p className="text-lg font-bebas text-green-500 mt-1" data-testid={`org-name-${highlight.id}`}>
                    {highlight.orgName}
                  </p>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background to-transparent p-4 bottom-reveal">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 ${getOrgBgColor(highlight.orgName)} rounded-full flex items-center justify-center font-bebas text-sm text-background`}>
                      {highlight.orgLogo}
                    </div>
                    <div>
                      <h4 className="font-bebas text-sm text-foreground">
                        {highlight.orgName}
                      </h4>
                      <p className="text-muted-foreground text-xs" data-testid={`team-type-${highlight.id}`}>
                        {highlight.teamType}
                      </p>
                    </div>
                  </div>
                  <button 
                    className="bg-green-500 hover:bg-green-600 text-background px-3 py-1 font-bebas text-xs rounded transition-colors"
                    data-testid={`button-join-${highlight.id}`}
                  >
                    JOIN
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
