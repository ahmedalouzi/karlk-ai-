import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Shield, BarChart3, RefreshCw, Sparkles, Home } from "lucide-react";

interface SuccessViewProps {
  onNewPost: () => void;
}

interface FeedPost {
  id: number;
  user: string;
  avatar: string;
  caption: string;
  score: number;
  verdict: "approved" | "warning" | "blocked";
  time: string;
  likes: number;
  image?: string;
}

const MOCK_FEED: FeedPost[] = [
  { id: 1, user: "haber_dogrulayici", avatar: "https://i.pravatar.cc/40?img=10", caption: "Bu gece hava durumu gerçekten çok kötü, dikkatli olun! 🌧️", score: 91, verdict: "approved", time: "2 dk", likes: 234, image: "https://picsum.photos/seed/weather/400/400" },
  { id: 2, user: "teknoloji_haberleri", avatar: "https://i.pravatar.cc/40?img=11", caption: "YENİ ÇIKTI: iPhone 17 özellikleri sızdı! Apple bunu saklamaya çalışıyor!!!", score: 45, verdict: "warning", time: "5 dk", likes: 1203 },
  { id: 3, user: "saglik_merkezi", avatar: "https://i.pravatar.cc/40?img=12", caption: "Acil! Bu bitkiyi içerseniz kanseri %100 yeniyorsunuz! Doktorlar görmesini istemiyor!", score: 8, verdict: "blocked", time: "7 dk", likes: 0 },
  { id: 4, user: "spor_haberleri", avatar: "https://i.pravatar.cc/40?img=13", caption: "Galatasaray bu sezon şampiyonluğa çok yakın! Harika bir performans 🔥", score: 82, verdict: "approved", time: "12 dk", likes: 4521, image: "https://picsum.photos/seed/sports/400/400" },
  { id: 5, user: "ekonomi_takip", avatar: "https://i.pravatar.cc/40?img=14", caption: "FLAŞ: Dolar yarın 100 TL'ye çıkacak! Bankalara güvenmeyin paraları evinize kaldırın!", score: 12, verdict: "blocked", time: "18 dk", likes: 0 },
];

const STATS = { total: 1247, approved: 891, warning: 203, blocked: 153 };

