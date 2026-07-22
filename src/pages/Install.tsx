import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Download,
  Smartphone,
  Zap,
  WifiOff,
  ArrowLeft,
  Share,
  PlusSquare,
  CheckCircle2,
} from "lucide-react";
import apniYatraLogo from "@/assets/logo.png";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const Install = () => {
  const navigate = useNavigate();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setDeferredPrompt(null);
  };

  const benefits = [
    { icon: Zap, title: "Instant Access", desc: "Launch directly from your home screen" },
    { icon: WifiOff, title: "Works Offline", desc: "Access cached plans without internet" },
    { icon: Smartphone, title: "Native Feel", desc: "Full-screen experience like a real app" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="h-11 w-11 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-display font-bold text-foreground">Install App</h1>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        {/* Hero */}
        <div className="text-center mb-8">
          <img src={apniYatraLogo} alt="Apni Yatra" className="w-20 h-20 rounded-2xl mx-auto mb-4 shadow-lg" />
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">
            Get Apni Yatra
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto">
            Install the app for the best experience — faster loads, offline access, and a full-screen feel.
          </p>
        </div>

        {/* Status */}
        {isInstalled && (
          <Card className="card-elevated mb-6 border-secondary/30">
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-secondary shrink-0" />
              <div>
                <p className="font-semibold text-foreground text-sm">Already Installed!</p>
                <p className="text-xs text-muted-foreground">Apni Yatra is on your home screen.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Benefits */}
        <div className="grid gap-3 mb-8">
          {benefits.map((b, i) => (
            <Card key={i} className="card-elevated">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <b.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{b.title}</p>
                  <p className="text-xs text-muted-foreground">{b.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Install Action */}
        {!isInstalled && (
          <div className="space-y-4">
            {deferredPrompt ? (
              <Button
                onClick={handleInstall}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-base"
              >
                <Download className="w-5 h-5 mr-2" />
                Install Apni Yatra
              </Button>
            ) : isIOS ? (
              <Card className="card-elevated">
                <CardContent className="p-5 space-y-4">
                  <p className="font-semibold text-foreground text-sm text-center">How to install on iPhone / iPad</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">1</div>
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        Tap the <Share className="w-4 h-4 text-primary inline" /> <span className="font-medium">Share</span> button
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">2</div>
                      <div className="flex items-center gap-2 text-sm text-foreground">
                        Tap <PlusSquare className="w-4 h-4 text-primary inline" /> <span className="font-medium">Add to Home Screen</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">3</div>
                      <p className="text-sm text-foreground">
                        Tap <span className="font-medium">Add</span> to confirm
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="card-elevated">
                <CardContent className="p-5 text-center">
                  <p className="text-sm text-muted-foreground">
                    Open this page in <span className="font-medium text-foreground">Chrome</span> or <span className="font-medium text-foreground">Edge</span> on your phone to install.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Install;
