import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { Opportunity } from "@shared/schema";
import OpportunityPosterCard from "./OpportunityPosterCard";

export default function OpportunitiesSection() {
  const { data: opportunities = [], isLoading } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
  });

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
            >
              <OpportunityPosterCard opportunity={opportunity} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
