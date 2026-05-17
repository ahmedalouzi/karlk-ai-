import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, XCircle, ExternalLink, Shield, Share2, ArrowLeft, TriangleAlert } from "lucide-react";
import type { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { saveItem } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { ShareCard } from "../ShareCard";

interface ResultViewProps {
  result: AnalysisResult;
  postText: string;
  onNewAnalysis: () => void;
}

export function ResultView({ result, postText, onNewAnalysis }: ResultViewProps) {
  const { toast } = useToast();
  const [showShare, setShowShare] = useState(false);
  const [saved, setSaved] = useState(false);

  const getVerdictDetails = () => {
    switch (result.verdict) {
      case "DOĞRU": return { color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20", icon: CheckCircle2 };
      case "YANLIŞ": return { color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20", icon: XCircle };
      case "ŞÜPHELİ": return { color: "text-yellow-500", bg: "bg-yellow-500/10", border: "border-yellow-500/20", icon: AlertCircle };
    }
  };

  const details = getVerdictDetails();
  const Icon = details.icon;

  const handleSave = (blocked: boolean) => {
    saveItem({
      text: postText.slice(0, 100) + (postText.length > 100 ? "..." : ""),
      verdict: result.verdict,
      trustScore: result.trustScore,
      blocked
    });
    setSaved(true);
    toast({
      title: blocked ? "Engellendi" : "Güvenli İşaretlendi",
      description: "Sonuç engel listesine kaydedildi."
    });
  };

  // Circular progress math
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (result.trustScore / 100) * circumference;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onNewAnalysis} className="text-muted-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Yeni Analiz
        </Button>
        <Button variant="outline" onClick={() => setShowShare(true)}>
          <Share2 className="w-4 h-4 mr-2" />
          Paylaşılabilir Kart Oluştur
        </Button>
      </div>

      <div className="grid md:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          <Card className={`p-8 border-2 ${details.border} ${details.bg} flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden`}>
            <div className={`absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-${details.color.split('-')[1]}-500 to-transparent opacity-50`}></div>
            <Icon className={`w-20 h-20 ${details.color}`} />
            <h2 className={`text-5xl font-black tracking-tighter ${details.color}`}>
              {result.verdict}
            </h2>
            <Badge variant="outline" className="text-sm bg-background/50 backdrop-blur">
              Kategori: {result.category}
            </Badge>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-lg font-semibold flex items-center">
              <Shield className="w-5 h-5 mr-2 text-primary" />
              Yapay Zeka Analizi
            </h3>
            <p className="text-muted-foreground leading-relaxed text-lg">
              {result.explanation}
            </p>
          </Card>

          {result.manipulationSignals.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Tespit Edilen Manipülasyonlar</h3>
              <div className="flex flex-wrap gap-2">
                {result.manipulationSignals.map((signal, i) => (
                  <Badge key={i} variant="secondary" className="bg-red-500/10 text-red-400 border-red-500/20 py-1.5 px-3">
                    <TriangleAlert className="w-3.5 h-3.5 mr-1.5" />
                    {signal}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {result.sources.length > 0 && (
            <Card className="p-6 space-y-4 bg-muted/30">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Kaynaklar</h3>
              <ul className="space-y-2">
                {result.sources.map((source, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <ExternalLink className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground/80 break-all">{source}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="p-6 flex flex-col items-center justify-center space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider text-center">Güven Skoru</h3>
            <div className="relative flex items-center justify-center">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  className="text-muted stroke-current"
                  strokeWidth="8"
                  fill="transparent"
                  r={radius}
                  cx="64"
                  cy="64"
                />
                <circle
                  className={`${details.color} stroke-current transition-all duration-1000 ease-out`}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  fill="transparent"
                  r={radius}
                  cx="64"
                  cy="64"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{result.trustScore}</span>
                <span className="text-xs text-muted-foreground">/ 100</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-6 border-primary/20 bg-primary/5">
            <div className="space-y-2">
              <h3 className="font-semibold text-primary">Tavsiye</h3>
              <p className="text-sm text-muted-foreground">{result.recommendation}</p>
            </div>
            
            <div className="space-y-3 pt-4 border-t border-border">
              <h4 className="text-xs font-medium text-muted-foreground uppercase text-center">Bu gönderiyi ne yapalım?</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="destructive" 
                  className="w-full"
                  disabled={saved}
                  onClick={() => handleSave(true)}
                >
                  Engelle
                </Button>
                <Button 
                  variant="default" 
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  disabled={saved}
                  onClick={() => handleSave(false)}
                >
                  Güvenli
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {showShare && (
        <ShareCard 
          result={result} 
          onClose={() => setShowShare(false)} 
        />
      )}
    </div>
  );
}
