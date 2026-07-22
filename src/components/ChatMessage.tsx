import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
}

export const ChatMessage = ({ role, content }: ChatMessageProps) => {
  const isUser = role === "user";

  return (
    <div
      className={cn(
        "flex gap-2.5 sm:gap-4 p-3 sm:p-4 rounded-xl",
        isUser 
          ? "bg-primary/5 ml-4 sm:ml-8" 
          : "bg-card border border-border mr-4 sm:mr-8"
      )}
    >
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 sm:w-5 sm:h-5" />
        ) : (
          <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="text-[10px] sm:text-xs font-medium text-muted-foreground mb-1.5 sm:mb-2 uppercase tracking-wide">
          {isUser ? "You" : "Yatra AI"}
        </p>
        <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap text-xs sm:text-sm leading-relaxed">
          {content}
        </div>
      </div>
    </div>
  );
};
