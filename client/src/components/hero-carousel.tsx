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
    <section className="relative h-screen grain-texture overflow-hidden" data-testid="hero-carousel">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="relative h-full flex items-center justify-center"
        >
          <div className="poster-card group cursor-pointer w-full h-full">
            <img
              src={currentSlideData.imageUrl}
              alt={`${currentSlideData.repName} - ${currentSlideData.title}`}
              className="absolute inset-0 w-full h-full object-cover blur-image"
            />
            
            <div className="relative z-10 text-center stat-overlay">
              <div className="inline-block bg-accent/20 backdrop-blur-sm rounded-full p-3 mb-6">
                <div className={getAccentColor(currentSlideData.accentColor)}>
                  {getIconForSlide(currentSlideData)}
                </div>
              </div>
              <motion.h2 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className={`text-6xl md:text-8xl font-bebas mb-2 tracking-wider ${getAccentColor(currentSlideData.accentColor)}`}
              >
                {currentSlideData.title}
              </motion.h2>
              {currentSlideData.subtitle && (
                <motion.h3 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl md:text-6xl font-bebas text-foreground mb-4"
                >
                  {currentSlideData.subtitle}
                </motion.h3>
              )}
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-8xl md:text-9xl font-space font-bold text-foreground count-animation"
              >
                {currentSlideData.stat}
              </motion.div>
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-xl md:text-2xl font-inter text-muted-foreground mt-4"
              >
                {currentSlideData.repName} • {currentSlideData.orgName}
              </motion.p>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background/80 to-transparent p-8 bottom-reveal">
              <div className="flex items-center justify-between max-w-7xl mx-auto">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center font-bebas text-xl text-background">
                    {currentSlideData.orgLogo}
                  </div>
                  <div>
                    <p className="font-bebas text-xl text-foreground">{currentSlideData.orgName}</p>
                    <p className="text-muted-foreground">{currentSlideData.statLabel}</p>
                  </div>
                </div>
                <button 
                  className="bg-accent hover:bg-accent/90 text-background px-8 py-3 font-bebas text-lg tracking-wide rounded-lg transition-colors"
                  data-testid="button-view-profile"
                >
                  VIEW PROFILE
                </button>
              </div>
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
