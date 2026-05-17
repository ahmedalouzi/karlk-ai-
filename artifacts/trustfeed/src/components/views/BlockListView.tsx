import { useState, useEffect } from "react";
import { getSavedItems, deleteItem, clearItems, type SavedItem } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

export function BlockListView() {
  const [items, setItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    setItems(getSavedItems());
  }, []);

  const handleDelete = (id: number) => {
    deleteItem(id);
    setItems(getSavedItems());
  };

  const handleClear = () => {
    clearItems();
    setItems([]);
  };

  const getVerdictIcon = (verdict: string) => {
    switch (verdict) {
      case "DOĞRU": return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "YANLIŞ": return <XCircle className="w-4 h-4 text-red-500" />;
      case "ŞÜPHELİ": return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      default: return null;
    }
  };

  const getVerdictColor = (verdict: string) => {
    switch (verdict) {
      case "DOĞRU": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "YANLIŞ": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "ŞÜPHELİ": return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      default: return "";
    }
  };

  const total = items.length;
  const blocked = items.filter(i => i.blocked).length;
  const safe = total - blocked;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Engel Listesi</h1>
          <p className="text-muted-foreground mt-1">Kaydedilen analiz sonuçları</p>
        </div>
        
        {items.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleClear} className="text-destructive hover:bg-destructive/10">
            Tümünü Temizle
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <div className="text-2xl font-bold">{total}</div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Toplam Analiz</div>
        </Card>
        <Card className="p-4 text-center bg-red-500/5 border-red-500/20">
          <div className="text-2xl font-bold text-red-500">{blocked}</div>
          <div className="text-xs text-red-500/70 uppercase tracking-wider mt-1">Engellenen</div>
        </Card>
        <Card className="p-4 text-center bg-green-500/5 border-green-500/20">
          <div className="text-2xl font-bold text-green-500">{safe}</div>
          <div className="text-xs text-green-500/70 uppercase tracking-wider mt-1">Güvenli</div>
        </Card>
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center border-dashed text-muted-foreground flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <p className="text-lg">Henüz analiz yapılmadı</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <Card key={item.id} className="p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="flex-1 space-y-2">
                <p className="text-sm font-medium leading-relaxed">
                  "{item.text}"
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{format(new Date(item.date), "dd MMM yyyy, HH:mm", { locale: tr })}</span>
                  <span>•</span>
                  <span>Skor: {item.trustScore}/100</span>
                  {item.blocked && (
                    <>
                      <span>•</span>
                      <span className="text-red-400 font-medium">Engellendi</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-border pt-3 sm:pt-0">
                <Badge variant="outline" className={`${getVerdictColor(item.verdict)} flex items-center gap-1.5`}>
                  {getVerdictIcon(item.verdict)}
                  {item.verdict}
                </Badge>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-muted-foreground hover:text-destructive shrink-0"
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
