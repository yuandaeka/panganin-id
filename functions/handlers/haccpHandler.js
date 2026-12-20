// Panganify HACCP & Food Vision Analysis Handler
// Dual-Engine: DeepSeek Vision (deepseek-flash) Primary -> Gemini Vision (gemini-2.5-flash) Fallback.
// Keys read from SERVER-side env vars (DEEPSEEK_API_KEY / GEMINI_API_KEY).
import { computeDeterministicNutrition } from '../utils/nutritionReference.js';

const CATEGORY_RULES = {
  dapur: {
    label: 'foto dapur / area memasak (kompor, meja saji, talenan, wastafel dapur, peralatan masak)',
    mismatchHint: 'foto ini menunjukkan hal lain seperti ruang tamu, kamar, kantor, halaman, orang, atau benda non-dapur.',
    rejectMsg: 'Foto ini bukan dapur.',
  },
  bahan: {
    label: 'foto bahan baku pangan (sayur, daging, ayam, ikan, telur, buah, bumbu, tepung, bahan segar)',
    mismatchHint: 'foto ini bukan bahan baku pangan mentah.',
    rejectMsg: 'Foto ini bukan bahan baku pangan.',
  },
  penyimpanan: {
    label: 'foto ruang atau tempat penyimpanan makanan/bahan pangan (kulkas, chiller, freezer, rak gudang kering, lemari penyimpanan bahan, kontainer simpan)',
    mismatchHint: 'foto ini bukan area atau tempat penyimpanan pangan.',
    rejectMsg: 'Foto ini bukan tempat penyimpanan pangan.',
  },
  kemasan: {
    label: 'foto wadah/kemasan makanan matang (styrofoam, plastik, kertas box, botol, kotak bekal, tempat makan, gelas plastik, daun pembungkus)',
    mismatchHint: 'foto ini bukan wadah/kemasan makanan.',
    rejectMsg: 'Foto ini bukan kemasan makanan.',
  },
  makanan: {
    label: 'foto makanan matang, hidangan di piring/mangkuk, bekal, camilan, buah siap santap, atau minuman yang dapat dihitung nilai kalorinya',
    mismatchHint: 'foto ini bukan makanan atau minuman yang bisa dihitung kalorinya.',
    rejectMsg: 'Foto ini bukan makanan.',
  },
};

