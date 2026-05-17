import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { getSavedItems } from "@/lib/storage";
import { ShieldCheck, TrendingDown, BarChart2, AlertTriangle } from "lucide-react";

export function ImpactView() {
  const items = useMemo(() => getSavedItems(), []);

  const blocked = items.filter((i) => i.blocked).length;
  const safe = items.filter((i) => !i.blocked).length;
  const total = items.length;

  const dogru = items.filter((i) => i.verdict === "DOĞRU").length;
  const yanlis = items.filter((i) => i.verdict === "YANLIŞ").length;
  const suphelI = items.filter((i) => i.verdict === "ŞÜPHELİ").length;

  const avgScore =
    total > 0
      ? Math.round(items.reduce((sum, i) => sum + i.trustScore, 0) / total)
      : 0;

  const verdictBars = [
    { label: "DOĞRU", count: dogru, color: "bg-green-500", textColor: "text-green-500" },
    { label: "YANLIŞ", count: yanlis, color: "bg-red-500", textColor: "text-red-500" },
    { label: "ŞÜPHELİ", count: suphelI, color: "bg-yellow-500", textColor: "text-yellow-500" },
  ];
  const maxCount = Math.max(dogru, yanlis, suphelI, 1);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Sosyal Etki</h1>
        <p className="text-muted-foreground">Dezenformasyonla mücadelenin somut yansıması</p>
      </div>

      {/* Main impact counter */}
      <Card
        className="p-8 text-center space-y-3 border-2 border-primary/20 bg-primary/5 relative overflow-hidden"
        data-testid="card-impact-main"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
        <ShieldCheck className="w-14 h-14 text-primary mx-auto" />
        <div className="text-6xl font-black text-primary" data-testid="text-blocked-count">
          {blocked}
        </div>
        <p className="text-lg font-semibold">
          sahte haber engellendi
        </p>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
          Her engellenen haber, yanlış bilginin yayılmasını önler.
          Topluluk güvenliğine katkı sağladığınız için teşekkürler.
        </p>
      </Card>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" data-testid="section-stats">
        <StatCard
          icon={BarChart2}
          label="Toplam Analiz"
          value={total}
          color="text-primary"
          testId="stat-total"
        />
        <StatCard
          icon={ShieldCheck}
          label="Engellenen"
          value={blocked}
          color="text-red-500"
          testId="stat-blocked"
        />
        <StatCard
          icon={TrendingDown}
          label="Güvenli"
          value={safe}
          color="text-green-500"
          testId="stat-safe"
        />
        <StatCard
          icon={AlertTriangle}
          label="Ort. Güven Skoru"
          value={total > 0 ? avgScore : "-"}
          color="text-yellow-500"
          testId="stat-avg-score"
          suffix={total > 0 ? "/100" : ""}
        />
      </div>

      {/* Bar chart */}
      <Card className="p-6 space-y-5" data-testid="card-verdict-chart">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
          Karar Dağılımı
        </h2>

        {total === 0 ? (
          <div className="py-10 text-center text-muted-foreground text-sm">
            Henüz hiç analiz yapılmadı. Dezenformasyonu tespit etmeye başlamak için bir post analiz edin.
          </div>
        ) : (
          <div className="space-y-5">
            {verdictBars.map(({ label, count, color, textColor }) => (
              <div key={label} className="space-y-1.5" data-testid={`bar-${label}`}>
                <div className="flex items-center justify-between text-sm">
                  <span className={`font-bold ${textColor}`}>{label}</span>
                  <span className="text-muted-foreground font-mono">
                    {count}{" "}
                    <span className="text-muted-foreground/60">
                      ({total > 0 ? Math.round((count / total) * 100) : 0}%)
                    </span>
                  </span>
                </div>
                <div className="h-7 w-full bg-muted rounded-lg overflow-hidden">
                  <div
                    className={`h-full ${color} rounded-lg transition-all duration-700 ease-out flex items-center justify-end pr-2`}
                    style={{ width: `${(count / maxCount) * 100}%`, minWidth: count > 0 ? "2.5rem" : "0" }}
                  >
                    {count > 0 && (
                      <span className="text-xs font-bold text-white">{count}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Message */}
      <Card className="p-6 border-border bg-card text-center space-y-2" data-testid="card-message">
        <p className="font-semibold text-foreground">
          Dezenformasyona karşı birlikte güçlüyüz
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          TrustFeed'in analiz ettiği her içerik, sosyal medyada yanlış bilginin yayılmasını
          önlemeye katkı sağlar. Şeffaf algoritmamız sayesinde kararlar kör bir kara kutu değil,
          4 faktörle ölçülen nesnel bir değerlendirmedir.
        </p>
      </Card>
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color: string;
  testId: string;
  suffix?: string;
}

function StatCard({ icon: Icon, label, value, color, testId, suffix = "" }: StatCardProps) {
  return (
    <Card className="p-5 flex flex-col items-center text-center space-y-2" data-testid={testId}>
      <Icon className={`w-6 h-6 ${color}`} />
      <div className={`text-3xl font-black ${color}`}>
        {value}{suffix}
      </div>
      <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
    </Card>
  );
}
