import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/navigation";
import OpportunityEditor from "@/components/org/OpportunityEditor";

export default function CreateOpportunity() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "org")) {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B0B0C]">
        <Navigation />
        <div className="flex items-center justify-center h-screen">
          <div className="poster-head text-2xl text-[#F3F3F3] animate-pulse">
            LOADING...
          </div>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "org") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0B0B0C]">
      <Navigation />
      <div className="pt-8">
        <OpportunityEditor />
      </div>
    </div>
  );
}
