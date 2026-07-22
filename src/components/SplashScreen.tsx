import { useState, useEffect } from "react";
import { Plane } from "lucide-react";
import apniYatraLogo from "@/assets/logo.png";

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Start exit animation after 2.5 seconds
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 2500);

    // Complete the splash screen after exit animation
    const completeTimer = setTimeout(() => {
      setIsVisible(false);
      onComplete();
    }, 3000);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 ${
        isExiting ? "animate-fade-out" : "animate-fade-in"
      }`}
    >
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-orange-500/20 rounded-full blur-3xl animate-pulse-slow delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float" />
      </div>

      {/* Logo container with animation */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Logo with glow effect */}
        <div className="relative mb-6">
          {/* Pulsing glow rings */}
          <div className="absolute inset-0 rounded-2xl bg-cyan-400/30 blur-xl animate-ping-slow" />
          <div className="absolute inset-0 rounded-2xl bg-orange-400/20 blur-2xl animate-pulse-slow" />
          
          {/* Logo */}
          <div className="relative">
            <img
              src={apniYatraLogo}
              alt="Apni Yatra"

              className="w-24 h-24 rounded-2xl animate-scale-in shadow-2xl"
            />
          </div>
        </div>

        {/* App name with animation */}
        <div className="text-center">
          <h1 className="text-4xl font-display font-bold text-white mb-2 animate-slide-up">
            Apni Yatra
          </h1>

          <p className="text-cyan-300 text-sm animate-slide-up animate-delay-200">
            Your Travel Companion
          </p>
        </div>

        {/* Animated plane icon */}
        <div className="mt-8 animate-bounce-slow">
          <Plane className="w-6 h-6 text-cyan-400" />
        </div>

        {/* Loading dots */}
        <div className="mt-6 flex gap-2">
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>

      {/* Footer text */}
      <div className="absolute bottom-12 animate-fade-in animate-delay-500">
        <p className="text-slate-400 text-xs">
          Made with ❤️ for travelers
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
