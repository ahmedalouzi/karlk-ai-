import type { AnalysisResult } from "@workspace/api-client-react";

interface PrintReportProps {
  result: AnalysisResult;
  postText: string;
}

const SCORE_FACTORS = [
  { key: "sourceCredibility" as const, label: "Kaynak Çeşitliliği & Güvenilirlik", max: 35 },
  { key: "emotionalManipulation" as const, label: "Medya Taraflılığı & Algı Analizi", max: 25 },
  { key: "claimVerifiability" as const, label: "Bilgi Tutarlılığı (Çapraz Konsensüs)", max: 25 },
  { key: "viralPattern" as const, label: "Yayılma & Manipülasyon Sinyalleri", max: 15 },
];

function getVerdictColor(verdict: string) {
  switch (verdict) {
    case "DOĞRU": return "#16a34a";
    case "YANLIŞ": return "#dc2626";
    default: return "#ca8a04";
  }
}

export function PrintReport({ result, postText }: PrintReportProps) {
  const verdictColor = getVerdictColor(result.verdict);
  const timestamp = new Date().toLocaleString("tr-TR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="print-report hidden print:block">
      {/* Header */}
      <div className="print-header">
        <div className="print-logo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="m9 12 2 2 4-4"/>
          </svg>
          <span className="print-logo-text">Rood AI</span>
        </div>
        <div className="print-title">Doğrulama Raporu</div>
      </div>

      {/* Verdict hero */}
      <div className="print-verdict-box" style={{ borderColor: verdictColor }}>
        <div className="print-verdict-label">ANALİZ SONUCU</div>
        <div className="print-verdict" style={{ color: verdictColor }}>{result.verdict}</div>
        <div className="print-category">Kategori: {result.category}</div>
      </div>

      {/* Analyzed post */}
      <div className="print-section">
        <div className="print-section-title">Analiz Edilen İçerik</div>
        <div className="print-post-text">"{postText}"</div>
      </div>

      {/* Trust score + breakdown */}
      <div className="print-section">
        <div className="print-section-title">
          Güven Skoru: <span style={{ color: verdictColor }}>{result.trustScore} / 100</span>
        </div>
        <table className="print-table">
          <thead>
            <tr>
              <th>Faktör</th>
              <th>Puan</th>
              <th>Maksimum</th>
              <th>Oran</th>
            </tr>
          </thead>
          <tbody>
            {SCORE_FACTORS.map(({ key, label, max }) => {
              const value = result.scoreBreakdown[key];
              const pct = Math.round((value / max) * 100);
              return (
                <tr key={key}>
                  <td>{label}</td>
                  <td className="print-score-value">{value}</td>
                  <td className="print-score-max">{max}</td>
                  <td className="print-score-pct">%{pct}</td>
                </tr>
              );
            })}
            <tr className="print-table-total">
              <td>TOPLAM</td>
              <td className="print-score-value" style={{ color: verdictColor }}>{result.trustScore}</td>
              <td className="print-score-max">100</td>
              <td className="print-score-pct" style={{ color: verdictColor }}>%{result.trustScore}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Explanation */}
      <div className="print-section">
        <div className="print-section-title">Yapay Zeka Açıklaması</div>
        <div className="print-explanation">{result.explanation}</div>
      </div>

      {/* Recommendation */}
      <div className="print-section">
        <div className="print-section-title">Tavsiye</div>
        <div className="print-explanation">{result.recommendation}</div>
      </div>

      {/* Manipulation signals */}
      {result.manipulationSignals.length > 0 && (
        <div className="print-section">
          <div className="print-section-title">Tespit Edilen Manipülasyon Sinyalleri</div>
          <ul className="print-list">
            {result.manipulationSignals.map((signal: string, i: number) => (
              <li key={i}>{signal}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Sources */}
      {result.sources.length > 0 && (
        <div className="print-section">
          <div className="print-section-title">Kaynaklar</div>
          <ul className="print-list">
            {result.sources.map((source: string, i: number) => (
              <li key={i}>{source}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer */}
      <div className="print-footer">
        <div>Oluşturulma Tarihi: {timestamp}</div>
        <div className="print-footer-brand">Rood AI ile doğrulandı — rood.ai</div>
      </div>
    </div>
  );
}
