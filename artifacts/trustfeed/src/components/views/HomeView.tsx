import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAnalyzePost } from "@workspace/api-client-react";
import { Loader2, ShieldAlert } from "lucide-react";
import type { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";

interface HomeViewProps {
  onSuccess: (result: AnalysisResult, text: string) => void;
}

export function HomeView({ onSuccess }: HomeViewProps) {
  const [text, setText] = useState("");
  const { toast } = useToast();
  
  const analyzeMutation = useAnalyzePost({
    mutation: {
      onSuccess: (data) => {
        onSuccess(data, text);
      },
      onError: () => {
        toast({
          title: "Hata",
          description: "Analiz sırasında bir hata oluştu. Lütfen tekrar deneyin.",
          variant: "destructive"
        });
      }
    }
  });

  const handleAnalyze = () => {
    if (!text.trim()) return;
    analyzeMutation.mutate({ data: { text } });
  };

  const loadExample = () => {
    setText("ACİL! Limon suyu içmek koronavirüsü %100 öldürüyor! Doktorlar bunu saklamaya çalışıyor! HERKESE DAĞITIN!!!");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 mt-12 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-2">
          <ShieldAlert className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Sahte haberi <span className="text-primary">3 saniyede</span> yakala
        </h1>
        <p className="text-lg text-muted-foreground">
          Instagram postu yapıştır, AI analiz etsin
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl p-4 md:p-6 shadow-xl space-y-4 text-left">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Post metnini buraya yapıştırın... veya URL girin"
          className="min-h-[160px] text-lg resize-y bg-background border-border/50 focus:border-primary transition-colors"
        />
        
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <Button 
            variant="ghost" 
            className="text-muted-foreground hover:text-foreground w-full sm:w-auto"
            onClick={loadExample}
            disabled={analyzeMutation.isPending}
          >
            Örnek Yükle
          </Button>
          
          <Button 
            size="lg"
            className="w-full sm:w-auto min-w-[160px] font-semibold text-white shadow-lg shadow-primary/20"
            onClick={handleAnalyze}
            disabled={!text.trim() || analyzeMutation.isPending}
          >
            {analyzeMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                AI analiz ediyor...
              </>
            ) : (
              "Analiz Et"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
