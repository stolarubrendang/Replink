import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Star, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { HeroSlide } from "@shared/schema";

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { data: slides = [], isLoading } = useQuery<HeroSlide[]>({
    queryKey: ["/api/hero-slides"],
  });

  useEffect(() => {
    if (slides.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const getAccentColor = (color: string) => {
    switch (color) {
      case "orange": return "text-[hsl(25,95%,55%)]";
      case "red": return "text-[hsl(0,84%,55%)]";
      case "teal": return "text-[hsl(180,84%,55%)]";
      default: return "text-accent";
    }
  };

  const getIconForSlide = (slide: HeroSlide) => {
    if (slide.title.includes("GOLDEN DOOR")) {
      return <Star className="w-12 h-12" fill="currentColor" />;
    }
    if (slide.title.includes("ROOKIE")) {
      return <Zap className="w-12 h-12" />;
    }
    return null;
  };

  if (isLoading) {
    return (
      <section className="relative h-screen grain-texture overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl font-bebas text-foreground">LOADING...</div>
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="relative h-screen grain-texture overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl font-bebas text-foreground">NO SLIDES AVAILABLE</div>
        </div>
      </section>
    );
  }

  const currentSlideData = slides[currentSlide];

  return (
    <section className="relative h-screen grain overflow-hidden bg-[#0B0B0C]" data-testid="hero-carousel">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="relative h-full"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className="grid md:grid-cols-2 h-full items-center gap-12">
              {/* Left Column - Text Content */}
              <div className="space-y-6">
                <motion.h1 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="poster-head text-[clamp(40px,6vw,96px)] leading-[0.9] uppercase text-[#F3F3F3]"
                >
                  {currentSlideData.title}
                </motion.h1>
                {currentSlideData.subtitle && (
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="poster-head text-xl uppercase opacity-80 text-[#F3F3F3]"
                  >
                    {currentSlideData.subtitle}
                  </motion.div>
                )}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="poster-num text-[clamp(48px,8vw,128px)] leading-[0.85] text-[#F3F3F3] count-animation"
                >
                  {currentSlideData.stat}
                </motion.div>
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="poster-head text-lg uppercase opacity-60 text-[#F3F3F3] tracking-wider"
                >
                  {currentSlideData.statLabel}
                </motion.div>
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="flex items-center space-x-3 text-[#F3F3F3] opacity-80"
                >
                  <span className="text-2xl">{getIconForSlide(currentSlideData) ? "🏆" : "⚡"}</span>
                  <span className="font-inter text-sm">
                    {currentSlideData.repName} • {currentSlideData.orgName}
                  </span>
                </motion.div>
              </div>

              {/* Right Column - Image */}
              <motion.div 
                initial={{ x: 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="relative h-[80vh] md:h-full"
              >
                <img
                  src={currentSlideData.imageUrl}
                  alt={`${currentSlideData.repName} - ${currentSlideData.title}`}
                  className="w-full h-full object-cover rounded-xl grayscale"
                />
                <div className="absolute inset-0 grain rounded-xl"></div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      
      {/* Carousel Controls */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${
              index === currentSlide ? 'bg-accent' : 'bg-muted-foreground/50'
            }`}
            data-testid={`carousel-dot-${index}`}
          />
        ))}
      </div>
      
      {/* Navigation Arrows */}
      <button 
        onClick={handlePrevSlide}
        className="absolute left-8 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center text-foreground hover:bg-background transition-colors z-20"
        data-testid="button-carousel-prev"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button 
        onClick={handleNextSlide}
        className="absolute right-8 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-background/80 backdrop-blur-sm rounded-full flex items-center justify-center text-foreground hover:bg-background transition-colors z-20"
        data-testid="button-carousel-next"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
    </section>
  );
}
