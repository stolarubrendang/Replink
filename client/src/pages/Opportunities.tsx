import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import OpportunityFilterBar from "@/components/OpportunityFilterBar";
import OpportunityPosterCard from "@/components/OpportunityPosterCard";
import { opportunitiesData } from "@/data/opportunities";

interface FilterState {
  location: string;
  role: string;
  payRange: string;
  duration: string;
  benefits: string;
}

export default function OpportunitiesPage() {
  const [filters, setFilters] = useState<FilterState>({
    location: "",
    role: "",
    payRange: "",
    duration: "",
    benefits: ""
  });

  const filteredOpportunities = useMemo(() => {
    return opportunitiesData.filter((opportunity) => {
      // Location filter
      if (filters.location && !opportunity.location.includes(filters.location)) {
        return false;
      }

      // Role filter
      if (filters.role && !opportunity.role.toLowerCase().includes(filters.role.toLowerCase())) {
        return false;
      }

      // Pay range filter
      if (filters.payRange) {
        const earnings = parseInt(opportunity.avgEarnings.replace(/[$,]/g, ''));
        switch (filters.payRange) {
          case "$1,500-$2,000":
            if (earnings < 1500 || earnings > 2000) return false;
            break;
          case "$2,000-$2,500":
            if (earnings < 2000 || earnings > 2500) return false;
            break;
          case "$2,500-$3,000":
            if (earnings < 2500 || earnings > 3000) return false;
            break;
          case "$3,000+":
            if (earnings < 3000) return false;
            break;
        }
      }

      // Duration filter
      if (filters.duration && opportunity.duration !== filters.duration) {
        return false;
      }

      // Benefits filter
      if (filters.benefits && !opportunity.benefits.includes(filters.benefits)) {
        return false;
      }

      return true;
    });
  }, [filters]);

  return (
    <div className="min-h-screen bg-[#0B0B0C]" data-testid="opportunities-page">
      {/* Page Header */}
      <section className="py-16 bg-[#0B0B0C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="poster-head text-[clamp(48px,8vw,120px)] leading-[0.9] text-[#F3F3F3] mb-4">
              OPPORTUNITIES
            </h1>
            <p className="poster-head text-xl text-[#9ca3af] uppercase tracking-wider">
              POSTER-STYLE MARKETPLACE OF BLITZ ROLES
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter Bar */}
      <OpportunityFilterBar onFiltersChange={setFilters} />

      {/* Opportunities Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredOpportunities.length === 0 ? (
            <div className="text-center py-16">
              <h3 className="poster-head text-2xl text-[#9ca3af] mb-4">NO OPPORTUNITIES FOUND</h3>
              <p className="text-[#9ca3af]">Try adjusting your filters to see more results.</p>
            </div>
          ) : (
            <>
              {/* Results Count */}
              <div className="mb-8">
                <p className="text-[#9ca3af] text-sm">
                  Showing {filteredOpportunities.length} of {opportunitiesData.length} opportunities
                </p>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredOpportunities.map((opportunity, index) => (
                  <motion.div
                    key={`${opportunity.orgName}-${opportunity.role}`}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                  >
                    <OpportunityPosterCard 
                      opportunity={{
                        ...opportunity,
                        id: `${opportunity.orgName}-${opportunity.role}`
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}