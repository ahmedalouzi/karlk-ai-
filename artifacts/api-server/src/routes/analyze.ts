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

Yanıtın tam olarak bu JSON yapısında olmalı (başka hiçbir şey ekleme):
{
  "verdict": "DOĞRU" | "YANLIŞ" | "ŞÜPHELİ",
  "trustScore": (0-100 arası sayı),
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