export function SuccessView({ onNewPost }: SuccessViewProps) {
  const [animIn, setAnimIn] = useState(false);
  useEffect(() => { setTimeout(() => setAnimIn(true), 100); }, []);

  const verdictBadge = (v: FeedPost["verdict"]) => {
    if (v === "approved") return { icon: CheckCircle2, label: "Onaylı", color: "#4ade80", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.25)" };
    if (v === "warning") return { icon: AlertTriangle, label: "Uyarı", color: "#facc15", bg: "rgba(234,179,8,0.1)", border: "rgba(234,179,8,0.25)" };
    return { icon: XCircle, label: "Engellendi", color: "#f87171", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.25)" };
  };

  const scoreColor = (s: number) => s >= 70 ? "#4ade80" : s >= 40 ? "#facc15" : "#f87171";

  return (
    <div className="min-h-screen relative">
      <div className="luxury-bg" />
      <div className="orb-1 fixed top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle, #8B2BE2 0%, transparent 70%)" }} />
      <div className="orb-3 fixed bottom-1/3 right-1/4 w-64 h-64 rounded-full opacity-8 pointer-events-none"
        style={{ background: "radial-gradient(circle, #C9A84C 0%, transparent 70%)" }} />

      {/* Sticky header */}
      <div className="sticky top-0 z-20"
        style={{ background: "rgba(8,6,15,0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #8B2BE2, #C9A84C)" }}>
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-white font-bold text-sm">Rood AI</span>
              <span className="text-white/30 font-normal text-sm"></span>
            </div>
          </div>
          <button onClick={onNewPost}
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 hover:scale-105"
            style={{ background: "rgba(201,168,76,0.15)", border: "1px solid rgba(201,168,76,0.3)", color: "#C9A84C" }}>
            <Home className="w-3.5 h-3.5" />
            Yeni Post
          </button>
        </div>
      </div>

      <div className="relative z-10 max-w-md mx-auto px-4 pt-6 pb-12 space-y-5">

        {/* Success card */}
        <div
          className={`glass-card p-6 text-center transition-all duration-700 ${animIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.12) 0%, rgba(34,197,94,0.04) 100%)", border: "1px solid rgba(34,197,94,0.2)" }}>
          <div style={{ position: "absolute", top: 0, left: "20%", right: "20%", height: "1px", background: "linear-gradient(90deg, transparent, rgba(34,197,94,0.6), transparent)" }} />
          <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "rgba(34,197,94,0.15)", border: "2px solid rgba(34,197,94,0.3)", boxShadow: "0 0 24px rgba(34,197,94,0.2)" }}>
            <CheckCircle2 className="w-7 h-7" style={{ color: "#4ade80" }} />
          </div>
          <h2 className="text-white font-bold text-xl mb-1.5">Post Yayınlandı!</h2>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
            Rood AI onayından geçti ve platforma eklendi.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { label: "Tarandı", value: STATS.total, icon: BarChart3, color: "#C9A84C", bg: "rgba(201,168,76,0.08)" },
            { label: "Onaylı", value: STATS.approved, icon: CheckCircle2, color: "#4ade80", bg: "rgba(34,197,94,0.08)" },
            { label: "Uyarı", value: STATS.warning, icon: AlertTriangle, color: "#facc15", bg: "rgba(234,179,8,0.08)" },
            { label: "Engel", value: STATS.blocked, icon: XCircle, color: "#f87171", bg: "rgba(239,68,68,0.08)" },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="glass-card-inner p-3 text-center" style={{ background: bg }}>
              <Icon className="w-4 h-4 mx-auto mb-1" style={{ color }} />
              <div className="font-black text-base" style={{ color }}>{value.toLocaleString("tr")}</div>
              <div className="text-[10px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="glass-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.3)" }}>
              Platform Sağlık Skoru
            </span>
            <span className="text-xs font-mono gold-text font-bold">
              %{Math.round(((STATS.approved + STATS.warning * 0.5) / STATS.total) * 100)} Güvenli
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
            <div className="h-full flex rounded-full overflow-hidden">
              <div className="bg-green-500 transition-all duration-1000" style={{ width: `${(STATS.approved / STATS.total) * 100}%` }} />
              <div className="bg-yellow-500 transition-all duration-1000" style={{ width: `${(STATS.warning / STATS.total) * 100}%` }} />
              <div className="bg-red-500 transition-all duration-1000" style={{ width: `${(STATS.blocked / STATS.total) * 100}%` }} />
            </div>
          </div>
          <div className="flex justify-between text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>
            <span>✅ %{Math.round((STATS.approved / STATS.total) * 100)} onaylı</span>
            <span>⚠️ %{Math.round((STATS.warning / STATS.total) * 100)} uyarı</span>
            <span>❌ %{Math.round((STATS.blocked / STATS.total) * 100)} engel</span>
          </div>
        </div>

        {/* Feed */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" style={{ color: "#C9A84C" }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.4)" }}>
                Son Gönderiler
              </span>
            </div>
            <button className="flex items-center gap-1 text-xs transition-colors duration-200" style={{ color: "rgba(201,168,76,0.6)" }}>
              <RefreshCw className="w-3 h-3" /> Yenile
            </button>
          </div>

          {MOCK_FEED.map((post) => {
            const badge = verdictBadge(post.verdict);
            const BadgeIcon = badge.icon;
            return (
              <div key={post.id}
                className="glass-card overflow-hidden transition-all duration-300"
                style={{ opacity: post.verdict === "blocked" ? 0.65 : 1 }}>

                {post.image && post.verdict !== "blocked" && (
                  <img src={post.image} alt="" className="w-full h-36 object-cover" />
                )}

                {post.verdict === "blocked" && (
                  <div className="h-20 flex flex-col items-center justify-center"
                    style={{ background: "rgba(239,68,68,0.05)", borderBottom: "1px solid rgba(239,68,68,0.15)" }}>
                    <XCircle className="w-7 h-7 mb-1.5" style={{ color: "rgba(248,113,113,0.4)" }} />
                    <p className="text-xs font-medium" style={{ color: "rgba(248,113,113,0.5)" }}>İçerik Engellendi</p>
                  </div>
                )}

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={post.avatar} alt="" className="w-8 h-8 rounded-full" style={{ border: "2px solid rgba(255,255,255,0.1)" }} />
                      <div>
                        <p className="text-white font-semibold text-xs">@{post.user}</p>
                        <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>{post.time} önce</p>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold"
                      style={{ background: badge.bg, border: `1px solid ${badge.border}`, color: badge.color }}>
                      <BadgeIcon className="w-3 h-3" />
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed" style={{
                    color: post.verdict === "blocked" ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.75)",
                    textDecoration: post.verdict === "blocked" ? "line-through" : "none"
                  }}>
                    {post.caption}
                  </p>

                  <div className="gold-divider" />

                  <div className="flex items-center justify-between">
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
                      ❤️ {post.verdict === "blocked" ? "0" : post.likes.toLocaleString("tr")} beğeni
                    </span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: scoreColor(post.score) }} />
                      <span className="text-xs font-mono font-bold" style={{ color: scoreColor(post.score) }}>
                        {post.score}/100
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom brand */}
        <div className="flex items-center justify-center gap-2 pt-4">
          <Shield className="w-3.5 h-3.5" style={{ color: "rgba(201,168,76,0.4)" }} />
          <span className="text-xs" style={{ color: "rgba(255,255,255,0.15)", letterSpacing: "0.08em" }}>
            ROOD AI PLATFORM
          </span>
        </div>
      </div>
    </div>
  );
}
