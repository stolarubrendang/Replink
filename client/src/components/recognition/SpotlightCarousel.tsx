import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { spotlights } from "@/data/recognition";

export default function SpotlightCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % spotlights.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % spotlights.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + spotlights.length) % spotlights.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const currentSpotlight = spotlights[currentSlide];

  return (
    <div className="relative bg-[#1a1a1a] border border-[#333] rounded-xl overflow-hidden" data-testid="spotlight-carousel">
      {/* Main carousel content */}
      <section className="grid md:grid-cols-2 items-stretch min-h-[400px]">
        {/* Left side: Text content */}
        <div className="p-8 md:p-14 flex flex-col justify-end bg-gradient-to-br from-[#1a1a1a] to-[#0B0B0C]">
          <h2 className="poster-head-xl text-[#F3F3F3] uppercase" data-testid={`spotlight-title-${currentSlide}`}>
            {currentSpotlight.title}
          </h2>
          <div className="poster-num-xl text-[#28D1B4] mt-2" data-testid={`spotlight-stat-${currentSlide}`}>
            {currentSpotlight.stat}
          </div>
          <div className="mt-3 text-xs uppercase opacity-80 text-[#9ca3af] poster-head tracking-wider" data-testid={`spotlight-person-${currentSlide}`}>
            {currentSpotlight.name} • {currentSpotlight.org}
          </div>
        </div>

        {/* Right side: Image with grain overlay */}
        <div className="relative overflow-hidden">
          <img 
            src={currentSpotlight.img} 
            alt={`${currentSpotlight.title} - ${currentSpotlight.name}`}
            className="w-full h-full object-cover grayscale brightness-90"
            onError={(e) => {
              // Fallback to placeholder if image doesn't load
              const target = e.target as HTMLImageElement;
              target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzMzMyIvPgo8dGV4dCB4PSI1MCUiIHk9IjUwJSIgZmlsbD0iIzk5OSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+U3BvdGxpZ2h0IEltYWdlPC90ZXh0Pgo8L3N2Zz4=';
            }}
            data-testid={`spotlight-image-${currentSlide}`}
          />
          {/* Grain overlay - solid noise pattern without gradients */}
          <div className="absolute inset-0 grain mix-blend-overlay opacity-30" />
        </div>
      </section>

      {/* Navigation arrows */}
      <button 
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur border border-[#333] rounded-full flex items-center justify-center text-[#F3F3F3] hover:bg-black/70 transition-colors"
        data-testid="carousel-prev"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      
      <button 
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur border border-[#333] rounded-full flex items-center justify-center text-[#F3F3F3] hover:bg-black/70 transition-colors"
        data-testid="carousel-next"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {spotlights.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentSlide ? 'bg-[#28D1B4]' : 'bg-white/30'
            }`}
            data-testid={`carousel-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
}