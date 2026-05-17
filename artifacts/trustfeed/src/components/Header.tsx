import { ShieldCheck, List, ScanText } from "lucide-react";
import { Button } from "./ui/button";

interface HeaderProps {
  currentView: "home" | "result" | "blocklist";
  setView: (view: "home" | "result" | "blocklist") => void;
}

export function Header({ currentView, setView }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setView("home")}
        >
          <ShieldCheck className="w-6 h-6 text-primary" />
          <span className="font-bold text-lg tracking-tight">TrustFeed</span>
        </div>
        <nav className="flex items-center gap-2">
          <Button 
            variant={currentView === "home" ? "secondary" : "ghost"} 
            size="sm"
            onClick={() => setView("home")}
          >
            <ScanText className="w-4 h-4 mr-2" />
            Analiz Et
          </Button>
          <Button 
            variant={currentView === "blocklist" ? "secondary" : "ghost"} 
            size="sm"
            onClick={() => setView("blocklist")}
          >
            <List className="w-4 h-4 mr-2" />
            Engel Listesi
          </Button>
        </nav>
      </div>
    </header>
  );
}
