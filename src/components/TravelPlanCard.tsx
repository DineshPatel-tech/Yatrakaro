import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Plane,
  Train,
  Bus,
  Car,
  Hotel,
  Utensils,
  MapPin,
  Phone,
  IndianRupee,
  Clock,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TravelOption {
  type: string;
  duration: string;
  cost: string;
  details?: string;
}

interface TouristSpot {
  name: string;
  description: string;
  type: string;
  isHiddenGem?: boolean;
}

interface AccommodationOption {
  name: string;
  type: string;
  price: string;
  rating?: string;
}

interface DailyActivity {
  time: string;
  activity: string;
  duration: string;
}

interface DailyItinerary {
  day: number;
  title: string;
  activities: DailyActivity[];
  meals?: string;
  estimatedCost?: string;
}

interface FoodRecommendation {
  name: string;
  description: string;
  averagePrice: string;
  type: string;
  whereToFind: string;
}

interface FoodInfo {
  daily: string;
  total: string;
  recommendations?: FoodRecommendation[];
}

interface TravelPlanData {
  routes?: TravelOption[];
  localTransport?: TravelOption[];
  spots?: TouristSpot[];
  accommodation?: AccommodationOption[];
  dailyItinerary?: DailyItinerary[];
  food?: FoodInfo;
  emergency?: {
    police: string;
    ambulance: string;
    tourist: string;
  };
}

interface TravelPlanCardProps {
  data: TravelPlanData;
}

const TransportIcon = ({ type }: { type: string }) => {
  const iconType = type.toLowerCase();
  if (iconType.includes("train")) return <Train className="w-5 h-5" />;
  if (iconType.includes("flight") || iconType.includes("plane"))
    return <Plane className="w-5 h-5" />;
  if (iconType.includes("bus")) return <Bus className="w-5 h-5" />;
  return <Car className="w-5 h-5" />;
};

