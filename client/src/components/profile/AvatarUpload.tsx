import { useState, useRef } from "react";
import { Camera, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { AvatarWithFallback } from "./AvatarWithFallback";

interface AvatarUploadProps {
  value: string | null;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => void;
  isUploading: boolean;
  label: string;
  name: string;
  aspectRatio?: "square" | "wide";
  testId?: string;
}

export function AvatarUpload({
  value,
  onUpload,
  onRemove,
  isUploading,
  label,
  name,
  aspectRatio = "square",
  testId,
}: AvatarUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onUpload(file);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="mb-6" data-testid={testId}>
      <Label className="text-[#F3F3F3] mb-3 block">{label}</Label>
      
      {value ? (
        <div className="space-y-4">
          <div className={`flex items-center gap-4 ${aspectRatio === "square" ? "" : "max-w-md"}`}>
            <AvatarWithFallback
              src={value}
              name={name}
              className={aspectRatio === "square" ? "w-24 h-24" : "w-32 h-24 rounded-lg"}
              testId={`${testId}-preview`}
            />
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleButtonClick}
                disabled={isUploading}
                className="bg-[#0B0B0C] border-[#333] text-[#F3F3F3] hover:bg-[#1a1a1a]"
                data-testid={`${testId}-change`}
              >
                <Camera className="w-4 h-4 mr-2" />
                Change
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRemove}
                disabled={isUploading}
                className="bg-[#0B0B0C] border-[#FF5F1F] text-[#FF5F1F] hover:bg-[#FF5F1F] hover:text-[#0B0B0C]"
                data-testid={`${testId}-remove`}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remove
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className={`${aspectRatio === "square" ? "w-24 h-24" : "w-32 h-24"} rounded-${aspectRatio === "square" ? "full" : "lg"} bg-[#333] flex items-center justify-center`}>
              <Camera className="w-8 h-8 text-[#9ca3af]" />
            </div>
            <Button
              type="button"
              onClick={handleButtonClick}
              disabled={isUploading}
              className="bg-[#FF5F1F] hover:bg-[#FF5F1F]/90 text-[#0B0B0C]"
              data-testid={`${testId}-upload`}
            >
              <Upload className="w-4 h-4 mr-2" />
              {isUploading ? "Uploading..." : "Upload Photo"}
            </Button>
          </div>
          {isUploading && <Progress value={50} className="w-64" />}
        </div>
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={isUploading}
      />
    </div>
  );
}
