import { ShieldCheck, X } from "lucide-react";
import type { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";
import { Button } from "./ui/button";

interface ShareCardProps {
  result: AnalysisResult;
  onClose: () => void;
}

export function ShareCard({ result, onClose }: ShareCardProps) {
  const getVerdictColor = () => {
    switch (result.verdict) {
      case "DOĞRU": return "text-[#22c55e]";
      case "YANLIŞ": return "text-[#ef4444]";
      case "ŞÜPHELİ": return "text-[#eab308]";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-sm">
        <Button 
          variant="secondary" 
          size="icon" 
          className="absolute -top-12 right-0 rounded-full"
          onClick={onClose}
        >
          <X className="w-5 h-5" />
        </Button>

        {/* The shareable element - forces light mode look for the image export feel */}
        <div className="bg-white text-black rounded-2xl overflow-hidden shadow-2xl">
          <div className="bg-[#111111] text-white p-4 flex items-center justify-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#8b5cf6]" />
            <span className="font-bold tracking-tight">TrustFeed</span>
          </div>
          
          <div className="p-8 space-y-6 text-center">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Yapay Zeka Analiz Sonucu
              </div>
              <h2 className={`text-4xl font-black tracking-tighter ${getVerdictColor()}`}>
                {result.verdict}
              </h2>
            </div>

            <div className="inline-flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 border-gray-100 bg-gray-50">
              <span className="text-3xl font-bold">{result.trustScore}</span>
              <span className="text-xs text-gray-500 font-medium">/ 100</span>
            </div>

            <p className="text-sm text-gray-700 font-medium leading-relaxed line-clamp-3">
              "{result.explanation.length > 100 ? result.explanation.slice(0, 100) + "..." : result.explanation}"
            </p>
          </div>

          <div className="bg-gray-100 p-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-t border-gray-200">
            trustfeed.app ile doğrulandı
          </div>
        </div>
        
        <p className="text-center text-white/50 text-sm mt-4">
          Ekran görüntüsü alarak paylaşabilirsiniz
        </p>
      </div>
    </div>
  );
}
