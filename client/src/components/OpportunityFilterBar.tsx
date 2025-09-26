import { useState } from "react";
import { ChevronDown, MapPin, DollarSign, Clock, Gift } from "lucide-react";

interface FilterState {
  location: string;
  role: string;
  payRange: string;
  duration: string;
  benefits: string;
}

interface OpportunityFilterBarProps {
  onFiltersChange: (filters: FilterState) => void;
}

export default function OpportunityFilterBar({ onFiltersChange }: OpportunityFilterBarProps) {
  const [filters, setFilters] = useState<FilterState>({
    location: "",
    role: "",
    payRange: "",
    duration: "",
    benefits: ""
  });

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const updateFilter = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
    setActiveDropdown(null);
  };

  const locations = ["All Locations", "Phoenix, AZ", "Austin, TX", "Orlando, FL", "San Diego, CA", "Columbus, OH", "Denver, CO", "Miami, FL", "Dallas, TX", "Seattle, WA", "Atlanta, GA"];
  const payRanges = ["All Pay Ranges", "$1,500-$2,000", "$2,000-$2,500", "$2,500-$3,000", "$3,000+"];
  const durations = ["All Durations", "3 days", "4 days", "5 days", "6 days", "7 days"];
  const benefitOptions = ["All Benefits", "FLIGHTS", "HOTEL", "BONUS", "TRAINING", "LEADS"];

  const FilterDropdown = ({ 
    label, 
    value, 
    options, 
    filterKey, 
    icon: Icon 
  }: { 
    label: string; 
    value: string; 
    options: string[]; 
    filterKey: keyof FilterState; 
    icon: any;
  }) => (
    <div className="relative">
      <button
        onClick={() => setActiveDropdown(activeDropdown === filterKey ? null : filterKey)}
        className="flex items-center space-x-2 px-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-lg hover:border-[#FF5F1F] transition-colors min-w-[140px] justify-between"
        data-testid={`filter-${filterKey}`}
      >
        <div className="flex items-center space-x-2">
          <Icon className="w-4 h-4 text-[#FF5F1F]" />
          <span className="text-[#F3F3F3] text-sm">
            {value || label}
          </span>
        </div>
        <ChevronDown className="w-4 h-4 text-[#9ca3af]" />
      </button>
      
      {activeDropdown === filterKey && (
        <div className="absolute top-full left-0 mt-1 w-full bg-[#1a1a1a] border border-[#333] rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => updateFilter(filterKey, option === `All ${label}s` || option === `All ${label}` ? "" : option)}
              className="w-full text-left px-4 py-3 text-[#F3F3F3] text-sm hover:bg-[#FF5F1F]/10 hover:text-[#FF5F1F] transition-colors"
              data-testid={`filter-option-${option.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-[#0B0B0C] py-6 border-b border-[#333]" data-testid="opportunity-filter-bar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-4 items-center">
          <FilterDropdown
            label="Location"
            value={filters.location}
            options={locations}
            filterKey="location"
            icon={MapPin}
          />
          
          <div className="relative">
            <input
              type="text"
              placeholder="Role"
              value={filters.role}
              onChange={(e) => updateFilter("role", e.target.value)}
              className="px-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-lg text-[#F3F3F3] placeholder-[#9ca3af] focus:border-[#FF5F1F] focus:outline-none min-w-[140px]"
              data-testid="filter-role-input"
            />
          </div>

          <FilterDropdown
            label="Pay"
            value={filters.payRange}
            options={payRanges}
            filterKey="payRange"
            icon={DollarSign}
          />

          <FilterDropdown
            label="Duration"
            value={filters.duration}
            options={durations}
            filterKey="duration"
            icon={Clock}
          />

          <FilterDropdown
            label="Benefits"
            value={filters.benefits}
            options={benefitOptions}
            filterKey="benefits"
            icon={Gift}
          />

          {(filters.location || filters.role || filters.payRange || filters.duration || filters.benefits) && (
            <button
              onClick={() => {
                const resetFilters = { location: "", role: "", payRange: "", duration: "", benefits: "" };
                setFilters(resetFilters);
                onFiltersChange(resetFilters);
              }}
              className="px-4 py-3 text-[#9ca3af] hover:text-[#FF5F1F] transition-colors text-sm"
              data-testid="filter-clear-all"
            >
              Clear All
            </button>
          )}
        </div>
      </div>
    </div>
  );
}