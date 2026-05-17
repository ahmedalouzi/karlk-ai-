import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Header } from "./components/Header";
import { HomeView } from "./components/views/HomeView";
import { ResultView } from "./components/views/ResultView";
import { BlockListView } from "./components/views/BlockListView";
import { ImpactView } from "./components/views/ImpactView";
import type { AnalysisResult } from "@workspace/api-client-react";

const queryClient = new QueryClient();

export type AppView = "home" | "result" | "blocklist" | "etki";

function MainApp() {
  const [view, setView] = useState<AppView>("home");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analyzedText, setAnalyzedText] = useState("");

  const handleAnalysisSuccess = (result: AnalysisResult, text: string) => {
    setAnalysisResult(result);
    setAnalyzedText(text);
    setView("result");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header currentView={view} setView={setView} />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        {view === "home" && (
          <HomeView onSuccess={handleAnalysisSuccess} />
        )}

        {view === "result" && analysisResult && (
          <ResultView
            result={analysisResult}
            postText={analyzedText}
            onNewAnalysis={() => setView("home")}
          />
        )}

        {view === "blocklist" && (
          <BlockListView />
        )}

        {view === "etki" && (
          <ImpactView />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainApp />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