const buildPrompt = (tab, { ingredientInput = '', storageTemp = '', packagingMaterial = '', plasticCode = '', adjustedFoodItems = null, isBranded = false, language = 'id' } = {}) => {
  const isEn = language === 'en';
  const langRule = isEn
    ? 'IMPORTANT: Write ALL JSON text values (rejection, title, verdictTitle, verdictDesc, category, temp, packaging, cemaranFisik, cemaranKimia, cemaranMikrobiologi, detectedItems, adviceTitle, adviceText) in clear, concise ENGLISH.'
    : 'PENTING: Tulis SEMUA teks nilai JSON dalam Bahasa Indonesia yang jelas dan ringkas.';
  const rule = CATEGORY_RULES[tab] || CATEGORY_RULES.dapur;

  const tempContext = storageTemp
    ? `Pengguna mencatat suhu penyimpanan saat ini: "${storageTemp}". Gunakan data suhu ini untuk menilai kesesuaian zona aman suhu pangan.`
    : 'Pengguna tidak mengisi suhu; perkirakan kondisi suhu & kelembapan ruang penyimpanan berdasarkan visual foto (misal kulkas/chiller, freezer, atau suhu ruang kering).';

  const packagingContext = [
    packagingMaterial ? `Bahan kemasan yang diinput pengguna: "${packagingMaterial}".` : '',
    plasticCode ? `Kode logo plastik yang diinput pengguna: "${plasticCode}".` : '',
  ].filter(Boolean).join(' ');

  const adjustedFoodContext = Array.isArray(adjustedFoodItems) && adjustedFoodItems.length > 0
    ? `PENGGUNA SUDAH MENYESUAIKAN DAFTAR MAKANAN & BERAT GRAM SECARA MANUAL:\n${adjustedFoodItems
        .map((item) => `- ${item.name}: ${item.grams} gram`)
        .join('\n')}\nKembalikan array "foodItems" dengan nama dan grams PERSIS sesuai daftar pengguna di atas, lalu isi densitas gizi matang per 100 gram (kcalPer100g, proteinPer100g, carbsPer100g, fatPer100g, fiberPer100g, sugarPer100g) mengacu pada Tabel Komposisi Pangan Indonesia (TKPI Kemenkes RI) / USDA.`
    : 'Deteksi setiap komponen makanan matang yang terlihat di foto beserta estimasi berat wajar dalam gram (berat matang siap santap, contoh: Nasi Putih 150g, Ayam Goreng 85g, Sayur 70g, Kerupuk 10g) dan densitas gizi per 100 gram (kcalPer100g, proteinPer100g, carbsPer100g, fatPer100g, fiberPer100g, sugarPer100g) mengacu pada TKPI Kemenkes RI / USDA.';

  const analysisInstruction = {
    dapur: 'Audit kebersihan, tata letak, dan sanitasi dapur sesuai HACCP. Berikan skor 0-100, verdict, kategori, suhu lingkungan, material utama, dan rekomendasi perbaikan.',
    bahan: `Identifikasi kesegaran, kelayakan konsumsi, dan titik kritis bahaya (CCP) bahan pangan berdasarkan foto SERTA data terstruktur pengguna (Jenis Bahan, Warna, Tekstur, Bau, Suhu, Tempat, Lama Penyimpanan): "${ingredientInput}". Jika pengguna melaporkan tekstur berlendir/lembek tidak wajar, bau asam/menyengat, warna bercak/gelap, atau bahan berisiko tinggi (daging/ayam/ikan/susu) disimpan di suhu ruang terlalu lama, WAJIB turunkan skor (<60) dan berikan peringatan tegas. Berikan skor 0-100, verdict, kategori, saran suhu penyimpanan, batas waktu simpan, dan 3 jenis cemaran (fisik, kimia, mikrobiologi).${isBranded ? ' Bahan berlabel merek pabrikan (BPOM/HALAL) - nilai risiko lebih rendah.' : ''}`,
    penyimpanan: `Audit kebersihan, penataan (FIFO/pemisahan bahan mentah & matang), sirkulasi, dan kelayakan tempat penyimpanan pangan. ${tempContext} Berikan skor 0-100, verdict, kategori penyimpanan, suhu terukur/estimasi, batas kelayakan/status penataan, dan rekomendasi perbaikan.`,
    kemasan: `Uji keamanan bahan kemasan makanan matang (styrofoam, plastik, kertas, dll) terhadap makanan panas, minyak, dan risiko migrasi kimia. ${packagingContext || 'Identifikasi jenis bahan kemasan secara visual dari foto.'} Berikan skor 0-100, verdict, kategori keamanan kemasan, batas suhu aman, jenis kemasan/kode plastik, dan rekomendasi.`,
    makanan: `Analisis gizi dan estimasi kalori makanan pada foto. ${adjustedFoodContext} Hitung total kalori (Kkal), estimasi porsi total (gram/piring), protein (g), karbohidrat (g), lemak (g), serat (g), gula (g), skor keseimbangan gizi 0-100, verdict, dan saran nutrisi praktis.`,
  }[tab] || 'Analisis foto untuk audit keamanan pangan HACCP.';

  return `Anda adalah ahli audit HACCP (Hazard Analysis Critical Control Point) yang berpengalaman.
${langRule}

TUGAS: Analisis foto berikut.

LANGKAH 1 - VALIDASI KATEGORI (WAJIB, paling penting):
Pengguna memilih kategori "${tab}". Suatu foto dianggap VALID hanya jika foto tersebut dengan jelas menunjukkan ${rule.label}.
- Jika foto TIDAK menunjukkan hal itu (${rule.mismatchHint}), maka LANGKAH 2 TIDAK PERLU DILAKUKAN. Cukup kembalikan objek JSON dengan "valid": false dan jelaskan alasannya.
- Jika foto VALID, lanjut ke LANGKAH 2.

LANGKAH 2 - ANALISIS HACCP (hanya jika foto valid):
${analysisInstruction}

KEMBALIKAN HANYA SEBUAH OBJEK JSON (tanpa markdown, tanpa komentar) dengan struktur:
{
  "valid": true atau false,
  "rejection": "isi pesan penolakan jika valid=false, contoh: '${rule.rejectMsg} Mohon unggah foto ${tab} yang benar.'",
  "title": "judul singkat hasil analisis (jika valid)",
  "score": "angka/100 contoh: 72/100 (jika valid)",
  "verdictTitle": "judul vonis pendek (jika valid)",
  "verdictDesc": "penjelasan vonis 1-2 kalimat (jika valid)",
  "category": "kategori kontrol (jika valid)",
  "temp": "suhu/cara penyimpanan (jika valid)",
  "packaging": "jenis material / batas waktu (jika valid)",
  "cemaranFisik": "deskripsi bahaya benda asing, khusus tab bahan (jika valid)",
  "cemaranKimia": "deskripsi bahaya zat toksik, khusus tab bahan (jika valid)",
  "cemaranMikrobiologi": "deskripsi bahaya bakteri/patogen, khusus tab bahan (jika valid)",
  "calories": "estimasi total kalori contoh: '520 Kkal', khusus tab makanan (jika valid)",
  "servingSize": "estimasi porsi contoh: '1 Piring (~350g)', khusus tab makanan (jika valid)",
  "protein": "estimasi protein contoh: '28g', khusus tab makanan (jika valid)",
  "carbs": "estimasi karbohidrat contoh: '58g', khusus tab makanan (jika valid)",
  "fat": "estimasi lemak contoh: '16g', khusus tab makanan (jika valid)",
  "fiber": "estimasi serat contoh: '7g', khusus tab makanan (jika valid)",
  "sugar": "estimasi gula contoh: '6g', khusus tab makanan (jika valid)",
  "detectedItems": "daftar komponen makanan yang terlihat dipisahkan koma, khusus tab makanan (jika valid)",
  "foodItems": [
    {
      "name": "Nasi Putih",
      "grams": 150,
      "kcalPer100g": 130,
      "proteinPer100g": 2.7,
      "carbsPer100g": 28.2,
      "fatPer100g": 0.3,
      "fiberPer100g": 0.4,
      "sugarPer100g": 0.1
    }
  ],
  "adviceTitle": "judul rekomendasi (jika valid)",
  "adviceText": "rekomendasi tindakan praktis (jika valid)"
}`;
};

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```(?:json)?\s*|\s*```$/gi, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Format JSON respon AI tidak valid.');
  }
}

