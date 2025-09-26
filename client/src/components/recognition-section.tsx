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
    <section className="py-20 grain relative bg-[#0B0B0C]" data-testid="recognition-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="poster-head text-6xl md:text-7xl text-center text-[#F3F3F3] mb-4 tracking-wider uppercase"
        >
          COMMUNITY RECOGNITION
        </motion.h2>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center poster-head text-2xl text-[#28D1B4] mb-16 tracking-wider uppercase"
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
              className="relative overflow-hidden rounded-xl bg-black group cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
              data-testid={`recognition-card-${recognition.id}`}
            >
              <img
                src={recognition.imageUrl}
                alt={`${recognition.repName} - ${recognition.statLabel}`}
                className="w-full h-56 object-cover grayscale blur-sm transition-all duration-300 group-hover:blur-0"
              />
              <div className="absolute inset-0 bg-black/40"></div>
              
              <div className="absolute left-4 bottom-4">
                {recognition.type === "rookie" ? (
                  <div>
                    <div className="poster-head text-3xl md:text-5xl text-[#28D1B4]">ROOKIE</div>
                    <div className="uppercase tracking-widest text-xs opacity-80 text-[#F3F3F3]">OF THE MONTH</div>
                  </div>
                ) : (
                  <div>
                    <div className="poster-head text-3xl md:text-5xl text-[#28D1B4]">{recognition.stat}</div>
                    <div className="uppercase tracking-widest text-xs opacity-80 text-[#F3F3F3]">{recognition.statLabel}</div>
                  </div>
                )}
              </div>
              
              <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-all duration-300 bg-white/10 backdrop-blur px-4 py-3 flex items-center justify-between">
                <span className="text-sm text-[#F3F3F3]" data-testid={`rep-name-${recognition.id}`}>
                  {recognition.repName} • {recognition.orgName}
                </span>
                <a 
                  className="text-[#28D1B4] underline text-sm" 
                  href="#"
                  data-testid={`button-view-${recognition.id}`}
                >
                  View Profile
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
