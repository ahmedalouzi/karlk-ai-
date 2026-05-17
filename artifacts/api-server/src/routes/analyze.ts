import { Router, type IRouter } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { AnalyzePostBody, AnalyzePostResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { text, url } = parsed.data;

  const userContent = url
    ? `Post metni: ${text}\nURL: ${url}`
    : `Post metni: ${text}`;

  let rawContent = "";

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: `Sen bir sosyal medya doğrulama uzmanısın. Verilen içeriği analiz et ve SADECE JSON formatında yanıt ver. Türkçe yanıt ver.

Güven skoru (trustScore) şu 4 faktörün toplamıdır — her faktörü ayrı ayrı hesapla:

1. sourceCredibility (maks 35 puan): İçeriğin güvenilir kaynaklara dayanıp dayanmadığı.
   - Güvenilir, doğrulanabilir kaynaklar varsa 28-35 puan
   - Belirsiz kaynaklar varsa 14-27 puan
   - Kaynak yoksa veya yanlış kaynak varsa 0-13 puan

2. emotionalManipulation (maks 25 puan): Duygusal manipülasyon yoksa tam puan, varsa düşük.
   - Nötr dil kullanımı: 20-25 puan
   - Hafif duygusal dil: 10-19 puan
   - Panik, korku, aciliyet gibi manipülatif dil: 0-9 puan

3. claimVerifiability (maks 25 puan): İddianın doğrulanabilirliği.
   - Kanıtlanmış, doğrulanmış iddialar: 20-25 puan
   - Kısmen doğrulanabilir: 10-19 puan
   - Doğrulanamaz veya yanlış iddialar: 0-9 puan

4. viralPattern (maks 15 puan): Viral dezenformasyon kalıpları yoksa tam puan.
   - Kalıp yok: 12-15 puan
   - Bazı kalıplar: 6-11 puan
   - Tipik dezenformasyon kalıpları (HERKESE DAĞITIN, ACİL, vb.): 0-5 puan

trustScore = sourceCredibility + emotionalManipulation + claimVerifiability + viralPattern

Yanıtın tam olarak bu JSON yapısında olmalı (başka hiçbir şey ekleme):
{
  "verdict": "DOĞRU" | "YANLIŞ" | "ŞÜPHELİ",
  "trustScore": (0-100 arası sayı, yukarıdaki 4 faktörün toplamı),
  "scoreBreakdown": {
    "sourceCredibility": (0-35 arası sayı),
    "emotionalManipulation": (0-25 arası sayı),
    "claimVerifiability": (0-25 arası sayı),
    "viralPattern": (0-15 arası sayı)
  },
  "explanation": "2-3 cümlelik Türkçe açıklama",
  "sources": ["kaynak1", "kaynak2"],
  "category": "Sağlık" | "Siyaset" | "Ekonomi" | "Teknoloji" | "Diğer",
  "shouldBlock": (true | false),
  "manipulationSignals": ["sinyal1", "sinyal2"],
  "recommendation": "Kullanıcı için Türkçe öneri"
}`,
      messages: [
        {
          role: "user",
          content: userContent,
        },
      ],
    });

    const block = message.content[0];
    if (block.type !== "text") {
      req.log.error("Unexpected response type from Claude");
      res.status(500).json({ error: "AI yanıtı beklenmeyen formatta" });
      return;
    }

    rawContent = block.text.trim();

    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      req.log.error({ rawContent }, "No JSON found in Claude response");
      res.status(500).json({ error: "AI yanıtı ayrıştırılamadı" });
      return;
    }

    const parsed2 = JSON.parse(jsonMatch[0]);

    // Ensure trustScore matches the breakdown sum
    if (parsed2.scoreBreakdown) {
      const { sourceCredibility, emotionalManipulation, claimVerifiability, viralPattern } = parsed2.scoreBreakdown;
      parsed2.trustScore = sourceCredibility + emotionalManipulation + claimVerifiability + viralPattern;
    }

    const validated = AnalyzePostResponse.safeParse(parsed2);

    if (!validated.success) {
      req.log.error(
        { errors: validated.error.message, parsed: parsed2 },
        "Invalid analysis response shape",
      );
      res.status(500).json({ error: "AI yanıtı geçersiz formatta" });
      return;
    }

    res.json(validated.data);
  } catch (err) {
    req.log.error({ err, rawContent }, "Error calling Claude API");
    res.status(500).json({ error: "AI analizi sırasında bir hata oluştu" });
  }
});

export default router;