async function readServerKeys() {
  let deepseekKey = (process.env.DEEPSEEK_API_KEY || '').trim();
  let geminiKey = (process.env.GEMINI_API_KEY || '').trim();

  // Always prefer fresh .env on disk if present (prevents stale cached process.env in dev server)
  try {
    const fs = await import('fs');
    const path = await import('path');
    const cwd = process.cwd();
    const envPaths = [
      path.resolve(cwd, '.env'),
      path.resolve(cwd, 'functions/.env'),
      path.resolve(cwd, '../.env'),
    ];
    for (const p of envPaths) {
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, 'utf-8');
        content.split('\n').forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return;
          const [k, ...v] = trimmed.split('=');
          const keyName = k.trim();
          const val = v.join('=').trim().replace(/^["']|["']$/g, '');
          if (keyName === 'DEEPSEEK_API_KEY' && val) deepseekKey = val;
          if (keyName === 'GEMINI_API_KEY' && val) geminiKey = val;
        });
      }
    }
  } catch {
    /* ignore filesystem errors (e.g. serverless read-only) */
  }

  return { deepseekKey, geminiKey };
}

async function callDeepSeekVision({ deepseekKey, imageDataUrl, prompt, adjustedFoodItems, tab }) {
  const normalizedUrl = imageDataUrl.startsWith('data:image/')
    ? imageDataUrl
    : `data:image/jpeg;base64,${imageDataUrl}`;

  // 1) Primary multimodal vision call using deepseek-flash
  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${deepseekKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-flash',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: { url: normalizedUrl },
              },
            ],
          },
        ],
        temperature: 0.3,
        max_tokens: 4096,
        response_format: { type: 'json_object' },
      }),
    });

    const data = await response.json();
    if (!response.ok || data.error) {
      throw new Error(data.error?.message || `DeepSeek Vision HTTP ${response.status}`);
    }

    const raw = data.choices?.[0]?.message?.content;
    if (!raw) throw new Error('Respon DeepSeek Vision kosong.');
    return extractJsonObject(raw);
  } catch (visionErr) {
    // 2) Bonus: If user is recalculating adjusted food items + grams, deepseek-chat can compute exact nutrition from text!
    if (tab === 'makanan' && Array.isArray(adjustedFoodItems) && adjustedFoodItems.length > 0) {
      const textOnlyRes = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${deepseekKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            {
              role: 'user',
              content: `Foto makanan sudah tervalidasi (valid: true). Hitung ulang gizi berdasarkan daftar makanan & berat gram berikut:\n${prompt}`,
            },
          ],
          temperature: 0.25,
          max_tokens: 1500,
          response_format: { type: 'json_object' },
        }),
      });
      const textData = await textOnlyRes.json();
      if (textOnlyRes.ok && !textData.error) {
        const rawText = textData.choices?.[0]?.message?.content;
        if (rawText) return extractJsonObject(rawText);
      }
    }
    throw visionErr;
  }
}

