import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";

interface StatCardProps {
  value: number;
  label: string;
  testId: string;
}

function StatCard({ value, label, testId }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    const duration = 2000; // 2 seconds
    const steps = 60; // 60fps
    const stepValue = value / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += stepValue;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isVisible, value]);

  const formatValue = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${Math.floor(num / 1000)}K`;
    }
    return num.toString();
  };

  return (
    <div 
      ref={ref}
      className="bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-xl p-6 text-center min-w-0 overflow-hidden"
      data-testid={`stat-card-${testId}`}
    >
      <div 
        className="poster-num-lg xl:poster-num-xl text-[#F3F3F3] font-feature-settings-tnum min-w-0 overflow-hidden"
        data-testid={`stat-value-${testId}`}
      >
        <span className="nowrap">
          {label === 'Revenue' ? `$${formatValue(displayValue)}` : formatValue(displayValue)}
        </span>
      </div>
      <p className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mt-2 min-w-0 overflow-hidden" data-testid={`stat-label-${testId}`}>
        <span className="nowrap">{label}</span>
      </p>
    </div>
  );
}

export default function ProfileStats() {
  return (
    <div className="space-y-6">
      <h2 className="poster-head text-xl text-[#F3F3F3] uppercase" data-testid="stats-heading">
        Performance
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
          value={profile.stats.installs} 
          label="Installs" 
          testId="installs"
        />
        <StatCard 
          value={profile.stats.revenue} 
          label="Revenue" 
          testId="revenue"
        />
        <StatCard 
          value={profile.stats.blitzes} 
          label="Blitzes" 
          testId="blitzes"
        />
      </div>
    </div>
  );
}