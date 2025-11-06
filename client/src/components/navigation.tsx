import { useState } from "react";
import { Menu, LogOut, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import LoginDialog from "./auth/LoginDialog";
import SignupDialog from "./auth/SignupDialog";
import NotificationBell from "./NotificationBell";

export default function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);

  const isActive = (path: string) => location === path;

  const handleLogout = async () => {
    await logout();
  };

  return (
    <nav className="relative z-50 bg-[#0B0B0C]/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/">
              <h1 className="text-2xl poster-head tracking-wider text-[#F3F3F3] cursor-pointer" data-testid="logo-replink">REPLINK</h1>
            </Link>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              href="/" 
              className={`transition-colors relative group ${
                isActive("/") ? "text-[#F3F3F3]" : "text-[#9ca3af] hover:text-[#FF5F1F]"
              }`} 
              data-testid="nav-home"
            >
              <span>HOME</span>
              {isActive("/") && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#FF5F1F]"></div>}
            </Link>
            <Link 
              href="/opportunities" 
              className={`transition-colors relative group ${
                isActive("/opportunities") ? "text-[#F3F3F3]" : "text-[#9ca3af] hover:text-[#FF5F1F]"
              }`} 
              data-testid="nav-opportunities"
            >
              <span>OPPORTUNITIES</span>
              {isActive("/opportunities") && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#FF5F1F]"></div>}
            </Link>
            <Link 
              href="/messages" 
              className={`transition-colors relative group ${
                isActive("/messages") ? "text-[#F3F3F3]" : "text-[#9ca3af] hover:text-[#28D1B4]"
              }`} 
              data-testid="nav-messages"
            >
              <span>MESSAGES</span>
              {isActive("/messages") && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#28D1B4]"></div>}
            </Link>
            <Link 
              href="/account" 
              className={`transition-colors relative group ${
                isActive("/account") ? "text-[#F3F3F3]" : "text-[#9ca3af] hover:text-[#28D1B4]"
              }`} 
              data-testid="nav-account"
            >
              <span>ACCOUNT</span>
              {isActive("/account") && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#28D1B4]"></div>}
            </Link>
            <Link 
              href="/recognition" 
              className={`transition-colors relative group ${
                isActive("/recognition") ? "text-[#F3F3F3]" : "text-[#9ca3af] hover:text-[#28D1B4]"
              }`} 
              data-testid="nav-recognition"
            >
              <span>RECOGNITION</span>
              {isActive("/recognition") && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#28D1B4]"></div>}
            </Link>
            {user && user.role === "org" && (
              <Link 
                href="/create-opportunity" 
                className={`transition-colors relative group ${
                  isActive("/create-opportunity") ? "text-[#F3F3F3]" : "text-[#9ca3af] hover:text-[#FF5F1F]"
                }`} 
                data-testid="nav-create-opportunity"
              >
                <span>CREATE OPPORTUNITY</span>
                {isActive("/create-opportunity") && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-[#FF5F1F]"></div>}
              </Link>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <NotificationBell />
                <div className="flex items-center space-x-2 text-[#F3F3F3]">
                  <User className="w-4 h-4" />
                  <span className="text-sm" data-testid="text-username">{user.displayName}</span>
                  {user.role === "org" && (
                    <span className="px-2 py-1 bg-[#FF5F1F]/20 text-[#FF5F1F] rounded text-xs poster-head uppercase">
                      ORG
                    </span>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-[#9ca3af] hover:text-[#FF5F1F] transition-colors"
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm">LOGOUT</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowLogin(true)}
                  className="text-[#F3F3F3] hover:text-[#28D1B4] transition-colors text-sm"
                  data-testid="button-show-login"
                >
                  LOGIN
                </button>
                <button
                  onClick={() => setShowSignup(true)}
                  className="bg-[#28D1B4] text-[#0B0B0C] px-4 py-2 rounded poster-head text-sm uppercase tracking-wide hover:bg-[#28D1B4]/90 transition-colors"
                  data-testid="button-show-signup"
                >
                  SIGN UP
                </button>
              </div>
            )}
          </div>
          <button className="md:hidden text-[#F3F3F3]" data-testid="button-mobile-menu">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      <LoginDialog 
        open={showLogin} 
        onOpenChange={setShowLogin}
        onSwitchToSignup={() => {
          setShowLogin(false);
          setShowSignup(true);
        }}
      />
      <SignupDialog 
        open={showSignup} 
        onOpenChange={setShowSignup}
        onSwitchToLogin={() => {
          setShowSignup(false);
          setShowLogin(true);
        }}
      />
    </nav>
  );
}
