import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { OrgHighlight } from "@shared/schema";

export default function OrgHighlights() {
  const { data: orgHighlights = [], isLoading } = useQuery<OrgHighlight[]>({
    queryKey: ["/api/org-highlights"],
  });

  if (isLoading) {
    return (
      <section className="py-20 bg-[#0B0B0C] flex items-center justify-center">
        <div className="text-center">
          <div className="poster-head text-6xl">LOADING HIGHLIGHTS...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 grain relative bg-[#0B0B0C]" data-testid="org-highlights-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="poster-head text-5xl md:text-6xl text-center text-[#F3F3F3] mb-16 tracking-wider uppercase"
        >
          ORGANIZATION HIGHLIGHTS
        </motion.h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {orgHighlights.map((highlight, index) => (
            <motion.div
              key={highlight.id}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="w-full"
            >
              <div className="relative h-[360px] rounded-2xl overflow-hidden" data-testid={`org-highlight-card-${highlight.id}`}>
                <img 
                  src={highlight.imageUrl} 
                  alt={`${highlight.orgName} Team Success`}
                  className="w-full h-full object-cover grayscale brightness-90" 
                />
                <div className="absolute left-6 bottom-6">
                  <div className="poster-num text-[clamp(44px,5vw,96px)]" data-testid={`stat-${highlight.id}`}>
                    {highlight.stat}
                  </div>
                  <div className="uppercase text-xs opacity-80" data-testid={`stat-label-${highlight.id}`}>
                    {highlight.statLabel} • {highlight.orgName}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}