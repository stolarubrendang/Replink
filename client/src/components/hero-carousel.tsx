import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import cutlerImg from '@assets/cutler_1761782775420.png';
import jasonImg from '@assets/jaseeveritt_1761782797596.png';
import eliottImg from '@assets/gd_1761782825967.png';
import pontoImg from '@assets/ponto_1761782801732.png';

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "GOLDEN DOOR",
      subtitle: "THE TOP 1% OF THE TOP 1%",
      stat: "$750,000",
      statLabel: "IN REVENUE",
      repName: "CUTLER WEBSTER",
      orgName: "PROFORCE PEST CONTROL",
      imageUrl: cutlerImg,
    },
    {
      title: "GOLDEN DOOR",
      subtitle: "IT'S A BAD DAY TO BE A BUG",
      stat: "$750,000",
      statLabel: "IN REVENUE",
      repName: "JASON EVERETT",
      orgName: "PROFORCE PEST CONTROL",
      imageUrl: jasonImg,
    },
    {
      title: "GOLDEN DOOR",
      subtitle: "VANCOUVER DIVISION",
      stat: "GOLDEN DOOR",
      statLabel: "",
      repName: "ELIOTT WINTERS",
      orgName: "GREEN DOOR MARKETING",
      imageUrl: eliottImg,
    },
    {
      title: "TOP SELLER",
      subtitle: "MR. AUGUST",
      stat: "21 SIGNED",
      statLabel: "18 SOLD",
      repName: "MICHAEL C. & JADEN P.",
      orgName: "PONTO MARKETING",
      imageUrl: pontoImg,
    },
  ];

  const isLoading = false;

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

  if (isLoading) {
    return (
      <section className="h-screen bg-[#0B0B0C] flex items-center justify-center">
        <div className="text-center">
          <div className="poster-head text-6xl">LOADING...</div>
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="h-screen bg-[#0B0B0C] flex items-center justify-center">
        <div className="text-center">
          <div className="poster-head text-6xl">NO SLIDES AVAILABLE</div>
        </div>
      </section>
    );
  }

  const currentSlideData = slides[currentSlide];

  return (
    <section className="relative h-screen bg-[#0B0B0C]" data-testid="hero-carousel">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="h-full"
        >
          <section className="grid md:grid-cols-2 items-stretch h-full">
            {/* LEFT: text */}
            <div className="p-8 md:p-14 flex flex-col justify-end">
              <h1 className="poster-head-xl">{currentSlideData.title}</h1>
              <p className="uppercase opacity-70 tracking-widest text-sm">{currentSlideData.subtitle}</p>
              <div className="poster-num-xl mt-2">{currentSlideData.stat}</div>
              <div className="mt-4 text-xs uppercase opacity-80">🏆 {currentSlideData.repName} • {currentSlideData.orgName}</div>
            </div>
            {/* RIGHT: photo */}
            <div className="relative overflow-hidden rounded-l-2xl md:rounded-none">
              <img src={currentSlideData.imageUrl} className="w-full h-full object-cover grayscale brightness-90" />
              <div className="absolute inset-0 grain mix-blend-overlay opacity-30" />
            </div>
          </section>
        </motion.div>
      </AnimatePresence>
      
      {/* Carousel Controls */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full cursor-pointer transition-colors ${
              index === currentSlide ? 'bg-[#FF5F1F]' : 'bg-white/50'
            }`}
            data-testid={`carousel-dot-${index}`}
          />
        ))}
      </div>
      
      {/* Navigation Arrows */}
      <button 
        onClick={handlePrevSlide}
        className="absolute left-8 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black transition-colors z-20"
        data-testid="button-carousel-prev"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button 
        onClick={handleNextSlide}
        className="absolute right-8 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-black/80 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black transition-colors z-20"
        data-testid="button-carousel-next"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
    </section>
  );
}