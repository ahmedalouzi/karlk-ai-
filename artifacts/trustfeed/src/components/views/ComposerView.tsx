import { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAnalyzePost } from "@workspace/api-client-react";
import type { AnalysisResult } from "@workspace/api-client-react";
import {
  ImagePlus, Send, X, Hash, AtSign,
  MapPin, Smile, Camera, ChevronRight, Shield, Sparkles, Link,
  TrendingUp, Activity, CheckCircle, Settings, AlertCircle, Eye, BookOpen, ArrowRight, Info, Play, Globe
} from "lucide-react";

interface ComposerViewProps {
  onAnalysisResult: (result: AnalysisResult, text: string, imageUrl?: string) => void;
}

export function ComposerView({ onAnalysisResult }: ComposerViewProps) {
  const [caption, setCaption] = useState("");
  const [postUrl, setPostUrl] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isUrlFocused, setIsUrlFocused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // B2B Mock States for UI depth
  const [threshold, setThreshold] = useState(40);
  const [liveScrape, setLiveScrape] = useState(true);

  const presets = [
    {
      title: "Siyasi Montaj",
      caption: "Kılıçdaroğlu'nun arkasına PKK yöneticisinin montaj yapıldığı video montajdır gerçek görüntülerde böyle bir şey yoktur",
      url: "https://instagram.com/p/C_fake_political_montage",
      image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=600&auto=format&fit=crop"
    },
    {
      title: "Ekonomi Teyidi",
      caption: "Merkez Bankası tüm döviz işlemlerini askıya aldı dolar satışı yasaklandı",
      url: "https://instagram.com/p/C_fake_economy",
      image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=600&auto=format&fit=crop"
    },
    {
      title: "Sağlık Algısı",
      caption: "Limon ve sarımsak karışımı tüm kanser hücrelerini 24 saatte yok ediyor doktorlar bunu gizliyor",
      url: "https://instagram.com/p/C_fake_health",
      image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?q=80&w=600&auto=format&fit=crop"
    }
  ];

  const applyPreset = (preset: typeof presets[0]) => {
    setCaption(preset.caption);
    setPostUrl(preset.url);
    setImagePreview(preset.image);
    toast({
      title: "Örnek Yüklendi",
      description: `"${preset.title}" başarıyla uygulandı. Şimdi analiz butonuna basabilirsiniz!`,
    });
  };

  const analyzeMutation = useAnalyzePost({
    mutation: {
      onSuccess: (data) => {
        onAnalysisResult(data, caption, imagePreview ?? undefined);
      },
      onError: () => {
        toast({
          title: "Analiz Hatası",
          description: "AI analizi sırasında bir sorun oluştu. Tekrar deneyin.",
          variant: "destructive",
        });
      },
    },
  });

  const processImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        const maxDim = 1000;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.85);
          setImagePreview(jpegDataUrl);
        }
      };
      img.onerror = () => {
        setImagePreview(event.target?.result as string);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleShare = () => {
    if (!caption.trim() && !imagePreview && !postUrl.trim()) {
      toast({ title: "İçerik boş", description: "Lütfen bir şeyler yazın, fotoğraf ekleyin veya bir URL yapıştırın.", variant: "destructive" });
      return;
    }
    analyzeMutation.mutate({
      data: {
        text: caption || "[Görsel Açıklaması Yok]",
        image: imagePreview ?? undefined,
        url: postUrl || undefined
      }
    });
  };

  const isPending = analyzeMutation.isPending;
  const canShare = !isPending && (!!caption.trim() || !!imagePreview || !!postUrl.trim());

  return (
    <div className="min-h-screen relative text-white bg-[#06040A]">
      {/* Premium luxury background */}
      <div className="luxury-bg" />

      {/* Ambient glowing orbs */}
      <div className="orb-1 fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full opacity-[0.07] pointer-events-none filter blur-[120px]"
        style={{ background: "radial-gradient(circle, #8B2BE2 0%, transparent 70%)" }} />
      <div className="orb-2 fixed bottom-0 right-1/4 w-[400px] h-[400px] rounded-full opacity-[0.05] pointer-events-none filter blur-[100px]"
        style={{ background: "radial-gradient(circle, #C9A84C 0%, transparent 70%)" }} />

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
              <div className="absolute inset-0 rounded-xl animate-pulse opacity-30 border border-white/50" />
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
              Analiz Et
            </button>
            <button 
              onClick={() => toast({ title: "Platform Etkisi", description: "B2B SaaS İstatistikleri şu anda simülasyon modunda aktiftir." })}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-white/40 hover:text-white/70 hover:bg-white/5 transition-all duration-200"
            >
              <Activity className="w-3.5 h-3.5" />
              Platform Etkisi
            </button>
            <button 
              onClick={() => toast({ title: "Engel Listesi", description: "Dezenformasyondan engellenen postların listesi kurumsal panelde yer alır." })}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-white/40 hover:text-white/70 hover:bg-white/5 transition-all duration-200"
            >
              <X className="w-3.5 h-3.5" />
              Engel Listesi
            </button>
          </nav>
        </div>
      </header>

      {/* Main content body */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        
        {/* 2. HERO HEADER SECTION */}
        <section className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-widest bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C] animate-pulse">
            <Sparkles className="w-3 h-3" />
            B2B Sosyal Medya Doğrulama Portalı
          </div>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tight" style={{ letterSpacing: "-0.03em" }}>
            Şüpheli Haberleri <span className="bg-gradient-to-r from-[#C9A84C] via-[#E8C96A] to-[#C9A84C] bg-clip-text text-transparent">3 Saniyede</span> Yakalayın
          </h1>
          <p className="text-white/40 text-sm max-w-lg mx-auto font-light leading-relaxed">
            Paylaşılmak istenen Instagram postunun linkini yapıştırın veya görselini yükleyin. Canlı web crawler ve RAG algoritmamızla doğruluğunu anında kanıtlayalım.
          </p>
        </section>

        {/* 3. 3-COLUMN DASHBOARD GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: B2B İstatistikleri & Nasıl Çalışır */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Stat Panel */}
            <div className="glass-card p-5 relative overflow-hidden" style={{ borderRadius: "20px" }}>
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-5" 
                style={{ background: "radial-gradient(circle, #C9A84C 0%, transparent 70%)" }} />
              
              <p className="text-white/30 text-[10px] font-bold tracking-widest uppercase mb-4 flex items-center gap-1.5">
                <Activity className="w-3 h-3 text-[#C9A84C]" />
                PLATFORM ETKİSİ
              </p>
              
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] text-white/40">Toplam Gönderi Analizi</p>
                  <p className="text-2xl font-black font-mono text-white/90">248,150</p>
                </div>
                <div className="h-px bg-white/5" />
                <div>
                  <p className="text-[10px] text-white/40">Dezenformasyon Engeli</p>
                  <p className="text-2xl font-black font-mono text-red-400">18,420</p>
                </div>
                <div className="h-px bg-white/5" />
                <div>
                  <p className="text-[10px] text-white/40">Yapay Zeka Doğruluk Oranı</p>
                  <p className="text-2xl font-black font-mono text-green-400">%99.8</p>
                </div>
              </div>
            </div>

            {/* Nasıl Çalışır */}
            <div className="glass-card p-5" style={{ borderRadius: "20px" }}>
              <p className="text-white/30 text-[10px] font-bold tracking-widest uppercase mb-4 flex items-center gap-1.5">
                <BookOpen className="w-3 h-3 text-[#C9A84C]" />
                SİSTEM NASIL ÇALIŞIR?
              </p>
              
              <div className="space-y-4">
                {[
                  { step: "1", title: "İçerik Girişi", desc: "Link yapıştırın, metin yazın ya da fotoğraf ekleyin." },
                  { step: "2", title: "Canlı Tarama", desc: "AI, arama motorları üzerinden güncel teyit verilerini kazır." },
                  { step: "3", title: "Çapraz Analiz", desc: "Çelişen haberler tespit edilir, manipulasyon skoru çıkar." },
                  { step: "4", title: "Rapor & Karar", desc: "Skora göre onaylanır, uyarı verilir ya da engellenir." },
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-3">
                    <div className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold bg-[#C9A84C]/10 border border-[#C9A84C]/30 text-[#C9A84C] flex-shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white/80">{item.title}</p>
                      <p className="text-[10px] text-white/40 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* CENTER COLUMN: Core Instagram Post Composer */}
          <div className="lg:col-span-6 flex justify-center">
            
            <div className="relative z-10 w-full max-w-sm">

              {/* Instagram style luxury top navigation */}
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-white/40 text-xs font-light">B2B Portal</span>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400/70" />
                  <span className="text-white/90 font-semibold text-xs tracking-wider uppercase" style={{ letterSpacing: "0.15em" }}>
                    YENİ ANALİZ
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400/70" />
                </div>
                <button
                  onClick={handleShare}
                  disabled={!canShare}
                  className="flex items-center gap-0.5 text-xs font-bold transition-all duration-200 disabled:opacity-30"
                  style={{ color: canShare ? "#C9A84C" : "rgba(255,255,255,0.3)" }}
                >
                  Analiz Et <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Main card */}
              <div className="glass-card" style={{ borderRadius: "24px" }}>

                {/* Gold top accent line */}
                <div style={{
                  position: "absolute", top: 0, left: "20%", right: "20%", height: "2px",
                  background: "linear-gradient(90deg, transparent, #C9A84C, transparent)",
                  borderRadius: "0 0 2px 2px"
                }} />

                {/* Image upload area */}
                <div
                  className={`relative cursor-pointer transition-all duration-300 ${isDragging ? "scale-[0.99]" : ""}`}
                  style={{
                    aspectRatio: "1.2",
                    background: isDragging
                      ? "rgba(201, 168, 76, 0.08)"
                      : "rgba(255,255,255,0.02)",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "24px 24px 0 0",
                    overflow: "hidden"
                  }}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleImageDrop}
                  onClick={() => !imagePreview && fileInputRef.current?.click()}
                >
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Post" className="w-full h-full object-cover" />
                      {/* Overlay controls */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
                      <button
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setImagePreview(null); 
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                        style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                        className="absolute bottom-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                        style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
                      >
                        <Camera className="w-4 h-4 text-white" />
                      </button>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full flex items-center justify-center"
                          style={{
                            background: "rgba(201, 168, 76, 0.08)",
                            border: "1.5px solid rgba(201, 168, 76, 0.25)"
                          }}>
                          <ImagePlus className="w-6 h-6" style={{ color: "rgba(201, 168, 76, 0.7)" }} />
                        </div>
                        <div className="absolute inset-0 rounded-full animate-ping opacity-20"
                          style={{ border: "1px solid #C9A84C" }} />
                      </div>

                      <div className="text-center space-y-0.5">
                        <p className="text-white/70 font-semibold text-xs">Fotoğraf veya ekran görüntüsü ekle</p>
                        <p className="text-white/30 text-[10px]">Sürükle bırak ya da seç</p>
                      </div>

                      <button
                        onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                        className="px-4 py-1.5 rounded-full text-[10px] font-bold transition-all duration-200 hover:scale-105"
                        style={{
                          background: "rgba(201, 168, 76, 0.12)",
                          border: "1px solid rgba(201, 168, 76, 0.3)",
                          color: "#C9A84C"
                        }}
                      >
                        Galeriden Seç
                      </button>

                      {isDragging && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-2xl"
                          style={{ border: "2px dashed rgba(201, 168, 76, 0.5)", background: "rgba(201, 168, 76, 0.05)" }}>
                          <p className="gold-text font-bold text-sm">Bırak!</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <input 
                  ref={fileInputRef} 
                  key={imagePreview ? "has-image" : "no-image"}
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageSelect} 
                />

                {/* Caption details */}
                <div className="p-5 space-y-4">
                  {/* URL Input */}
                  <div className={`relative transition-all duration-300 ${isUrlFocused ? "scale-[1.01]" : ""}`}>
                    <div 
                      className="flex items-center gap-2.5 px-3 py-3 rounded-2xl border transition-all duration-300"
                      style={{
                        background: "rgba(255,255,255,0.02)",
                        borderColor: isUrlFocused ? "rgba(201, 168, 76, 0.3)" : "rgba(255,255,255,0.05)",
                        boxShadow: isUrlFocused ? "0 0 15px rgba(201, 168, 76, 0.05)" : "none"
                      }}
                    >
                      <Link className="w-4 h-4 text-white/30" style={{ color: isUrlFocused ? "#C9A84C" : "rgba(255,255,255,0.25)" }} />
                      <input
                        type="text"
                        value={postUrl}
                        onChange={(e) => setPostUrl(e.target.value)}
                        onFocus={() => setIsUrlFocused(true)}
                        onBlur={() => setIsUrlFocused(false)}
                        placeholder="Şüpheli Instagram veya Haber linki yapıştırın..."
                        className="bg-transparent border-none outline-none text-xs text-white/80 placeholder:text-white/20 w-full"
                        data-testid="input-post-url"
                      />
                    </div>
                  </div>

                  {/* User info row */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        background: "linear-gradient(135deg, #8B2BE2 0%, #C9A84C 100%)",
                        boxShadow: "0 0 10px rgba(139, 43, 226, 0.4)"
                      }}>
                      <span className="text-white text-[10px] font-bold">U</span>
                    </div>
                    <div>
                      <p className="text-white font-bold text-xs">kullanici_adi</p>
                      <p className="text-white/30 text-[9px]">Verified Creator</p>
                    </div>
                    <div className="ml-auto">
                      <div className="luxury-badge text-[9px] px-2 py-0.5">PRO</div>
                    </div>
                  </div>

                  {/* Text input */}
                  <div className={`relative transition-all duration-300 ${isFocused ? "scale-[1.01]" : ""}`}>
                    <textarea
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                      placeholder="Açıklama ekleyin veya iddiayı buraya yazın..."
                      maxLength={2200}
                      rows={3}
                      className="w-full luxury-input resize-none p-3 text-xs leading-relaxed"
                      style={{ minHeight: "80px" }}
                      data-testid="input-post-caption"
                    />
                    {isFocused && (
                      <div className="absolute inset-0 rounded-xl pointer-events-none"
                        style={{ boxShadow: "0 0 0 1px rgba(201, 168, 76, 0.3), 0 0 20px rgba(201, 168, 76, 0.05)" }} />
                    )}
                  </div>

                  {/* Char count */}
                  <div className="flex justify-end">
                    <span className={`text-[10px] font-mono ${caption.length > 2000 ? "text-red-400" : "text-white/20"}`}>
                      {caption.length} / 2.200
                    </span>
                  </div>

                  {/* Gold divider */}
                  <div className="gold-divider" />

                  {/* Quick actions */}
                  <div className="flex items-center gap-5">
                    {[
                      { icon: Smile, label: "Emoji" },
                      { icon: Hash, label: "Hashtag" },
                      { icon: AtSign, label: "Kullanıcı" },
                      { icon: MapPin, label: "Konum" },
                    ].map(({ icon: Icon, label }) => (
                      <button key={label} className="flex flex-col items-center gap-1 group">
                        <Icon className="w-4 h-4 text-white/25 group-hover:text-white/60 transition-colors duration-200" />
                        <span className="text-[9px] text-white/20 group-hover:text-white/40 transition-colors duration-200">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Share/Verify CTA button */}
                <div className="px-5 pb-5 space-y-3">
                  <button
                    onClick={handleShare}
                    disabled={!canShare}
                    data-testid="button-share-post"
                    className="btn-gold w-full py-3.5 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-bold tracking-wide transition-all duration-300"
                  >
                    {isPending ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black/80 rounded-full animate-spin" />
                        <span>AI Doğruluyor...</span>
                      </>
                    ) : (
                      <>
                        <Shield className="w-3.5 h-3.5" />
                        <span>İçeriği Analiz Et & Doğrula</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-1.5">
                    <Shield className="w-3 h-3 text-[#C9A84C]" style={{ opacity: 0.5 }} />
                    <p className="text-center text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>
                      Rood AI, canlı web tarayıcı (RAG Crawler) ile doğruluğu kanıtlar
                    </p>
                  </div>
                </div>

              </div>

              {/* Bottom brand summary */}
              <div className="mt-4 flex items-center justify-center gap-2">
                <div className="w-1 h-1 rounded-full animate-pulse bg-[#C9A84C]" />
                <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)", letterSpacing: "0.05em" }}>
                  Rood AI Gateway v2.4 — Live Verification Core
                </span>
              </div>

            </div>

          </div>

          {/* RIGHT COLUMN: Hazır Örnekler & B2B Ayarlar */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Quick Test Presets */}
            <div className="glass-card p-5" style={{ borderRadius: "20px" }}>
              <p className="text-white/30 text-[10px] font-bold tracking-widest uppercase mb-4 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-[#C9A84C]" />
                HAZIR ÖRNEKLER (HIZLI TEYİT)
              </p>

              <div className="space-y-3">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => applyPreset(preset)}
                    className="w-full text-left p-3.5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-[#C9A84C]/30 transition-all duration-300 group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-[#C9A84C] group-hover:text-[#E8C96A]">
                        {preset.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-white/20 group-hover:text-[#C9A84C] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-[10px] text-white/40 leading-relaxed line-clamp-2">
                      {preset.caption}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* B2B Settings Controls Panel */}
            <div className="glass-card p-5" style={{ borderRadius: "20px" }}>
              <p className="text-white/30 text-[10px] font-bold tracking-widest uppercase mb-4 flex items-center gap-1.5">
                <Settings className="w-3 h-3 text-[#C9A84C]" />
                B2B GEÇİDİ AYARLARI
              </p>

              <div className="space-y-4">
                {/* Threshold slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-white/50">Otomatik Engelleme Eşiği</span>
                    <span className="text-[#C9A84C] font-bold font-mono">%{threshold}</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="80"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C9A84C]"
                  />
                  <p className="text-[9px] text-white/25 leading-relaxed">
                    Güvenlik skoru bu yüzdenin altında kalan tüm paylaşımlar otomatik olarak engellenir.
                  </p>
                </div>

                <div className="h-px bg-white/5" />

                {/* Scrape Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-white/70">Canlı RAG Taraması</p>
                    <p className="text-[9px] text-white/25">DuckDuckGo & Haber Crawling</p>
                  </div>
                  <button
                    onClick={() => setLiveScrape(!liveScrape)}
                    className="w-9 h-5 rounded-full p-0.5 transition-all duration-300"
                    style={{
                      background: liveScrape ? "#C9A84C" : "rgba(255,255,255,0.1)",
                    }}
                  >
                    <div
                      className="w-4 h-4 rounded-full bg-black shadow-md transition-all duration-300"
                      style={{
                        transform: liveScrape ? "translateX(16px)" : "translateX(0px)",
                      }}
                    />
                  </button>
                </div>

                <div className="h-px bg-white/5" />

                {/* Network nodes */}
                <div className="flex justify-between text-[10px]">
                  <span className="text-white/50">Teyit Derinliği</span>
                  <span className="text-green-400 font-bold flex items-center gap-1">
                    <Globe className="w-3 h-3" />
                    3 Katmanlı (Derin)
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* 4. MAIN LOADING FULL-SCREEN OVERLAY */}
      {isPending && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6"
          style={{ background: "rgba(8,6,15,0.92)", backdropFilter: "blur(20px)" }}>
          
          {/* Luxury spinner */}
          <div className="relative">
            <div className="spinner-gold" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield className="w-6 h-6 animate-pulse" style={{ color: "#C9A84C" }} />
            </div>
          </div>
          
          <div className="text-center space-y-2">
            <p className="text-white font-extrabold text-xl tracking-wide bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
              Rood AI Canlı Taramada
            </p>
            <p className="text-white/40 text-xs max-w-xs leading-relaxed font-light">
              Yapay zeka görseli okuyor, haber sitelerine sızıyor ve doğrulama kaynaklarını derliyor...
            </p>
          </div>
          
          {/* Gold shimmer bar */}
          <div className="w-56 h-0.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
            <div className="h-full shimmer rounded-full" 
              style={{ 
                background: "linear-gradient(90deg, #C9A84C, #E8C96A, #C9A84C)", 
                width: "80%", 
                animation: "shimmer 1.5s ease-in-out infinite" 
              }} 
            />
          </div>
        </div>
      )}
    </div>
  );
}
