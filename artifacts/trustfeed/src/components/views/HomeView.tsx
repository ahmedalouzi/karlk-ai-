import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAnalyzePost } from "@workspace/api-client-react";
import { Loader2, ShieldAlert, ClipboardPaste, Search, CheckCircle, Shield, Share2 } from "lucide-react";
import type { AnalysisResult } from "@workspace/api-client-react";

interface HomeViewProps {
  onSuccess: (result: AnalysisResult, text: string) => void;
}

const EXAMPLES = [
  {
    label: "Örnek 1: Sağlık Yalanı",
    category: "Sağlık",
    text: "ACİL! Limon suyu içmek koronavirüsü %100 öldürüyor! Doktorlar bunu saklamaya çalışıyor! HERKESE DAĞITIN!!!",
  },
  {
    label: "Örnek 2: Ekonomi Dezenformasyonu",
    category: "Ekonomi",
    text: "FLAŞ! Türkiye yarından itibaren Euro'ya geçiyor. Merkez Bankası kararı açıkladı, tüm TL hesaplar dondurulacak. Paranızı bugün çekin!",
  },
  {
    label: "Örnek 3: Siyasi Manipülasyon",
    category: "Siyaset",
    text: "Muhalefet partisi gizli toplantıda Türkiye'yi yabancı güçlere satmayı planladı! Belgeleri ele geçirildi! Bu ülkeyi sevenler paylaşsın!",
  },
];

const HOW_IT_WORKS = [
  { step: 1, icon: ClipboardPaste, label: "Yapıştır", desc: "Post metnini veya URL'yi kopyala yapıştır" },
  { step: 2, icon: Search, label: "Analiz Et", desc: "AI içeriği 4 faktörle değerlendirir" },
  { step: 3, icon: Shield, label: "Skor Al", desc: "0-100 arası şeffaf güven skoru hesaplanır" },
  { step: 4, icon: CheckCircle, label: "Karar Ver", desc: "Engelle veya güvenli işaretle" },
  { step: 5, icon: Share2, label: "Paylaş", desc: "Sonucu kartla paylaş, dezenformasyonu durdur" },
];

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
          variant: "destructive",
        });
      },
    },
  });

  const handleAnalyze = () => {
    if (!text.trim()) return;
    analyzeMutation.mutate({ data: { text } });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-10 mt-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Hero */}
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

      {/* Input panel */}
      <div className="bg-card border border-border rounded-xl p-4 md:p-6 shadow-xl space-y-4 text-left">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Post metnini buraya yapıştırın... veya URL girin"
          className="min-h-[140px] text-lg resize-y bg-background border-border/50 focus:border-primary transition-colors"
          data-testid="input-post-text"
        />

        {/* Example buttons */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Hazır örnekler:</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {EXAMPLES.map((ex) => (
              <Button
                key={ex.label}
                variant="outline"
                size="sm"
                className="text-xs text-left justify-start h-auto py-2 px-3 whitespace-normal"
                onClick={() => setText(ex.text)}
                disabled={analyzeMutation.isPending}
                data-testid={`button-example-${ex.category.toLowerCase()}`}
              >
                {ex.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center justify-end pt-1 border-t border-border/50">
          <Button
            size="lg"
            className="w-full sm:w-auto min-w-[160px] font-semibold text-white shadow-lg shadow-primary/20"
            onClick={handleAnalyze}
            disabled={!text.trim() || analyzeMutation.isPending}
            data-testid="button-analyze"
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

      {/* How it works */}
      <div className="space-y-4 text-left" data-testid="section-how-it-works">
        <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Nasıl Çalışır?
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {HOW_IT_WORKS.map(({ step, icon: Icon, label, desc }) => (
            <div
              key={step}
              className="flex flex-col items-center text-center gap-2 p-3 rounded-lg bg-card border border-border"
              data-testid={`step-${step}`}
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-xs font-bold text-foreground">{label}</span>
              <span className="text-[11px] text-muted-foreground leading-snug">{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
