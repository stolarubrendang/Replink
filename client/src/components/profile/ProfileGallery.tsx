import { profile } from "@/data/profile";

interface GalleryItemProps {
  img: string;
  caption: string;
  index: number;
}

function GalleryItem({ img, caption, index }: GalleryItemProps) {
  return (
    <div className="group relative rounded-xl overflow-hidden bg-black cursor-pointer" data-testid={`gallery-item-${index}`}>
      <img 
        src={img} 
        alt={caption}
        className="h-48 w-full object-cover grayscale blur-[2px] brightness-90 transition-all duration-300 group-hover:blur-0"
        onError={(e) => {
          // Fallback to placeholder if image doesn't load
          const target = e.target as HTMLImageElement;
          target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzMzMyIvPgo8dGV4dCB4PSI1MCUiIHk9IjUwJSIgZmlsbD0iIzk5OSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+R2FsbGVyeSBJbWFnZTwvdGV4dD4KPC9zdmc+';
        }}
      />
      
      {/* Sliding CTA Bar - same pattern as Recognition cards */}
      <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-all duration-300 bg-[#F3F3F3]/10 backdrop-blur px-4 py-3 flex items-center justify-between">
        <span className="text-sm text-[#F3F3F3]" data-testid={`gallery-caption-${index}`}>
          {caption}
        </span>
        <button className="text-[#28D1B4] underline text-sm" data-testid={`gallery-view-${index}`}>
          View
        </button>
      </div>
    </div>
  );
}

export default function ProfileGallery() {
  return (
    <div className="space-y-6">
      <h2 className="poster-head text-xl text-[#F3F3F3] uppercase" data-testid="gallery-heading">
        Gallery
      </h2>
      
      {/* 3-col desktop, 2-col tablet, 1-col mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {profile.gallery.map((item, index) => (
          <GalleryItem
            key={index}
            img={item.img}
            caption={item.caption}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}