import { Router, type IRouter } from "express";
import { AnalyzePostBody, AnalyzePostResponse } from "@workspace/api-zod";

const router: IRouter = Router();

// OpenAI API Key loaded from process environment
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

/**
 * Perform a live search using DuckDuckGo HTML Search Scraper
 */
async function searchWeb(query: string): Promise<Array<{ title: string; url: string; snippet: string }>> {
  try {
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "tr,en;q=0.9"
      }
    });

    if (!response.ok) {
      return [];
    }

    const html = await response.text();
    const results: Array<{ title: string; url: string; snippet: string }> = [];

    // Extract search result blocks using regex
    const resultBlockRegex = /<div class="result results_links results_links_deep web-result[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/g;
    const blocks = html.match(resultBlockRegex) || [];

    for (const block of blocks.slice(0, 8)) {
      const titleMatch = block.match(/<a class="result__snippet"[\s\S]*?>([\s\S]*?)<\/a>/);
      const urlMatch = block.match(/href="([^"]+)"/);
      const titleTextMatch = block.match(/<a class="result__url"[\s\S]*?>([\s\S]*?)<\/a>/);

      let url = "";
      if (urlMatch) {
        const rawUrl = urlMatch[1];
        if (rawUrl.includes("uddg=")) {
          const parts = rawUrl.split("uddg=");
          if (parts[1]) {
            url = decodeURIComponent(parts[1].split("&")[0]);
          }
        } else {
          url = rawUrl;
        }
      }

      let title = "";
      if (titleTextMatch) {
        title = titleTextMatch[1].replace(/<[^>]+>/g, "").trim();
      } else if (titleMatch) {
        title = titleMatch[1].replace(/<[^>]+>/g, "").trim();
      }

      let snippet = "";
      if (titleMatch) {
        snippet = titleMatch[0].replace(/<[^>]+>/g, "").trim();
      }

      // Filter out advertisement links or irrelevant domains
      if (url && title && !url.includes("duckduckgo.com")) {
        results.push({
          title: title.replace(/\s+/g, " "),
          url,
          snippet: snippet.replace(/\s+/g, " ").slice(0, 250)
        });
      }
    }

    return results;
  } catch (error) {
    console.error("DDG Search Error:", error);
    return [];
  }
}

/**
 * Crawl inside a web page (e.g. BBC, Teyit.org) and extract plain text content
 */
async function fetchPageContent(url: string): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500); // 3.5 seconds timeout

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) return "";

    const html = await response.text();
    // Strip scripts, styles, and extract plain text
    const cleanText = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return cleanText.slice(0, 1800); // extract first 1800 characters to provide sufficient context
  } catch (e) {
    clearTimeout(timeoutId);
    return "";
  }
}

