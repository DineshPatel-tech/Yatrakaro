import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Send, Languages, Moon, Sun, Compass, MapPin, Plane, Sparkles, Calendar, ArrowRight, Shuffle, Mountain, Umbrella, Landmark, Tent, Palmtree, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { useTheme } from "next-themes";
import { generateTravelPlan } from "@/services/travelPlanner";
import apniYatraLogo from "@/assets/logo.png";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


interface Message {
  role: "user" | "assistant";
  content: string;
  data?: any;
}

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [fromLocation, setFromLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [tripDays, setTripDays] = useState("3");
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState("english");
  const [isSearchVisible, setIsSearchVisible] = useState(true);
  const [showAllSuggestions, setShowAllSuggestions] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const lastScrollY = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollThreshold = 100;
      
      if (currentScrollY < scrollThreshold) {
        setIsSearchVisible(true);
      } else if (currentScrollY > lastScrollY.current) {
        setIsSearchVisible(false);
      } else {
        setIsSearchVisible(true);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSuggestionClick = (from: string, dest: string, days: string) => {
    setFromLocation(from);
    setDestination(dest);
    setTripDays(days);
    executeSearch(from, dest, days);
  };

  const executeSearch = async (from: string, dest: string, days: string) => {
    const isClientAiConfigured = Boolean(
      import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_OPENROUTER_API_KEY
    );

    if (!isSupabaseConfigured && !isClientAiConfigured) {
      toast({
        title: "Configuration Required",
        description: "Please configure VITE_GEMINI_API_KEY or Supabase keys in your .env file, then restart the dev server.",
        variant: "destructive",
      });
      return;
    }

    const userMessage = `Plan a ${days} day trip from ${from} to ${dest}`;
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const { data, error } = await generateTravelPlan(userMessage, language, parseInt(days));

      if (error) throw error;

      if (data.error) {
        const errorCode = data.errorCode || "";
        
        if (errorCode === "RATE_LIMIT" || data.error.includes("Rate limits")) {
          toast({
            title: "Too Many Requests",
            description: "You've made too many requests. Please wait a minute and try again.",
            variant: "destructive",
          });
        } else if (errorCode === "PAYMENT_REQUIRED") {
          toast({
            title: "Credits Exhausted",
            description: "AI credits have been exhausted. Please try again later.",
            variant: "destructive",
          });
        } else if (errorCode === "SERVICE_ERROR") {
          toast({
            title: "Service Unavailable",
            description: "The AI service is temporarily down. Please try again in a few minutes.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Something Went Wrong",
            description: data.error || "Failed to get travel plan. Please try again.",
            variant: "destructive",
          });
        }
        setIsLoading(false);
        return;
      }

      const finalMessages = [
        ...newMessages,
        {
          role: "assistant" as const,
          content: data.summary || "Here's your travel plan!",
          data: data.plan,
        },
      ];
      
      navigate("/results", { state: { messages: finalMessages } });
    } catch (error: any) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to get travel plan. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromLocation.trim() || !destination.trim() || isLoading) return;
    executeSearch(fromLocation.trim(), destination.trim(), tripDays);
  };

  const allSuggestions = [
    // Weekend Trips
    { icon: Compass, from: "Delhi", destination: "Jaipur", days: "2", category: "weekend" },
    { icon: MapPin, from: "Mumbai", destination: "Lonavala", days: "2", category: "weekend" },
    { icon: Plane, from: "Bangalore", destination: "Mysore", days: "2", category: "weekend" },
    { icon: Compass, from: "Chennai", destination: "Pondicherry", days: "2", category: "weekend" },
    { icon: MapPin, from: "Hyderabad", destination: "Warangal", days: "2", category: "weekend" },
    
    // Beach Getaways
    { icon: Umbrella, from: "Mumbai", destination: "Goa", days: "3", category: "beach" },
    { icon: Palmtree, from: "Chennai", destination: "Andaman", days: "5", category: "beach" },
    { icon: Umbrella, from: "Kolkata", destination: "Puri", days: "3", category: "beach" },
    { icon: Palmtree, from: "Bangalore", destination: "Gokarna", days: "3", category: "beach" },
    { icon: Umbrella, from: "Delhi", destination: "Varkala", days: "5", category: "beach" },
    
    // Hill Stations
    { icon: Mountain, from: "Delhi", destination: "Manali", days: "4", category: "mountains" },
    { icon: Mountain, from: "Mumbai", destination: "Mahabaleshwar", days: "3", category: "mountains" },
    { icon: Mountain, from: "Bangalore", destination: "Coorg", days: "3", category: "mountains" },
    { icon: Mountain, from: "Chennai", destination: "Ooty", days: "3", category: "mountains" },
    { icon: Mountain, from: "Kolkata", destination: "Darjeeling", days: "4", category: "mountains" },
    
    // Heritage & Culture
    { icon: Landmark, from: "Delhi", destination: "Agra", days: "2", category: "heritage" },
    { icon: Landmark, from: "Jaipur", destination: "Udaipur", days: "3", category: "heritage" },
    { icon: Landmark, from: "Mumbai", destination: "Ajanta Caves", days: "3", category: "heritage" },
    { icon: Landmark, from: "Delhi", destination: "Varanasi", days: "3", category: "heritage" },
    { icon: Landmark, from: "Chennai", destination: "Hampi", days: "4", category: "heritage" },
    
    // Adventure & Nature
    { icon: Tent, from: "Rishikesh", destination: "Kedarnath", days: "5", category: "adventure" },
    { icon: Tent, from: "Manali", destination: "Leh-Ladakh", days: "7", category: "adventure" },
    { icon: Tent, from: "Bangalore", destination: "Kerala", days: "5", category: "adventure" },
    { icon: Tent, from: "Kochi", destination: "Munnar", days: "3", category: "adventure" },
    { icon: Tent, from: "Dehradun", destination: "Valley of Flowers", days: "4", category: "adventure" },
  ];

  const categories = [
    { id: "all", label: "All", icon: Compass },
    { id: "weekend", label: "Weekend", icon: MapPin },
    { id: "beach", label: "Beach", icon: Umbrella },
    { id: "mountains", label: "Mountains", icon: Mountain },
    { id: "heritage", label: "Heritage", icon: Landmark },
    { id: "adventure", label: "Adventure", icon: Tent },
  ];

  const filteredSuggestions = selectedCategory === "all" 
    ? allSuggestions 
    : allSuggestions.filter(s => s.category === selectedCategory);

  const displayedSuggestions = showAllSuggestions 
    ? filteredSuggestions 
    : filteredSuggestions.slice(0, 3);

  const handleSurpriseMe = () => {
    const randomSuggestion = allSuggestions[Math.floor(Math.random() * allSuggestions.length)];
    handleSuggestionClick(randomSuggestion.from, randomSuggestion.destination, randomSuggestion.days);
  };

  const stats = [
    { label: "Routes Covered", value: "500+", icon: MapPin },
    { label: "Languages", value: "29", icon: Languages },
    { label: "Happy Travelers", value: "10K+", icon: Compass },
  ];

  return (
    <div className="bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={apniYatraLogo} 
                alt="Apni Yatra Logo"
                className="w-10 h-10 rounded-xl"
              />
              <div>
                <h1 className="text-xl font-display font-bold text-foreground">Apni Yatra</h1>
                <p className="text-xs text-muted-foreground hidden sm:block">AI Travel Planner</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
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
          </div>
      </header>

      {/* Hero Section */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-medium mb-4 sm:mb-6">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>AI-Powered Travel Planning</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-foreground mb-3 sm:mb-4 leading-tight">
                Plan Your Perfect Trip
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Get personalized travel itineraries with real-time train schedules, hidden gems, and local food recommendations.
              </p>
            </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:gap-8 max-w-xs sm:max-w-lg mx-auto mb-8 sm:mb-12 animate-slide-up animate-delay-300">
            {stats.map((stat, idx) => (
              <div key={idx} className="glass-panel rounded-2xl p-4 sm:p-6 hover:scale-105 transition-all duration-300">
                <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-[10px] sm:text-xs lg:text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-3 sm:px-6 pb-40 sm:pb-36">
        {/* Quick Suggestions with Category Filters */}
        <div className="mb-6 sm:mb-8">
          {/* Category Filter Tabs */}
          <div className="flex justify-center items-center gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => {
                  setSelectedCategory(category.id);
                  setShowAllSuggestions(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  selectedCategory === category.id
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                <category.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {category.label}
              </button>
            ))}
          </div>

          {/* Header with Title and Actions */}
          <div className="flex items-center justify-between mb-3 sm:mb-4 px-1">
            <h3 className="text-xs sm:text-sm font-medium text-muted-foreground">
              {selectedCategory === "all" 
                ? "Explore popular destinations" 
                : `${categories.find(c => c.id === selectedCategory)?.label} getaways`}
            </h3>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSurpriseMe}
                className="h-8 px-3 text-xs sm:text-sm rounded-lg border-primary/20 text-primary hover:bg-primary/10"
              >
                <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" />
                Surprise Me
              </Button>
              {filteredSuggestions.length > 3 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAllSuggestions(!showAllSuggestions)}
                  className="h-8 px-2 text-xs sm:text-sm rounded-lg text-muted-foreground hover:text-foreground"
                >
                  {showAllSuggestions ? (
                    <>Show Less <ChevronUp className="w-3.5 h-3.5 ml-1" /></>
                  ) : (
                    <>Explore {filteredSuggestions.length - 3} more <ChevronDown className="w-3.5 h-3.5 ml-1" /></>
                  )}
                </Button>
              )}
            </div>
          </div>

          {/* Suggestions Grid */}
          <div className="grid justify-items-center gap-2 sm:gap-3">
            {displayedSuggestions.map((suggestion, index) => (
              <Card
                key={`${suggestion.category}-${index}`}
                className="card-interactive group w-full max-w-md"
                onClick={() => handleSuggestionClick(suggestion.from, suggestion.destination, suggestion.days)}
              >
                <CardContent className="p-4 sm:p-4 flex items-center gap-3 sm:gap-4">
                  <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <suggestion.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1 capitalize">{suggestion.category}</p>
                    <p className="text-xs sm:text-sm font-medium text-foreground line-clamp-2 sm:truncate">
                      {suggestion.from} → {suggestion.destination} ({suggestion.days} days)
                    </p>
                  </div>
                  <div className="text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Results count when filtered */}
          {selectedCategory !== "all" && (
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Showing {filteredSuggestions.length} {selectedCategory} destinations
            </p>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <Card className="card-elevated mb-6 sm:mb-8 animate-fade-in">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 text-primary animate-spin" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground text-sm sm:text-base">Generating your travel plan...</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">This usually takes a few seconds</p>
                </div>
              </div>
              
              {/* Skeleton loader */}
              <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2 sm:gap-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-muted animate-pulse shrink-0" />
                    <div className="flex-1 h-3 sm:h-4 rounded bg-muted animate-pulse" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div 
        className={`fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border py-3 sm:py-4 z-40 transition-transform duration-300 ease-in-out ${
          isSearchVisible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="max-w-4xl mx-auto px-3 sm:px-6 space-y-2 sm:space-y-3">
          {/* Language selector */}
          <div className="flex items-center gap-2 justify-end">
            <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-[140px] sm:w-[160px] h-10 sm:h-9 text-xs sm:text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border max-h-[280px] sm:max-h-[300px]">
                <SelectItem value="english">🌍 English</SelectItem>
                <SelectItem value="spanish">🇪🇸 Español</SelectItem>
                <SelectItem value="french">🇫🇷 Français</SelectItem>
                <SelectItem value="german">🇩🇪 Deutsch</SelectItem>
                <SelectItem value="italian">🇮🇹 Italiano</SelectItem>
                <SelectItem value="portuguese">🇵🇹 Português</SelectItem>
                <SelectItem value="dutch">🇳🇱 Nederlands</SelectItem>
                <SelectItem value="russian">🇷🇺 Русский</SelectItem>
                <SelectItem value="polish">🇵🇱 Polski</SelectItem>
                <SelectItem value="ukrainian">🇺🇦 Українська</SelectItem>
                <SelectItem value="greek">🇬🇷 Ελληνικά</SelectItem>
                <SelectItem value="turkish">🇹🇷 Türkçe</SelectItem>
                <SelectItem value="arabic">🇸🇦 العربية</SelectItem>
                <SelectItem value="hebrew">🇮🇱 עברית</SelectItem>
                <SelectItem value="persian">🇮🇷 فارسی</SelectItem>
                <SelectItem value="swahili">🇰🇪 Kiswahili</SelectItem>
                <SelectItem value="chinese">🇨🇳 中文</SelectItem>
                <SelectItem value="japanese">🇯🇵 日本語</SelectItem>
                <SelectItem value="korean">🇰🇷 한국어</SelectItem>
                <SelectItem value="vietnamese">🇻🇳 Tiếng Việt</SelectItem>
                <SelectItem value="thai">🇹🇭 ไทย</SelectItem>
                <SelectItem value="indonesian">🇮🇩 Bahasa Indonesia</SelectItem>
                <SelectItem value="malay">🇲🇾 Bahasa Melayu</SelectItem>
                <SelectItem value="hindi">🇮🇳 हिंदी</SelectItem>
                <SelectItem value="hinglish">🇮🇳 Hinglish</SelectItem>
                <SelectItem value="tamil">🇮🇳 தமிழ்</SelectItem>
                <SelectItem value="telugu">🇮🇳 తెలుగు</SelectItem>
                <SelectItem value="kannada">🇮🇳 ಕನ್ನಡ</SelectItem>
                <SelectItem value="malayalam">🇮🇳 മലയാളം</SelectItem>
                <SelectItem value="bengali">🇮🇳 বাংলা</SelectItem>
                <SelectItem value="marathi">🇮🇳 मराठी</SelectItem>
                <SelectItem value="gujarati">🇮🇳 ગુજરાતી</SelectItem>
                <SelectItem value="punjabi">🇮🇳 ਪੰਜਾਬੀ</SelectItem>
                <SelectItem value="urdu">🇮🇳 اردو</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Trip inputs */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">

              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                </div>
                <Input
                  value={fromLocation}
                  onChange={(e) => setFromLocation(e.target.value)}
                  placeholder="From (e.g., Delhi)"
                  className="h-12 sm:h-12 rounded-xl bg-background border-border pl-10 pr-3 text-base sm:text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  disabled={isLoading}
                />
              </div>

              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <Compass className="w-4 h-4" />
                </div>
                <Input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="To (e.g., Goa)"
                  className="h-12 sm:h-12 rounded-xl bg-background border-border pl-10 pr-3 text-base sm:text-sm focus:border-primary focus:ring-2 focus:ring-primary/20"
                  disabled={isLoading}
                />
              </div>

              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                </div>
                <Select value={tripDays} onValueChange={setTripDays} disabled={isLoading}>
                  <SelectTrigger className="h-12 sm:h-12 rounded-xl bg-background border-border pl-10 pr-3 text-base sm:text-sm focus:border-primary focus:ring-2 focus:ring-primary/20">
                    <SelectValue placeholder="Days" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border">
                    <SelectItem value="1">1 Day</SelectItem>
                    <SelectItem value="2">2 Days</SelectItem>
                    <SelectItem value="3">3 Days</SelectItem>
                    <SelectItem value="4">4 Days</SelectItem>
                    <SelectItem value="5">5 Days</SelectItem>
                    <SelectItem value="6">6 Days</SelectItem>
                    <SelectItem value="7">7 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={!fromLocation.trim() || !destination.trim() || isLoading}
                className="flex-1 h-12 sm:h-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all font-medium text-base"
              >

              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin mr-2" />
                  Planning your trip...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  Plan My Trip
                </>
              )}
            </Button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};

export default Index;
