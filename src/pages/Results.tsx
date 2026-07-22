import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TravelPlanCard } from "@/components/TravelPlanCard";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useMemo } from "react";
import apniYatraLogo from "@/assets/logo.png";

interface Message {
  role: "user" | "assistant";
  content: string;
  data?: any;
}

const MemoizedTravelPlanCard = TravelPlanCard;

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { messages } = (location.state as { messages: Message[] }) || { messages: [] };

  const renderedMessages = useMemo(() => {
    if (!messages) return null;
    return messages
      .filter((message) => message.data)
      .map((message, idx) => (
        <div key={idx} className="content-auto">
          <MemoizedTravelPlanCard data={message.data} />
        </div>
      ));
  }, [messages]);

  if (!messages || messages.length === 0) {
    navigate("/");
    return null;
  }

  return (
    <div className="bg-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={apniYatraLogo}
              alt="Apni Yatra Logo"
              className="w-10 h-10 rounded-xl"
              loading="eager"
              decoding="async"
              width={40}
              height={40}
            />
            <div>
              <h1 className="text-xl font-display font-bold text-foreground">Apni Yatra</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">AI Travel Planner</p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-lg h-11 w-11 sm:h-10 sm:w-10"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="gap-1.5 sm:gap-2 mb-4 sm:mb-6 text-muted-foreground hover:text-foreground h-9 sm:h-10 text-sm px-3 sm:px-4 -ml-2 sm:ml-0"
        >
          <ArrowLeft className="w-4 h-4 sm:w-4 sm:h-4" />
          <span className="hidden sm:inline">Back to Search</span>
          <span className="sm:hidden">Back</span>
        </Button>

        <div className="space-y-4 sm:space-y-6 lg:space-y-8">
          {renderedMessages}
        </div>
      </div>
    </div>
  );
};

export default Results;