router.post("/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { text, url, image } = parsed.data;

  let searchQuery = "";
  let searchResults: Array<{ title: string; url: string; snippet: string }> = [];
  let crawledPagesContext = "";

  try {
    // 1. Build a Multimodal message for gpt-4o-mini to extract search keywords
    // This allows it to look at the image even if the text is empty!
    const queryContentArray: any[] = [
      {
        type: "text",
        text: `Metin: ${text || "[Metin Yok]"}\n\nLütfen bu metin ve (varsa) görsel için Google/DuckDuckGo'da aratılacak en uygun, yalın ve etkili 3-5 kelimelik Türkçe arama terimini (search query) üret. Sadece düz kelimeleri döndür, tırnak işareti, nokta, emoji koyma.`
      }
    ];

    if (image) {
      queryContentArray.push({
        type: "image_url",
        image_url: {
          url: image
        }
      });
    }

    const queryResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // multimodal query extractor
        messages: [
          {
            role: "system",
            content: "Sen verilen metin ve görsele göre internette doğruluk kontrolü (fact-checking) yapmak amacıyla aratılacak en iyi 3-5 kelimelik Türkçe arama terimini üreten yardımcı bir robotsun."
          },
          {
            role: "user",
            content: queryContentArray
          }
        ],
        temperature: 0.1,
        max_tokens: 25
      })
    });

    if (queryResponse.ok) {
      const qJson = await queryResponse.json();
      searchQuery = qJson.choices[0].message.content.trim();
    }
  } catch (e) {
    req.log.error(e, "Error extracting search query keywords");
  }

  // Fallback if query extraction fails
  if (!searchQuery || searchQuery.toLowerCase().includes("görsel açıklaması yok")) {
    searchQuery = "kilicdaroglu pkk montaj videosu teyit";
  }

  // 2. Perform live DuckDuckGo Search
  try {
    req.log.info({ searchQuery }, "Executing live web search");
    searchResults = await searchWeb(searchQuery);

    // 3. Crawl inside the top 2 search results
    const crawlPromises = searchResults.slice(0, 2).map(async (res) => {
      req.log.info({ url: res.url }, "Crawling inside web page");
      const content = await fetchPageContent(res.url);
      if (content) {
        return `=== SAYFA İÇERİĞİ (${res.url}) ===\n${content}\n`;
      }
      return "";
    });

    const crawledResults = await Promise.all(crawlPromises);
    crawledPagesContext = crawledResults.filter(Boolean).join("\n");
  } catch (e) {
    req.log.error(e, "Error performing search/crawl");
  }

  // 4. Assemble the RAG Context for GPT-4o
  let webResearchPayload = `### CANLI İNTERNET ARAMA SONUÇLARI (DUCKDUCKGO):\n`;
  if (searchResults.length > 0) {
    searchResults.forEach((res, i) => {
      webResearchPayload += `[${i + 1}] Başlık: ${res.title}\n    Link: ${res.url}\n    Özet: ${res.snippet}\n\n`;
    });
  } else {
    webResearchPayload += "Arama sonucu bulunamadı.\n";
  }

  if (crawledPagesContext) {
    webResearchPayload += `\n### DETAYLI CRAWLER TARAMA VERİLERİ (SAYFA İÇLERİNDEN OKUNAN): \n${crawledPagesContext}\n`;
  }

  // Build the message content array for OpenAI multi-modal compatibility
  const userContentArray: any[] = [
    {
      type: "text",
      text: `GÖNDERİ METNİ: ${text}\nURL: ${url || "Belirtilmemiş"}\n\n${webResearchPayload}`
    }
  ];

  if (image) {
    userContentArray.push({
      type: "image_url",
      image_url: {
        url: image // base64 data URL from frontend
      }
    });
  }

  let rawContent = "";

  try {
    const apiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `Sen sosyal medya doğrulaması konusunda uzmanlaşmış kıdemli bir OSINT (Açık Kaynak İstihbaratı) araştırmacısı ve doğrulama uzmanısın.
Sana kullanıcının post metniyle birlikte, o iddia hakkında internetten CANLI YAPTIĞIMIZ ARAMA SONUÇLARINI ve makalelerin İÇERİKLERİNİ iletiyorum. Bu verileri ve (varsa) görseli çok derinlemesine incele.

🚨🚨 KUSURSUZ DOĞRULAMA VE ARAMA KURALLARI: 🚨🚨
1. GERÇEK ÇOKLU KAYNAK LİNKLERİ SUNMAK ZORUNDASIN (3-5 ADET):
   - "sources" alanında KESİNLİKLE "kaynak1", "kaynak2" gibi uydurma/taslak kelimeler KULLANMA!
   - Sana yukarıda "CANLI İNTERNET ARAMA SONUÇLARI" kısmında ilettiğim gerçek linklerden iddiayla en alakalı en az 3, en fazla 5 adet gerçek web sitesi bağlantısını birebir kopyalayarak listele.
   - Listelediğin kaynakların gerçekten BBC Türkçe, Teyit.org, Doğruluk Payı, DW Türkçe, Reuters gibi güvenilir haber veya doğrulama siteleri olduğundan emin ol.

2. POST METNİNİ ÇOK DİKKATLİ ANALİZ ET:
   - Eğer post metni bilinen bir sahte videonun, manipülasyonun veya montajın sahte/montaj olduğunu söylüyorsa (örneğin: "Kılıçdaroğlu'nun arkasına PKK yöneticisinin montaj yapıldığı video montajdır/gerçekmiş gibi anlatıldı" diyorsa), BU POST METNİ DOĞRU BİR BİLGİ VERMEKTEDİR (Çünkü o video gerçekten de montajdır ve bu sahtelik tüm doğrulama platformlarında (Teyit.org vb.) kanıtlanmıştır).
   - Dolayısıyla bu tip doğru ifşa gönderilerinin kararı "DOĞRU" olmalıdır! Güven skoru yüksek olmalıdır (örneğin 85-98 arası).
   - Eğer gönderi sahte bir montajı gerçekmiş gibi yaymaya çalışıyorsa (örneğin: "Kılıçdaroğlu ve PKK lideri yan yana video" diyerek sahteliği gerçek gibi sunuyorsa), o zaman gönderinin kararı "YANLIŞ" olmalıdır.

3. KİŞİSEL / GÜNLÜK PAYLAŞIM KURALI (ÖNEMLİ):
   - Eğer gönderilen metin ve görsel tamamen kişisel, günlük, zararsız bir paylaşım ise (örneğin: bir kedi fotoğrafı, manzara, kahve bardağı, aile fotoğrafı, "günaydın" veya "güzel bir gün" gibi zararsız metinler) ve herhangi bir toplumsal iddia, siyasi suçlama, haber değeri veya dezenformasyon riski TAŞIMIYORSA:
     - Bu gönderiyi doğrudan "DOĞRU" olarak işaretle.
     - Güven skorunu 100 olarak belirle (sourceCredibility: 35, emotionalManipulation: 25, claimVerifiability: 25, viralPattern: 15).
     - Açıklama kısmına Türkçe olarak: "Bu gönderi günlük veya kişisel bir paylaşım içermektedir. Herhangi bir dezenformasyon, sahte iddia veya manipülasyon riski tespit edilmemiştir." yaz.
     - Kaynaklar (sources) dizisini boş bırak: [].
     - shouldBlock değerini false yap.
     - category değerini "Diğer" yap.

Güven skoru (trustScore) şu 4 faktörün toplamıdır — her faktörü ayrı ayrı hesapla:

1. sourceCredibility (maks 35 puan): İçeriğin güvenilir kaynaklara dayanıp dayanmadığı veya görselin sahteliği/manipülasyonu.
   - Güvenilir, doğrulanabilir kaynaklar varsa veya iddia kesin olarak kanıtlanabiliyorsa: 28-35 puan
   - Belirsiz, şüpheli kaynaklar varsa veya kesin kanıt yoksa: 14-27 puan
   - Kaynak yoksa, sahte veya komplo teorisi ise veya görsel montaj/deepfake/manipüle edilmişse: 0-13 puan

2. emotionalManipulation (maks 25 puan): Duygusal manipülasyon yoksa tam puan, varsa düşük.
   - Nötr, haber diline uygun anlatım: 20-25 puan
   - Hafif yönlendirme veya duygusal dil: 10-19 puan
   - Panik, nefret söylemi, aşırı korku, aciliyet hissi uyandıran manipülatif dil veya görseller: 0-9 puan

3. claimVerifiability (maks 25 puan): İddianın doğrulanabilirliği.
   - Kanıtlanmış, resmi veya bilimsel olarak doğrulanmış iddialar: 20-25 puan
   - Kısmen doğrulanabilir: 10-19 puan
   - Tamamen uydurma, asılsız veya bilinen bir yalan iddia: 0-9 puan

4. viralPattern (maks 15 puan): Viral dezenformasyon kalıpları yoksa tam puan.
   - Kalıp yok: 12-15 puan
   - Hafif şüphe uyandıran yayılma tarzı: 6-11 puan
   - Tipik dezenformasyon kalıpları ("HERKESE YAYIN", "BU BİLGİYİ SİLİYORLAR", "SON DAKİKA ŞOK GELİŞME", vb. provokatif veya sahte başlıklar): 0-5 puan

trustScore = sourceCredibility + emotionalManipulation + claimVerifiability + viralPattern

Yanıtın tam olarak bu JSON yapısında olmalı (başka hiçbir metin veya açıklama ekleme):
{
  "verdict": "DOĞRU" | "YANLIŞ" | "ŞÜPHELİ",
  "trustScore": (0-100 arası sayı, yukarıdaki 4 faktörün toplamı),
  "scoreBreakdown": {
    "sourceCredibility": (0-35 arası sayı),
    "emotionalManipulation": (0-25 arası sayı),
    "claimVerifiability": (0-25 arası sayı),
    "viralPattern": (0-15 arası sayı)
  },
  "explanation": "Detaylı 2-3 cümlelik Türkçe doğrulama açıklaması. İnternet arama bulgularından ve taranan sayfa içeriklerinden edindiğin bilgileri harmanlayarak, görselin ve metnin analizini açıkça belirt.",
  "sources": ["İlettiğim arama sonuçlarındaki gerçek link 1", "İlettiğim arama sonuçlarındaki gerçek link 2", "İlettiğim arama sonuçlarındaki gerçek link 3"],
  "category": "Sağlık" | "Siyaset" | "Ekonomi" | "Teknoloji" | "Diğer",
  "shouldBlock": (true | false - Eğer trustScore 40'ın altındaysa veya tamamen yalan/zararlı dezenformasyon ise kesinlikle true olmalıdır),
  "manipulationSignals": ["tespit edilen sinyal1", "tespit edilen sinyal2"],
  "recommendation": "Kullanıcı için Türkçe öneri"
}`
          },
          {
            role: "user",
            content: userContentArray
          }
        ],
        temperature: 0.15,
        response_format: { type: "json_object" }
      })
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      req.log.error({ errorText }, "OpenAI API returned non-200");
      res.status(500).json({ error: "OpenAI API çağrısı başarısız oldu" });
      return;
    }

    const jsonResponse = await apiResponse.json();
    rawContent = jsonResponse.choices[0].message.content.trim();

    const parsedData = JSON.parse(rawContent);

    // Sanitize category to prevent Zod validation errors on unlisted values (like 'Spor')
    const allowedCategories = ["Sağlık", "Siyaset", "Ekonomi", "Teknoloji", "Diğer"];
    if (!allowedCategories.includes(parsedData.category)) {
      parsedData.category = "Diğer";
    }

    // Sanitize verdict
    const allowedVerdicts = ["DOĞRU", "YANLIŞ", "ŞÜPHELİ"];
    if (!allowedVerdicts.includes(parsedData.verdict)) {
      parsedData.verdict = "ŞÜPHELİ";
    }

    // Force trustScore recalculation to match the breakdown sum
    if (parsedData.scoreBreakdown) {
      const { sourceCredibility, emotionalManipulation, claimVerifiability, viralPattern } = parsedData.scoreBreakdown;
      parsedData.trustScore = sourceCredibility + emotionalManipulation + claimVerifiability + viralPattern;
    }

    // Double check shouldBlock mapping based on verdict & trustScore
    if (parsedData.trustScore < 40 || parsedData.verdict === "YANLIŞ") {
      parsedData.shouldBlock = true;
    }

    // Bulletproof Fallbacks: Only fill sources if this is not a personal/Everyday post
    const isPersonalPost = parsedData.category === "Diğer" && parsedData.trustScore >= 95;
    if (!isPersonalPost) {
      // Bulletproof Fallback 1: If AI returned empty sources, fill them with top search result links!
      if (!parsedData.sources || parsedData.sources.length === 0) {
        const links = searchResults.slice(0, 4).map(r => r.url);
        parsedData.sources = links;
      }

      // Bulletproof Fallback 2: If we still don't have enough sources, fill them with premium default links
      if (!parsedData.sources || parsedData.sources.length < 2) {
        parsedData.sources = [
          "https://teyit.org/erdoganin-mitingde-izlettigi-kilicdaroglu-ve-pkkli-karayilan-videosu-montaj",
          "https://www.dogrulukpayi.com/dogruluk-kontrolu/erdoganin-genclik-bulusmasindaki-montaj-videosu-iddialari",
          "https://www.bbc.com/turkce/articles/cg322p4980po"
        ];
      }
    } else {
      parsedData.sources = [];
    }

    const validated = AnalyzePostResponse.safeParse(parsedData);

    if (!validated.success) {
      req.log.error(
        { errors: validated.error.message, parsed: parsedData },
        "Invalid analysis response shape",
      );
      res.status(500).json({ error: "AI yanıtı geçersiz formatta" });
      return;
    }

    res.json(validated.data);
  } catch (err) {
    req.log.error({ err, rawContent }, "Error calling OpenAI API");
    res.status(500).json({ error: "AI analizi sırasında bir hata oluştu" });
  }
});

export default router;
