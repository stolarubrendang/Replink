import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Opportunity } from "@shared/schema";

interface ApplicationModalProps {
  opportunity: Opportunity & { matchScore?: number };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicationCount: number;
}

export default function ApplicationModal({ 
  opportunity, 
  open, 
  onOpenChange,
  applicationCount 
}: ApplicationModalProps) {
  const { toast } = useToast();
  const [coverMessage, setCoverMessage] = useState("");
  const [includeVideo, setIncludeVideo] = useState(true);
  const [availableStartDate, setAvailableStartDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      await apiRequest("POST", "/api/applications", {
        opportunityId: opportunity.id,
        coverMessage: coverMessage.trim() || null,
        includeVideo,
        availableStartDate: availableStartDate || null,
      });

      toast({
        title: "Application Submitted!",
        description: "Your application has been sent to the organization.",
      });

      // Invalidate queries to refresh application data
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
      queryClient.invalidateQueries({ queryKey: [`/api/applications/count/${opportunity.id}`] });

      onOpenChange(false);
      
      // Reset form
      setCoverMessage("");
      setAvailableStartDate("");
      setIncludeVideo(true);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Application Failed",
        description: error.message || "Failed to submit application. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const applicationsRemaining = 3 - applicationCount;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#1a1a1a] border-[#333] text-[#F3F3F3] max-w-2xl">
        <DialogHeader>
          <DialogTitle className="poster-head text-2xl">
            Apply to {opportunity.orgName}
          </DialogTitle>
          <DialogDescription className="text-[#9ca3af]">
            {opportunity.role} • {typeof opportunity.location === 'string' ? opportunity.location : `${opportunity.location.city}, ${opportunity.location.state}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Match Score Badge */}
          {opportunity.matchScore !== undefined && (
            <div className="flex items-center justify-between p-4 bg-[#0B0B0C] border border-[#333] rounded-lg">
              <div>
                <p className="text-sm text-[#9ca3af]">Your Match Score</p>
                <p className="text-xs text-[#9ca3af] mt-1">
                  Based on your job preferences
                </p>
              </div>
              <span 
                className={`text-2xl font-bold px-4 py-2 rounded ${
                  opportunity.matchScore >= 80 ? "bg-[#28D1B4]/20 text-[#28D1B4]" :
                  opportunity.matchScore >= 60 ? "bg-yellow-500/20 text-yellow-500" :
                  "bg-[#9ca3af]/20 text-[#9ca3af]"
                }`}
                data-testid="match-score-display"
              >
                {opportunity.matchScore}%
              </span>
            </div>
          )}

          {/* Application Count */}
          <div className="flex items-center justify-between p-3 bg-[#FF5F1F]/10 border border-[#FF5F1F]/30 rounded-lg">
            <p className="text-sm text-[#F3F3F3]">
              <span className="font-bold">{applicationsRemaining}/3</span> applications remaining for this opportunity
            </p>
          </div>

          {/* Cover Message */}
          <div>
            <Label htmlFor="cover-message" className="text-[#F3F3F3]">
              Why this role? (Optional)
            </Label>
            <Textarea
              id="cover-message"
              value={coverMessage}
              onChange={(e) => setCoverMessage(e.target.value)}
              placeholder="Share what excites you about this opportunity..."
              className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3] mt-2 min-h-[100px]"
              maxLength={500}
              data-testid="input-cover-message"
            />
            <p className="text-xs text-[#9ca3af] mt-1">
              {coverMessage.length}/500 characters
            </p>
          </div>

          {/* Include Video Toggle */}
          <div className="flex items-center justify-between p-4 bg-[#0B0B0C] border border-[#333] rounded-lg">
            <div className="flex-1">
              <Label htmlFor="include-video" className="text-[#F3F3F3] font-semibold">
                Include Video Introduction
              </Label>
              <p className="text-xs text-[#9ca3af] mt-1">
                {includeVideo 
                  ? "Your 60-second intro video will be shared with your application" 
                  : "Your video intro will not be included"}
              </p>
            </div>
            <Switch
              id="include-video"
              checked={includeVideo}
              onCheckedChange={setIncludeVideo}
              data-testid="switch-include-video"
            />
          </div>

          {/* Available Start Date */}
          <div>
            <Label htmlFor="start-date" className="text-[#F3F3F3]">
              Available Start Date (Optional)
            </Label>
            <Input
              id="start-date"
              type="date"
              value={availableStartDate}
              onChange={(e) => setAvailableStartDate(e.target.value)}
              className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3] mt-2"
              data-testid="input-start-date"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-[#333] text-[#F3F3F3] hover:bg-[#0B0B0C]"
              disabled={isSubmitting}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1 bg-[#28D1B4] hover:bg-[#28D1B4]/90 text-[#0B0B0C] font-bold"
              disabled={isSubmitting || applicationsRemaining <= 0}
              data-testid="button-submit-application"
            >
              {isSubmitting ? "Submitting..." : `Submit Application (${applicationsRemaining}/3)`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
