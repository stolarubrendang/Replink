import { motion } from "framer-motion";
import { posters } from "@/data/recognition";

export default function RecognitionSection() {
  const recognitions = posters;
  const isLoading = false;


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
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {recognitions.slice(0, 8).map((poster, index) => (
            <motion.div
              key={index}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="relative overflow-hidden rounded-xl bg-black group cursor-pointer hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
              data-testid={`recognition-card-${index}`}
            >
              <img
                src={poster.img}
                alt={`${poster.name} - ${poster.statLabel}`}
                className="h-80 w-full object-cover transition-all duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              
              <div className="absolute left-5 bottom-5">
                <div className="poster-num-lg text-[#28D1B4]">{poster.statValue}</div>
                <div className="uppercase text-xs opacity-80">{poster.statLabel}</div>
              </div>
              
              <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-all duration-300 bg-white/10 backdrop-blur px-4 py-3 flex justify-between">
                <span className="text-sm" data-testid={`rep-name-${index}`}>
                  {poster.name} • {poster.org}
                </span>
                <a 
                  className="text-[color:var(--teal)] underline" 
                  href="#"
                  data-testid={`button-view-${index}`}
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