async function callGeminiVision({ geminiKey, imageDataUrl, prompt }) {
  const mimeMatch = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const base64Data = imageDataUrl.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Data,
                },
              },
              { text: prompt },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(data.error?.message || `Gemini Vision HTTP ${response.status}`);
  }

  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error('Respon Gemini Vision kosong.');
  return extractJsonObject(raw);
}

export async function handleHaccp(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let body = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  } catch {
    res.status(400).json({ error: 'Invalid JSON body' });
    return;
  }

  const {
    imageDataUrl,
    tab = 'dapur',
    ingredientInput = '',
    storageTemp = '',
    packagingMaterial = '',
    plasticCode = '',
    adjustedFoodItems = null,
    isBranded = false,
    language = 'id',
  } = body;
  if (!imageDataUrl) {
    res.status(400).json({ error: 'imageDataUrl is required' });
    return;
  }

  const { deepseekKey, geminiKey } = await readServerKeys();

  if (!deepseekKey && !geminiKey) {
    res.status(400).json({
      error: 'DEEPSEEK_API_KEY atau GEMINI_API_KEY belum dikonfigurasi di server.',
    });
    return;
  }

  const prompt = buildPrompt(tab, {
    ingredientInput,
    storageTemp,
    packagingMaterial,
    plasticCode,
    adjustedFoodItems,
    isBranded,
    language,
  });

  try {
    let parsed = null;
    let usedProvider = '';
    const errors = [];

    // 1) Try DeepSeek Vision Primary (deepseek-flash)
    if (deepseekKey) {
      try {
        parsed = await callDeepSeekVision({
          deepseekKey,
          imageDataUrl,
          prompt,
          adjustedFoodItems,
          tab,
        });
        usedProvider = 'deepseek';
      } catch (dsErr) {
        console.warn('DeepSeek Vision failed, falling back to Gemini Vision:', dsErr.message);
        errors.push(`DeepSeek: ${dsErr.message}`);
      }
    }

    // 2) Automatic Fallback to Gemini Vision (gemini-2.5-flash)
    if (!parsed && geminiKey) {
      try {
        parsed = await callGeminiVision({
          geminiKey,
          imageDataUrl,
          prompt,
        });
        usedProvider = 'gemini';
      } catch (gmErr) {
        console.error('Gemini Vision fallback failed:', gmErr.message);
        errors.push(`Gemini: ${gmErr.message}`);
      }
    }

    if (!parsed) {
      throw new Error(errors.join(' | ') || 'Analisis gambar gagal di semua provider AI.');
    }

    // Validation rejected the category
    if (parsed.valid === false) {
      const reason = parsed.rejection || 'Foto tidak sesuai dengan kategori yang dipilih.';
      res.status(200).json({ ok: false, rejected: true, reason, provider: usedProvider });
      return;
    }

    const isMakananTab = tab === 'makanan';
    const isBahanTab = tab === 'bahan';

    // For 'makanan', enforce 100% deterministic TKPI Kemenkes RI per-100g math!
    let deterministic = null;
    if (isMakananTab) {
      const sourceItems =
        Array.isArray(adjustedFoodItems) && adjustedFoodItems.length > 0
          ? adjustedFoodItems.map((userItem, idx) => {
              const aiMatch =
                (Array.isArray(parsed.foodItems) &&
                  parsed.foodItems.find(
                    (f) =>
                      f &&
                      String(f.name || '').toLowerCase() ===
                        String(userItem.name || '').toLowerCase()
                  )) ||
                (Array.isArray(parsed.foodItems) ? parsed.foodItems[idx] : null) ||
                {};
              return {
                ...aiMatch,
                ...userItem,
                name: String(userItem.name).trim(),
                grams: Math.max(1, Math.round(Number(userItem.grams) || 50)),
              };
            })
          : Array.isArray(parsed.foodItems) && parsed.foodItems.length > 0
          ? parsed.foodItems
          : parsed.detectedItems
          ? String(parsed.detectedItems)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .map((name) => ({ name, grams: 100 }))
          : [];

      if (sourceItems.length > 0) {
        deterministic = computeDeterministicNutrition(sourceItems);
      }
    }

    const scoreNum = deterministic
      ? deterministic.scoreNum
      : parseInt(String(parsed.score).replace(/\D/g, ''), 10) || 70;
    const boxType = scoreNum >= 65 ? 'safe' : 'danger';

    res.status(200).json({
      ok: true,
      provider: usedProvider,
      analysis: {
        title: parsed.title || (
          isBahanTab ? 'Audit Bahan Pangan' :
          tab === 'penyimpanan' ? 'Audit Penyimpanan Pangan' :
          tab === 'dapur' ? 'Audit Area Dapur' :
          isMakananTab ? 'Analisis Kalori & Gizi Makanan' :
          'Audit Kemasan Makanan Matang'
        ),
        boxType,
        boxTag: boxType === 'safe' ? 'CHECKED: AMAN (HACCP)' : 'PERINGATAN: BERISIKO',
        boxStyle: { top: '15%', left: '15%', width: '70%', height: '70%' },
        score: deterministic ? deterministic.scoreText : (parsed.score || `${scoreNum}/100`),
        scoreClass: boxType === 'safe'
          ? 'text-emerald-700 bg-emerald-50 border-emerald-100'
          : 'text-red-650 bg-red-50 border-red-100',
        verdictTitle: deterministic ? deterministic.verdictTitle : (parsed.verdictTitle || 'Analisis AI HACCP Selesai'),
        verdictDesc: deterministic ? deterministic.verdictDesc : (parsed.verdictDesc || 'Hasil analisis citra oleh AI.'),
        category: parsed.category || 'Analisis Citra AI',
        temp: parsed.temp || 'Data tidak tersedia',
        packaging: parsed.packaging || 'Data tidak tersedia',
        icon: boxType === 'safe' ? 'fa-solid fa-circle-check text-emerald-600' : 'fa-solid fa-triangle-exclamation text-red-650',
        iconBg: boxType === 'safe' ? 'bg-emerald-100' : 'bg-red-100',
        adviceClass: boxType === 'safe' ? 'bg-emerald-50 text-emerald-900 border border-emerald-100' : 'bg-red-50 text-red-900 border border-red-100',
        adviceTitle: deterministic ? deterministic.adviceTitle : (parsed.adviceTitle || 'Rekomendasi AI:'),
        adviceText: deterministic ? deterministic.adviceText : (parsed.adviceText || 'Segera lakukan tindakan koreksi sesuai standar HACCP.'),
        cemaranFisik: parsed.cemaranFisik || '',
        cemaranKimia: parsed.cemaranKimia || '',
        cemaranMikrobiologi: parsed.cemaranMikrobiologi || '',
        calories: deterministic ? deterministic.caloriesText : (parsed.calories || ''),
        servingSize: deterministic ? deterministic.servingSizeText : (parsed.servingSize || ''),
        protein: deterministic ? deterministic.proteinText : (parsed.protein || ''),
        carbs: deterministic ? deterministic.carbsText : (parsed.carbs || ''),
        fat: deterministic ? deterministic.fatText : (parsed.fat || ''),
        fiber: deterministic ? deterministic.fiberText : (parsed.fiber || ''),
        sugar: deterministic ? deterministic.sugarText : (parsed.sugar || ''),
        detectedItems: deterministic
          ? deterministic.enrichedItems.map((i) => `${i.name} (${i.grams}g)`).join(', ')
          : (parsed.detectedItems || ''),
        foodItems: deterministic ? deterministic.enrichedItems : [],
        brandedAdvice: isBranded ? '⚠️ BAHAN BERMERK: Periksa keutuhan segel kemasan pabrik dan masa kedaluwarsa pada label.' : '',
        isBahan: isBahanTab
      }
    });
  } catch (err) {
    console.error('Gemini Vision analysis failed:', err);
    res.status(502).json({ error: err.message || 'Analisis gambar gagal.' });
  }
}
