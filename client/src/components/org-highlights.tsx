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
              <div
                className="relative overflow-hidden rounded-xl bg-black group cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
                data-testid={`org-highlight-card-${highlight.id}`}
              >
              <img
                src={highlight.imageUrl}
                alt={`${highlight.orgName} Team Success`}
                className="w-full h-64 object-cover grayscale blur-sm transition-all duration-300 group-hover:blur-0"
              />
              <div className="absolute inset-0 bg-black/40"></div>
              
              <div className="absolute left-4 bottom-4">
                <div className="poster-head text-4xl md:text-5xl text-[#28D1B4]" data-testid={`stat-${highlight.id}`}>
                  {highlight.stat}
                </div>
                <div className="uppercase tracking-widest text-xs opacity-80 text-[#F3F3F3]">
                  {highlight.statLabel}
                </div>
                <div className="poster-head text-lg text-[#28D1B4] mt-1" data-testid={`org-name-${highlight.id}`}>
                  {highlight.orgName}
                </div>
              </div>
              
              <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-all duration-300 bg-white/10 backdrop-blur px-4 py-3 flex items-center justify-between">
                <span className="text-sm text-[#F3F3F3]" data-testid={`team-type-${highlight.id}`}>
                  {highlight.teamType} • {highlight.orgName}
                </span>
                <a 
                  className="text-[#28D1B4] underline text-sm" 
                  href="#"
                  data-testid={`button-join-${highlight.id}`}
                >
                  Join Team
                </a>
              </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
