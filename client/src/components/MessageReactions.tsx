import { Button } from "@/components/ui/button";
import type { Reaction } from "@shared/schema";

interface MessageReactionsProps {
  reactions: Reaction[];
  currentUserId: string;
  onReactionClick: (emoji: string, isUserReaction: boolean) => void;
}

export function MessageReactions({ reactions, currentUserId, onReactionClick }: MessageReactionsProps) {
  if (!reactions || reactions.length === 0) {
    return null;
  }

  // Group reactions by emoji and count them
  const reactionGroups = reactions.reduce((acc, reaction) => {
    if (!acc[reaction.emoji]) {
      acc[reaction.emoji] = {
        emoji: reaction.emoji,
        count: 0,
        userIds: [],
      };
    }
    acc[reaction.emoji].count += 1;
    acc[reaction.emoji].userIds.push(reaction.userId);
    return acc;
  }, {} as Record<string, { emoji: string; count: number; userIds: string[] }>);

  const groups = Object.values(reactionGroups);

  return (
    <div className="flex flex-wrap gap-1 mt-1" data-testid="message-reactions">
      {groups.map(({ emoji, count, userIds }) => {
        const isUserReaction = userIds.includes(currentUserId);
        return (
          <Button
            key={emoji}
            variant="outline"
            size="sm"
            className={`h-6 px-2 text-xs rounded-full ${
              isUserReaction 
                ? "bg-orange-100 dark:bg-orange-900/30 border-orange-300 dark:border-orange-700" 
                : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700"
            }`}
            onClick={() => onReactionClick(emoji, isUserReaction)}
            data-testid={`reaction-${emoji}`}
          >
            <span className="mr-1">{emoji}</span>
            <span>{count}</span>
          </Button>
        );
      })}
    </div>
  );
}
