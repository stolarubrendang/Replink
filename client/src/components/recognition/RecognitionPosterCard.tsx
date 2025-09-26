import { useLocation } from "wouter";

interface RecognitionPosterCardProps {
  img: string;
  statValue: string;
  statLabel: string;
  name: string;
  org: string;
  ctaLabel?: string;
}

export default function RecognitionPosterCard({ 
  img, 
  statValue, 
  statLabel, 
  name, 
  org, 
  ctaLabel = 'View Profile' 
}: RecognitionPosterCardProps) {
  const [, setLocation] = useLocation();
  
  const handleViewProfile = () => {
    setLocation('/account');
  };
  return (
    <div className="group relative rounded-2xl overflow-hidden bg-[#0B0B0C]" data-testid={`recognition-card-${name.replace(/\s+/g, '-').toLowerCase()}`}>
      {/* Image with default blur that removes on hover */}
      <img 
        src={img} 
        alt={`${name} - ${statLabel}`}
        className="h-64 w-full object-cover grayscale blur-[2px] brightness-90 transition-all duration-300 group-hover:blur-0"
        onError={(e) => {
          // Fallback to placeholder if image doesn't load
          const target = e.target as HTMLImageElement;
          target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjI1NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzMzMyIvPgo8dGV4dCB4PSI1MCUiIHk9IjUwJSIgZmlsbD0iIzk5OSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+UmVjb2duaXRpb24gSW1hZ2U8L3RleHQ+Cjwvc3ZnPg==';
        }}
      />
      
      {/* Oversized stat display (left/bottom) */}
      <div className="absolute left-5 bottom-5">
        <div className="poster-num-lg xl:poster-num-xl text-[#28D1B4]" data-testid={`stat-value-${name.replace(/\s+/g, '-').toLowerCase()}`}>
          {statValue}
        </div>
        <div className="uppercase text-xs opacity-80 text-[#F3F3F3] poster-head tracking-wider" data-testid={`stat-label-${name.replace(/\s+/g, '-').toLowerCase()}`}>
          {statLabel}
        </div>
      </div>
      
      {/* Sliding bottom CTA bar (hidden by default, slides up on hover) */}
      <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-all duration-300 bg-[#F3F3F3]/10 backdrop-blur px-4 py-3 flex items-center justify-between">
        <span className="text-sm text-[#F3F3F3]" data-testid={`person-info-${name.replace(/\s+/g, '-').toLowerCase()}`}>
          {name} • {org}
        </span>
        <button 
          onClick={handleViewProfile}
          className="text-[#28D1B4] underline text-sm hover:text-[#28D1B4]/80 transition-colors" 
          data-testid={`cta-${name.replace(/\s+/g, '-').toLowerCase()}`}
        >
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}