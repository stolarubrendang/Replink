import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { Recognition } from "@shared/schema";

export default function RecognitionSection() {
  const { data: recognitions = [], isLoading } = useQuery<Recognition[]>({
    queryKey: ["/api/recognitions"],
  });

  const getOrgBgColor = (orgName: string) => {
    if (orgName.includes("Ripple")) return "bg-teal-500";
    if (orgName.includes("Sunrun")) return "bg-yellow-500";
    if (orgName.includes("Tesla")) return "bg-green-500";
    return "bg-teal-500";
  };

  const formatStat = (recognition: Recognition) => {
    if (recognition.type === "rookie") {
      return (
        <div className="text-center">
          <div className="text-4xl md:text-5xl font-bebas text-teal-500 mb-2 tracking-wider">ROOKIE</div>
          <div className="text-4xl md:text-5xl font-bebas text-foreground tracking-wider">OF THE</div>
          <div className="text-4xl md:text-5xl font-bebas text-foreground tracking-wider">MONTH</div>
        </div>
      );
    }

    return (
      <div className="text-center">
        <div className="text-6xl md:text-7xl font-space font-bold text-teal-500 count-animation">
          {recognition.stat}
        </div>
        <p className="text-2xl font-bebas text-foreground mt-2 tracking-wider">{recognition.statLabel}</p>
      </div>
    );
  };

  if (isLoading) {
    return (
      <section className="py-20 grain-texture relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-6xl font-bebas text-foreground">LOADING RECOGNITION...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 grain-texture relative" data-testid="recognition-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-6xl md:text-7xl font-bebas text-center text-foreground mb-4 tracking-wider"
        >
          COMMUNITY RECOGNITION
        </motion.h2>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center text-2xl font-bebas text-teal-500 mb-16 tracking-wider"
        >
          LEGENDS · ROOKIES · RECORD BREAKERS
        </motion.p>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recognitions.map((recognition, index) => (
            <motion.div
              key={recognition.id}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="poster-card relative overflow-hidden rounded-2xl border-2 border-teal-500/30 h-80 group cursor-pointer"
              data-testid={`recognition-card-${recognition.id}`}
            >
              <img
                src={recognition.imageUrl}
                alt={`${recognition.repName} - ${recognition.statLabel}`}
                className="absolute inset-0 w-full h-full object-cover blur-image"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-background/20"></div>
              
              <div className="absolute inset-0 flex items-center justify-center stat-overlay">
                {formatStat(recognition)}
                <div className="w-12 h-1 bg-teal-500 mx-auto mt-4"></div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background to-transparent p-6 bottom-reveal">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${getOrgBgColor(recognition.orgName)} rounded-full flex items-center justify-center font-bebas text-sm text-background`}>
                      {recognition.orgLogo}
                    </div>
                    <div>
                      <h4 className="font-bebas text-lg text-foreground" data-testid={`rep-name-${recognition.id}`}>
                        {recognition.repName}
                      </h4>
                      <p className="text-muted-foreground text-sm" data-testid={`org-name-${recognition.id}`}>
                        {recognition.orgName}
                      </p>
                    </div>
                  </div>
                  <button 
                    className="bg-teal-500 hover:bg-teal-600 text-background px-4 py-2 font-bebas text-sm rounded-lg transition-colors"
                    data-testid={`button-view-${recognition.id}`}
                  >
                    VIEW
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
