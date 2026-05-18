import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { ComposerView } from "./components/views/ComposerView";
import { GateView } from "./components/views/GateView";
import { SuccessView } from "./components/views/SuccessView";
import type { AnalysisResult } from "@workspace/api-client-react";

const queryClient = new QueryClient();

type AppView = "composer" | "gate" | "success";

function MainApp() {
  const [view, setView] = useState<AppView>("composer");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [postText, setPostText] = useState("");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  const handleAnalysisDone = (result: AnalysisResult, text: string, img?: string) => {
    setAnalysisResult(result);
    setPostText(text);
    setImageUrl(img);
    setView("gate");
  };

  const handlePublish = () => {
    setView("success");
  };

  const handleNewPost = () => {
    setAnalysisResult(null);
    setPostText("");
    setImageUrl(undefined);
    setView("composer");
  };

  return (
    <>
      {view === "composer" && (
        <ComposerView onAnalysisResult={handleAnalysisDone} />
      )}
      {view === "gate" && analysisResult && (
        <GateView
          result={analysisResult}
          postText={postText}
          imageUrl={imageUrl}
          onEdit={() => setView("composer")}
          onPublish={handlePublish}
        />
      )}
      {view === "success" && (
        <SuccessView onNewPost={handleNewPost} />
      )}
      <Toaster />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainApp />
    </QueryClientProvider>
  );
}

export default App;
