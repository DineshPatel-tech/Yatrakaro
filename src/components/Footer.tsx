import { Instagram, Linkedin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card/80 backdrop-blur-lg border-t border-border py-4 sm:py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
        <p className="text-xs sm:text-sm text-muted-foreground text-center">
          © {new Date().getFullYear()} Apni Yatra. by Mrpatelrj.in All rights reserved.
        </p>
        
        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href="https://www.instagram.com/mr_patel_rj39?igsh=MXZ0OWFqZWg1YjZhbw==s"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
            aria-label="Instagram"
          >
            <Instagram className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline"></span>
          </a>
          
          <a
            href="https://www.linkedin.com/in/dinesh-patel-b91873358?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
            aria-label="LinkedIn"
          >
            <Linkedin className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline"></span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
