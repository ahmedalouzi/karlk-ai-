import { Button } from "@/components/ui/button";
import type { AnalysisResult } from "@workspace/api-client-react";
import {
  CheckCircle2, XCircle, AlertTriangle, ArrowLeft,
  Send, Edit3, Shield, Database, Brain, Flame, TrendingUp,
  Download, Share2, Sparkles, Lock, ArrowRight, Eye, RefreshCw, FileText, Settings
} from "lucide-react";
import { useState } from "react";
import { PrintReport } from "../PrintReport";
import { ShareCard } from "../ShareCard";

interface GateViewProps {
  result: AnalysisResult;
  postText: string;
  imageUrl?: string;
  onEdit: () => void;
  onPublish: () => void;
}

const SCORE_FACTORS = [
  { key: "sourceCredibility" as const, label: "Kaynak Çeşitliliği & Güvenilirlik", max: 35, icon: Database },
  { key: "emotionalManipulation" as const, label: "Medya Taraflılığı & Algı Analizi", max: 25, icon: Flame },
  { key: "claimVerifiability" as const, label: "Bilgi Tutarlılığı (Çapraz Konsensüs)", max: 25, icon: Brain },
  { key: "viralPattern" as const, label: "Yayılma & Manipülasyon Sinyalleri", max: 15, icon: TrendingUp },
];

type VerdictType = "approved" | "warning" | "blocked";

