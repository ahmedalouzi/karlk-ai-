import { ShieldCheck, List, ScanText, BarChart2 } from "lucide-react";
import { Button } from "./ui/button";
import type { AppView } from "../App";

interface HeaderProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

export function Header({ currentView, setView }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => setView("home")}
          data-testid="logo"
        >
          <ShieldCheck className="w-6 h-6 text-primary" />
          <span className="font-bold text-lg tracking-tight">TrustFeed</span>
        </div>
        <nav className="flex items-center gap-1">
          <Button
            variant={currentView === "home" || currentView === "result" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setView("home")}
            data-testid="nav-analiz"
          >
            <ScanText className="w-4 h-4 mr-2" />
            Analiz Et
          </Button>
          <Button
            variant={currentView === "etki" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setView("etki")}
            data-testid="nav-etki"
          >
            <BarChart2 className="w-4 h-4 mr-2" />
            Etki
          </Button>
          <Button
            variant={currentView === "blocklist" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setView("blocklist")}
            data-testid="nav-engel"
          >
            <List className="w-4 h-4 mr-2" />
            Engel Listesi
          </Button>
        </nav>
      </div>
    </header>
  );
}
