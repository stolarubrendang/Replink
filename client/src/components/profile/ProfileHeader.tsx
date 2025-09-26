import { profile } from "@/data/profile";

export default function ProfileHeader() {
  return (
    <div className="bg-[#1a1a1a] border-b border-[#333] p-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-[#333] overflow-hidden" data-testid="profile-avatar">
            <img 
              src={profile.avatar} 
              alt={profile.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to initials if image doesn't load
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.parentElement!.innerHTML = `
                  <div class="w-full h-full bg-[#FF5F1F] flex items-center justify-center text-black poster-head text-xl">
                    ${profile.name.split(' ').map(n => n[0]).join('')}
                  </div>
                `;
              }}
            />
          </div>
          
          {/* Name & Info */}
          <div>
            <h1 className="poster-head text-4xl text-[#F3F3F3] uppercase" data-testid="profile-name">
              {profile.name}
            </h1>
            <p className="poster-head text-lg text-[#9ca3af] uppercase mt-1" data-testid="profile-headline">
              {profile.headline}
            </p>
            <p className="text-[#9ca3af] mt-1" data-testid="profile-location">
              {profile.location}
            </p>
          </div>
        </div>
        
        {/* Edit Profile Button */}
        <button 
          className="px-6 py-3 border-2 border-[#28D1B4] text-[#28D1B4] poster-head uppercase tracking-wide hover:bg-[#28D1B4] hover:text-black transition-colors duration-300"
          data-testid="button-edit-profile"
        >
          Edit Profile
        </button>
      </div>
    </div>
  );
}