import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { profile } from "@/data/profile";

export default function ProfileAbout() {
  const [bio, setBio] = useState(profile.about.bio);
  const [experience, setExperience] = useState(profile.about.exp);
  const [goals, setGoals] = useState(profile.about.goals);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const handleSave = () => {
    // In a real app, this would save to the backend
    setIsEditing(false);
    toast({
      title: "Saved",
      description: "Your profile has been updated.",
    });
  };

  const handleCancel = () => {
    setBio(profile.about.bio);
    setExperience(profile.about.exp);
    setGoals(profile.about.goals);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="poster-head text-xl text-[#F3F3F3] uppercase" data-testid="about-heading">
          About
        </h2>
        {!isEditing ? (
          <button 
            onClick={() => setIsEditing(true)}
            className="text-[#28D1B4] hover:underline text-sm"
            data-testid="button-edit-about"
          >
            Edit
          </button>
        ) : (
          <div className="flex space-x-2">
            <button 
              onClick={handleSave}
              className="px-4 py-2 bg-[#28D1B4] text-black poster-head text-sm uppercase tracking-wide hover:bg-[#28D1B4]/90 transition-colors"
              data-testid="button-save-about"
            >
              Save
            </button>
            <button 
              onClick={handleCancel}
              className="px-4 py-2 border border-[#28D1B4]/20 text-[#F3F3F3]/70 poster-head text-sm uppercase tracking-wide hover:border-[#28D1B4] hover:text-[#28D1B4] transition-colors"
              data-testid="button-cancel-about"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {/* Bio */}
        <div className="bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-xl p-4">
          <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-2 block">
            Bio
          </label>
          {isEditing ? (
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-transparent text-[#F3F3F3] border border-[#28D1B4]/20 rounded p-3 focus:border-[#28D1B4] focus:outline-none resize-none"
              rows={3}
              data-testid="input-bio"
            />
          ) : (
            <p className="text-[#F3F3F3] truncate-2" data-testid="text-bio">
              {bio}
            </p>
          )}
        </div>

        {/* Experience */}
        <div className="bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-xl p-4">
          <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-2 block">
            Experience
          </label>
          {isEditing ? (
            <textarea
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full bg-transparent text-[#F3F3F3] border border-[#28D1B4]/20 rounded p-3 focus:border-[#28D1B4] focus:outline-none resize-none"
              rows={3}
              data-testid="input-experience"
            />
          ) : (
            <p className="text-[#F3F3F3] truncate-2" data-testid="text-experience">
              {experience}
            </p>
          )}
        </div>

        {/* Goals */}
        <div className="bg-[#F3F3F3]/5 border border-[#28D1B4]/20 rounded-xl p-4">
          <label className="poster-head text-sm uppercase text-[#F3F3F3]/70 tracking-wider mb-2 block">
            Goals
          </label>
          {isEditing ? (
            <textarea
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              className="w-full bg-transparent text-[#F3F3F3] border border-[#28D1B4]/20 rounded p-3 focus:border-[#28D1B4] focus:outline-none resize-none"
              rows={3}
              data-testid="input-goals"
            />
          ) : (
            <p className="text-[#F3F3F3] truncate-2" data-testid="text-goals">
              {goals}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}