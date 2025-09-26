import { Menu } from "lucide-react";

export default function Navigation() {
  return (
    <nav className="relative z-50 bg-[#0B0B0C]/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl poster-head tracking-wider text-[#F3F3F3]" data-testid="logo-replink">REPLINK</h1>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-[#F3F3F3] hover:text-[#FF5F1F] transition-colors relative group" data-testid="nav-home">
              <span>HOME</span>
              <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#FF5F1F]"></div>
            </a>
            <a href="#" className="text-[#9ca3af] hover:text-[#FF5F1F] transition-colors" data-testid="nav-opportunities">OPPORTUNITIES</a>
            <a href="#" className="text-[#9ca3af] hover:text-[#28D1B4] transition-colors" data-testid="nav-recognition">RECOGNITION</a>
            <a href="#" className="text-[#9ca3af] hover:text-[#FF5F1F] transition-colors" data-testid="nav-dashboard">DASHBOARD</a>
          </div>
          <button className="md:hidden text-[#F3F3F3]" data-testid="button-mobile-menu">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </nav>
  );
}
