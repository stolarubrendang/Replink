import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

interface AvatarWithFallbackProps {
  src?: string | null;
  name: string;
  className?: string;
  testId?: string;
}

export function AvatarWithFallback({ src, name, className, testId }: AvatarWithFallbackProps) {
  return (
    <Avatar className={className} data-testid={testId}>
      {src && <AvatarImage src={src} alt={name} />}
      <AvatarFallback className="bg-[#FF5F1F] text-[#0B0B0C] poster-head">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