export function GateView({ result, postText, imageUrl, onEdit, onPublish }: GateViewProps) {
  const [showShare, setShowShare] = useState(false);

  const score = result.trustScore;

  const verdictType: VerdictType = (result.shouldBlock || score < 40)
    ? "blocked"
    : score >= 70
    ? "approved"
    : "warning";

  const verdictConfig = {
    approved: {
      label: "Onaylandı",
      sublabel: "İçerik yayınlanabilir",
      icon: CheckCircle2,
      color: "#22c55e",
      glow: "glow-green",
      gradient: "linear-gradient(135deg, rgba(34,197,94,0.12) 0%, rgba(34,197,94,0.03) 100%)",
      border: "rgba(34,197,94,0.2)",
      accent: "#22c55e",
      textColor: "#4ade80",
    },
    warning: {
      label: "Uyarı",
      sublabel: "İçerik şüpheli görünüyor",
      icon: AlertTriangle,
      color: "#eab308",
      glow: "glow-gold",
      gradient: "linear-gradient(135deg, rgba(234,179,8,0.12) 0%, rgba(234,179,8,0.03) 100%)",
      border: "rgba(234,179,8,0.2)",
      accent: "#eab308",
      textColor: "#facc15",
    },
    blocked: {
      label: "Engellendi",
      sublabel: "İçerik yayınlanamaz",
      icon: Lock,
      color: "#ef4444",
      glow: "glow-red",
      gradient: "linear-gradient(135deg, rgba(239,68,68,0.12) 0%, rgba(239,68,68,0.03) 100%)",
      border: "rgba(239,68,68,0.2)",
      accent: "#ef4444",
      textColor: "#f87171",
    },
  }[verdictType];

  const Icon = verdictConfig.icon;
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="min-h-screen relative text-white bg-[#06040A] pb-12">
      {/* Luxury background */}
      <div className="luxury-bg" />

      {/* Ambient glowing orbs */}
      <div className="orb-1 fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full opacity-[0.07] pointer-events-none filter blur-[120px]"
        style={{ background: `radial-gradient(circle, ${verdictConfig.color}88 0%, transparent 70%)` }} />

      {/* 1. TOP NAVBAR HEADER */}
      <header className="relative z-20 border-b border-white/5 backdrop-blur-md bg-black/20 sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center relative"
              style={{
                background: "linear-gradient(135deg, #8B2BE2 0%, #C9A84C 100%)",
                boxShadow: "0 0 15px rgba(139, 43, 226, 0.4)"
              }}>
              <Shield className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-xl animate-pulse opacity-30 border border-white/55" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-wider bg-gradient-to-r from-white via-white/90 to-[#C9A84C] bg-clip-text text-transparent">
                Rood AI
              </span>
              <span className="text-[9px] text-[#C9A84C] font-mono block tracking-widest uppercase">
                B2B AI GATEWAY
              </span>
            </div>
          </div>

          {/* Header Nav Actions */}
          <nav className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-white/90 shadow-lg">
              <Shield className="w-3.5 h-3.5 text-[#C9A84C]" />
              Karar Raporu
            </button>
            <button 
              onClick={onEdit}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-white/40 hover:text-white/70 hover:bg-white/5 transition-all duration-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Yeni Analiz Yap
            </button>
          </nav>
        </div>
      </header>

      {/* Main dashboard content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        
        {/* Back navigation link */}
        <button
          onClick={onEdit}
          className="inline-flex items-center gap-2 text-xs font-semibold text-white/40 hover:text-white/70 transition-colors duration-200 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Kontrol Paneline Geri Dön
        </button>

        {/* 2. DASHBOARD TITLE HEADER */}
        <section className="mb-10 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-white/5 border border-white/10 text-white/60">
            <Sparkles className="w-3 h-3 text-[#C9A84C]" />
            Gönderi Karar Raporu (Decision Report)
          </div>
          <h1 className="text-3xl lg:text-4xl font-black tracking-tight">
            Yapay Zeka Ağ Geçidi Analiz Bulguları
          </h1>
          <p className="text-white/40 text-xs font-light max-w-lg leading-relaxed">
            Aşağıdaki analiz, DuckDuckGo canlı web crawler ve çoklu-modlu GPT-4o RAG doğrulaması sonuçlarına göre üretilmiştir.
          </p>
        </section>

        {/* 3. 2-COLUMN DECISION ROOM GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Verdict Hero Gauge Circle & Decision Actions */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Verdict Hero Card */}
            <div
              className={`glass-card ${verdictConfig.glow} text-center relative overflow-hidden`}
              style={{
                background: verdictConfig.gradient,
                border: `1px solid ${verdictConfig.border}`,
                padding: "36px 24px"
              }}
            >
              <div style={{ position: "absolute", top: 0, left: "15%", right: "15%", height: "1.5px", background: `linear-gradient(90deg, transparent, ${verdictConfig.color}60, transparent)` }} />

              <div className="inline-flex items-center gap-1.5 mb-6 px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}>
                <Sparkles className="w-3 h-3 text-[#C9A84C]" />
                {result.category}
              </div>

              {/* Icon & Label */}
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{
                    background: `rgba(${verdictType === "approved" ? "34,197,94" : verdictType === "warning" ? "234,179,8" : "239,68,68"},0.12)`,
                    border: `1.5px solid ${verdictConfig.border}`,
                    boxShadow: `0 0 25px ${verdictConfig.color}30`
                  }}>
                  <Icon className="w-8 h-8" style={{ color: verdictConfig.textColor }} />
                </div>
              </div>

              <h2 className="font-extrabold text-3xl mb-1" style={{ color: verdictConfig.textColor }} data-testid="gate-verdict-label">
                {verdictConfig.label}
              </h2>
              <p className="text-xs mb-8" style={{ color: "rgba(255,255,255,0.35)" }}>{verdictConfig.sublabel}</p>

              {/* Gauge ring */}
              <div className="flex justify-center">
                <div className="relative">
                  <svg width="128" height="128" className="-rotate-90">
                    <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                    <circle
                      cx="64" cy="64" r={radius} fill="none"
                      stroke={verdictConfig.accent} strokeWidth="6"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${verdictConfig.accent}60)` }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-white text-3xl font-black font-mono">{score}</span>
                    <span className="text-[10px] font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>/ 100 Skor</span>
                  </div>
                </div>
              </div>
            </div>

            {/* B2B Action Control Card */}
            <div className="glass-card p-5 space-y-4" style={{ borderRadius: "20px" }}>
              <p className="text-white/30 text-[10px] font-bold tracking-widest uppercase mb-1 flex items-center gap-1.5">
                <Settings className="w-3 h-3 text-[#C9A84C]" />
                GEÇİT AKSİYONLARI (ACTIONS)
              </p>

              <div className="space-y-3">
                {verdictType === "approved" && (
                  <button onClick={onPublish} data-testid="gate-btn-publish"
                    className="btn-gold w-full py-3.5 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-bold tracking-wide transition-all">
                    <Send className="w-4 h-4" />
                    Gönderiyi Paylaş (Onayla)
                  </button>
                )}

                {verdictType === "warning" && (
                  <div className="space-y-2.5">
                    <button onClick={onPublish} data-testid="gate-btn-publish-anyway"
                      className="w-full py-3 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-bold transition-all hover:scale-[1.01]"
                      style={{ background: "rgba(234,179,8,0.12)", border: "1px solid rgba(234,179,8,0.3)", color: "#facc15" }}>
                      <AlertTriangle className="w-4 h-4" />
                      Yine de Paylaş (Risk Al)
                    </button>
                    <button onClick={onEdit} data-testid="gate-btn-edit"
                      className="w-full py-3 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-bold transition-all hover:scale-[1.01]"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)" }}>
                      <Edit3 className="w-4 h-4" />
                      Geri Dön & Düzenle
                    </button>
                  </div>
                )}

                {verdictType === "blocked" && (
                  <div className="space-y-3">
                    <div className="rounded-2xl p-4 text-center bg-red-500/10 border border-red-500/20">
                      <Lock className="w-5 h-5 mx-auto mb-1.5 text-red-400" />
                      <p className="text-xs font-bold text-red-400">Yayınlama Engellendi</p>
                      <p className="text-[10px] mt-0.5 text-red-400/40 leading-relaxed">Dezenformasyon eşiği ihlal edildiği için yayına izin verilmez.</p>
                    </div>
                    <button onClick={onEdit} data-testid="gate-btn-edit-blocked"
                      className="w-full py-3 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-bold transition-all hover:scale-[1.01]"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)" }}>
                      <Edit3 className="w-4 h-4" />
                      Gönderiyi Düzenle
                    </button>
                  </div>
                )}

                {/* Secondary options */}
                <div className="flex gap-2.5 pt-1.5">
                  <button onClick={() => window.print()} data-testid="gate-btn-download"
                    className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-all hover:bg-white/[0.08]"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.6)" }}>
                    <Download className="w-3.5 h-3.5" /> PDF Rapor
                  </button>
                  <button onClick={() => setShowShare(true)} data-testid="gate-btn-share-card"
                    className="flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-all hover:bg-white/[0.08]"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.6)" }}>
                    <Share2 className="w-3.5 h-3.5" /> Paylaş
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: AI Explanation & Verified Sources & Score Breakdowns */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* AI Explanation Card */}
            <div className="glass-card p-6 relative overflow-hidden" style={{ borderRadius: "20px" }}>
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-[0.03]" 
                style={{ background: "radial-gradient(circle, #C9A84C 0%, transparent 70%)" }} />
              
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#C9A84C]/10 border border-[#C9A84C]/20">
                  <Brain className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div>
                  <span className="text-white font-extrabold text-sm block">Yapay Zeka Analiz Bulguları</span>
                  <span className="text-[10px] text-white/30 font-light">Deep NLP & RAG Context Engine</span>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-white/70 bg-white/[0.01] border border-white/[0.03] p-4 rounded-2xl" data-testid="gate-explanation">
                {result.explanation}
              </p>
            </div>

            {/* Verified Sources / Kaynaklar & Referanslar */}
            {result.sources && result.sources.length > 0 && (
              <div className="glass-card p-6" style={{ borderRadius: "20px" }}>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#C9A84C]/10 border border-[#C9A84C]/20">
                    <Database className="w-4 h-4 text-[#C9A84C]" />
                  </div>
                  <div>
                    <span className="text-white font-extrabold text-sm block">Çapraz Doğrulama Kaynakları</span>
                    <span className="text-[10px] text-white/30 font-light">Canlı Taramayla Keşfedilen Kanıt Bağlantıları</span>
                  </div>
                </div>
                
                <div className="grid gap-2.5">
                  {result.sources.map((source, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-3 p-3.5 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.05] hover:border-[#C9A84C]/30 transition-all duration-300 cursor-pointer group" 
                      onClick={() => {
                        const url = source.startsWith("http") ? source : `https://www.google.com/search?q=${encodeURIComponent(source)}`;
                        window.open(url, "_blank");
                      }}
                    >
                      <div className="w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ background: "#C9A84C" }} />
                      <span className="text-xs text-white/60 font-mono break-all line-clamp-1 flex-grow group-hover:text-[#C9A84C] transition-colors duration-200">
                        {source}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-white/10 group-hover:text-[#C9A84C] group-hover:translate-x-0.5 transition-all duration-200 flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Score Breakdown Bars Card */}
            <div className="glass-card p-6" style={{ borderRadius: "20px" }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#C9A84C]/10 border border-[#C9A84C]/20">
                    <TrendingUp className="w-4 h-4 text-[#C9A84C]" />
                  </div>
                  <div>
                    <span className="text-white font-extrabold text-sm block">Şeffaf Puan Metrikleri</span>
                    <span className="text-[10px] text-white/30 font-light">4-Boyutlu Güvenlik Analizi</span>
                  </div>
                </div>
                <div className="luxury-badge text-[9px] px-2.5 py-0.5">ŞEFFAF HESAPLAMA</div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                {SCORE_FACTORS.map(({ key, label, max, icon: FIcon }) => {
                  const val = result.scoreBreakdown[key];
                  const pct = (val / max) * 100;
                  const barColor = pct >= 70 ? "#22c55e" : pct >= 40 ? "#eab308" : "#ef4444";
                  return (
                    <div key={key} className="space-y-2 p-3.5 rounded-xl border border-white/[0.03] bg-white/[0.01]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white/50">
                          <FIcon className="w-3.5 h-3.5 text-[#C9A84C]/70" />
                          <span className="text-xs font-semibold">{label}</span>
                        </div>
                        <span className="text-xs font-mono font-bold" style={{ color: "rgba(255,255,255,0.7)" }}>
                          {val}<span className="text-white/30 font-light">/{max}</span>
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden bg-white/5">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, background: barColor, boxShadow: `0 0 10px ${barColor}50` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Manipulation signals */}
            {result.manipulationSignals.length > 0 && (
              <div className="glass-card p-5 space-y-3" style={{ borderRadius: "20px", border: "1px solid rgba(239,68,68,0.25)", background: "linear-gradient(135deg, rgba(239,68,68,0.06) 0%, rgba(239,68,68,0.01) 100%)" }}>
                <div className="flex items-center gap-2 text-red-400">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-extrabold uppercase tracking-widest">
                    ⚠ Tespit Edilen Dezenformasyon Sinyalleri
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {result.manipulationSignals.map((s, i) => (
                    <span key={i} className="text-[10px] px-3 py-1 rounded-full font-bold border border-red-500/20 bg-red-500/10 text-red-300">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Original Post Preview Panel */}
            <div className="glass-card p-6" style={{ borderRadius: "20px" }}>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 border border-white/10">
                  <FileText className="w-4 h-4 text-white/50" />
                </div>
                <div>
                  <span className="text-white font-extrabold text-sm block">İncelenen Orijinal İddia</span>
                  <span className="text-[10px] text-white/30 font-light">Sisteme Yüklenen Ham Gönderi Verisi</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-5 p-4 rounded-xl border border-white/[0.03] bg-white/[0.01]">
                {imageUrl && (
                  <div className="w-full sm:w-28 h-28 rounded-lg overflow-hidden border border-white/5 flex-shrink-0 bg-black/40">
                    <img src={imageUrl} alt="Ham Gönderi Görseli" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-grow space-y-2">
                  <p className="text-[10px] text-[#C9A84C] font-mono tracking-wider uppercase font-bold">Gönderi Metni</p>
                  <p className="text-xs text-white/60 leading-relaxed italic">
                    "{postText || "[Açıklama Metni Bulunmamaktadır]"}"
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Brand Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 mt-12 pt-6 border-t border-white/5 flex items-center justify-between text-white/20 text-[10px]">
        <span>Rood AI Enterprise AI Moderation Portal v2.4</span>
        <div className="flex items-center gap-1">
          <Shield className="w-3 h-3 text-[#C9A84C]" style={{ opacity: 0.5 }} />
          <span>Dezenformasyona Karşı Çapraz Korunmaktadır</span>
        </div>
      </footer>

      {showShare && <ShareCard result={result} onClose={() => setShowShare(false)} />}
      <PrintReport result={result} postText={postText} />
    </div>
  );
}