export const TravelPlanCard = ({ data }: TravelPlanCardProps) => {
  return (
    <div className="space-y-4 mt-4">
      {/* Routes Section */}
      {data.routes && data.routes.length > 0 && (
        <Card className="card-elevated">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Train className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              Travel Routes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.routes.map((route, idx) => (
              <div
                key={idx}
                className="p-3 sm:p-4 rounded-lg bg-muted/50 border border-border hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start gap-2 sm:gap-3 mb-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                    <TransportIcon type={route.type} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground text-sm sm:text-base">{route.type}</p>
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mt-1">
                      <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      {route.duration}
                    </div>
                    {route.details && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-2">{route.details}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                  <Badge className="badge-success font-semibold text-xs sm:text-sm w-fit">
                    <IndianRupee className="w-3 h-3 mr-1" />
                    {route.cost}
                  </Badge>
                  
                  <div className="flex gap-2">
                    {route.type.toLowerCase().includes("train") && (
                      <Button 
                        size="sm" 
                        className="bg-primary hover:bg-primary/90 h-8 sm:h-10 px-3 sm:px-4 text-xs sm:text-sm flex-1 sm:flex-none"
                        onClick={() => window.open('https://app.mmyt.co/Xm2V/8hxk2mf3', '_blank')}
                      >
                        book at low price
                      </Button>
                    )}
                    {route.type.toLowerCase().includes("bus") && (
                      <Button 
                        size="sm" 
                        className="bg-primary hover:bg-primary/90 h-8 sm:h-10 px-3 sm:px-4 text-xs sm:text-sm flex-1 sm:flex-none"
                        onClick={() => window.open('https://abhibus.app.link/JGNHKG', '_blank')}
                      >
                        book at low price
                      </Button>
                    )}
                    {(route.type.toLowerCase().includes("flight") || route.type.toLowerCase().includes("plane")) && (
                      <Button 
                        size="sm" 
                        className="bg-primary hover:bg-primary/90 h-8 sm:h-10 px-3 sm:px-4 text-xs sm:text-sm flex-1 sm:flex-none"
                        onClick={() => window.open('https://www.skyscanner.co.in/', '_blank')}
                      >
                        book at low price
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Local Transport Section */}
      {data.localTransport && data.localTransport.length > 0 && (
        <Card className="card-elevated">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Car className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              Local Transport
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              {data.localTransport.map((transport, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 sm:p-3 rounded-lg bg-muted/50 gap-2"
                >
                  <span className="text-xs sm:text-sm font-medium">{transport.type}</span>
                  <Badge variant="outline" className="font-medium text-xs sm:text-sm w-fit">
                    <IndianRupee className="w-3 h-3 mr-1" />
                    {transport.cost}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tourist Spots Section */}
      {data.spots && data.spots.length > 0 && (
        <Card className="card-elevated">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              Places to Visit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 sm:space-y-4">
              {data.spots.map((spot, idx) => (
                <div key={idx}>
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xs sm:text-sm shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-2">
                        <h4 className="font-semibold text-foreground text-sm sm:text-base flex items-center gap-1.5 sm:gap-2 flex-wrap">
                          {spot.name}
                          {spot.isHiddenGem && (
                            <Badge className="badge-warning text-[10px] sm:text-xs px-1.5 sm:px-2.5 py-0.5">
                              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
                              <span className="hidden sm:inline">Hidden Gem</span>
                              <span className="sm:hidden">Gem</span>
                            </Badge>
                          )}
                        </h4>
                        <Badge variant="secondary" className="text-[10px] sm:text-xs w-fit">
                          {spot.type}
                        </Badge>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
                        {spot.description}
                      </p>
                    </div>
                  </div>
                  {idx < data.spots.length - 1 && <Separator className="mt-3 sm:mt-4" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daily Itinerary Section */}
      {data.dailyItinerary && data.dailyItinerary.length > 0 && (
        <Card className="card-elevated">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              Daily Itinerary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 sm:space-y-6">
              {data.dailyItinerary.map((day, dayIdx) => (
                <div key={dayIdx} className="space-y-2 sm:space-y-3">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm sm:text-base shrink-0">
                      {day.day}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground text-sm sm:text-base">{day.title}</h4>
                      {day.estimatedCost && (
                        <Badge className="badge-info mt-0.5 sm:mt-1 text-xs">
                          <IndianRupee className="w-3 h-3 mr-1" />
                          {day.estimatedCost}
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="ml-4 sm:ml-5 pl-4 sm:pl-5 border-l-2 border-border space-y-2 sm:space-y-3">
                    {day.activities.map((activity, actIdx) => (
                      <div key={actIdx} className="relative">
                        <div className="absolute -left-[22px] sm:-left-[26px] top-1.5 sm:top-2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-secondary border-2 border-background"></div>
                        <div className="p-2.5 sm:p-3 rounded-lg bg-muted/50">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-medium text-secondary">{activity.time}</p>
                              <p className="text-xs sm:text-sm text-foreground mt-0.5 sm:mt-1 leading-relaxed">{activity.activity}</p>
                            </div>
                            <Badge variant="outline" className="text-[10px] sm:text-xs shrink-0 w-fit">
                              {activity.duration}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {day.meals && (
                    <div className="ml-4 sm:ml-5 pl-4 sm:pl-5">
                      <div className="p-2 rounded bg-secondary/10 border border-secondary/20">
                        <p className="text-[10px] sm:text-xs text-muted-foreground">
                          <Utensils className="w-3 h-3 inline mr-1" />
                          {day.meals}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {dayIdx < data.dailyItinerary.length - 1 && <Separator className="mt-3 sm:mt-4" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Accommodation & Food Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {data.accommodation && data.accommodation.length > 0 && (
          <Card className="card-elevated">
            <CardHeader className="pb-3 sm:pb-4">
              <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Hotel className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                Stay Options
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Top 4 Good Review Options - Cheapest First */}
              {(() => {
                // Filter stays with good ratings (4.0+ or contains "good" keywords)
                const goodReviewStays = data.accommodation.filter(stay => {
                  if (!stay.rating) return false;
                  const ratingNum = parseFloat(stay.rating);
                  // Consider 4.0+ as good rating, or if rating text contains "good" keywords
                  return ratingNum >= 4.0 || 
                         stay.rating.toLowerCase().includes('excellent') ||
                         stay.rating.toLowerCase().includes('very good');
                });
                
                // Sort by price (cheapest first)
                const sortedStays = goodReviewStays.sort((a, b) => {
                  const priceA = parseInt(a.price.replace(/[^0-9]/g, '')) || 0;
                  const priceB = parseInt(b.price.replace(/[^0-9]/g, '')) || 0;
                  return priceA - priceB;
                });
                
                // Take only top 4
                const top4Stays = sortedStays.slice(0, 4);
                
                return (
                  <div className="space-y-3">
                    {top4Stays.length > 0 ? (
                      <>
                        <div className="flex items-center gap-2">
                          <Badge className="badge-success text-xs">
                            <Star className="w-3 h-3 mr-1" />
                            <span className="hidden sm:inline">Top Rated & Cheapest</span>
                            <span className="sm:hidden">Best Value</span>
                          </Badge>
                        </div>
                        {top4Stays.map((stay, idx) => (
                          <div
                            key={`top-${idx}`}
                            className="p-2.5 sm:p-3 rounded-lg bg-success/10 border border-success/30"
                          >
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1.5 sm:gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-foreground text-sm sm:text-base">{stay.name}</p>
                                <p className="text-[10px] sm:text-xs text-success font-medium mt-0.5 sm:mt-1">{stay.type}</p>
                                {stay.rating && (
                                  <div className="flex items-center gap-1 mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-muted-foreground">
                                    <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-accent fill-accent" />
                                    {stay.rating}
                                  </div>
                                )}
                              </div>
                              <Badge className="badge-success shrink-0 text-xs w-fit">
                                <IndianRupee className="w-3 h-3 mr-1" />
                                {stay.price}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground">No highly-rated accommodations available.</p>
                    )}
                  </div>
                );
              })()}
              <Button 
                size="sm" 
                variant="outline"
                className="w-full mt-3 sm:mt-4 h-9 sm:h-10 text-xs sm:text-sm"
                onClick={() => window.open('https://www.hostelworld.com/', '_blank')}
              >
                book
              </Button>
            </CardContent>
          </Card>
        )}

        {data.food && (
          <Card className="card-elevated">
            <CardHeader className="pb-3 sm:pb-4">
              <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Utensils className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                Food Guide
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 sm:space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2.5 sm:p-3 rounded-lg bg-muted/50">
                    <span className="text-xs sm:text-sm">Daily Budget</span>
                    <Badge variant="outline" className="text-xs">
                      <IndianRupee className="w-3 h-3 mr-1" />
                      {data.food.daily}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center p-2.5 sm:p-3 rounded-lg bg-secondary/10">
                    <span className="text-xs sm:text-sm font-semibold">Total Estimate</span>
                    <Badge className="badge-success text-xs">
                      <IndianRupee className="w-3 h-3 mr-1" />
                      {data.food.total}
                    </Badge>
                  </div>
                </div>

                {data.food.recommendations && data.food.recommendations.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h4 className="font-semibold text-foreground mb-2 sm:mb-3 text-xs sm:text-sm">Must-Try Foods</h4>
                      <div className="space-y-1.5 sm:space-y-2">
                        {data.food.recommendations.map((food, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-lg bg-muted/50 text-xs sm:text-sm"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium truncate">{food.name}</span>
                              <Badge variant="outline" className="text-[10px] sm:text-xs shrink-0">
                                <IndianRupee className="w-2.5 h-2.5 mr-0.5" />
                                {food.averagePrice}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Emergency Contacts */}
      {data.emergency && (
        <Card className="card-elevated border-destructive/20">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-destructive/10 flex items-center justify-center text-destructive shrink-0">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              Emergency Contacts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              <div className="text-center p-3 sm:p-4 rounded-lg bg-muted/50">
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">Police</p>
                <p className="font-bold text-foreground text-sm sm:text-base">{data.emergency.police}</p>
              </div>
              <div className="text-center p-3 sm:p-4 rounded-lg bg-muted/50">
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">Ambulance</p>
                <p className="font-bold text-foreground text-sm sm:text-base">{data.emergency.ambulance}</p>
              </div>
              <div className="text-center p-3 sm:p-4 rounded-lg bg-muted/50">
                <p className="text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1">Tourist</p>
                <p className="font-bold text-foreground text-sm sm:text-base">{data.emergency.tourist}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
