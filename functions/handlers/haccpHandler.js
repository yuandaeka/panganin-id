// Panganify HACCP Image Analysis Handler
// Uses Gemini Vision API. Key read from SERVER-side env var (no VITE_ prefix).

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

const buildPrompt = (tab, { ingredientInput = '', storageTemp = '', packagingMaterial = '', plasticCode = '', adjustedFoodItems = null, isBranded = false } = {}) => {
  const rule = CATEGORY_RULES[tab] || CATEGORY_RULES.dapur;

  const tempContext = storageTemp
    ? `Pengguna mencatat suhu penyimpanan saat ini: "${storageTemp}". Gunakan data suhu ini untuk menilai kesesuaian zona aman suhu pangan.`
    : 'Pengguna tidak mengisi suhu; perkirakan kondisi suhu & kelembapan ruang penyimpanan berdasarkan visual foto (misal kulkas/chiller, freezer, atau suhu ruang kering).';

  const packagingContext = [
    packagingMaterial ? `Bahan kemasan yang diinput pengguna: "${packagingMaterial}".` : '',
    plasticCode ? `Kode logo plastik yang diinput pengguna: "${plasticCode}".` : '',
  ].filter(Boolean).join(' ');

  const adjustedFoodContext = Array.isArray(adjustedFoodItems) && adjustedFoodItems.length > 0
    ? `PENGGUNA SUDAH MENYESUAIKAN RINCIAN MAKANAN & BERAT GRAM SECARA MANUAL:\n${adjustedFoodItems
        .map((item) => `- ${item.name}: ${item.grams} gram`)
        .join('\n')}\nWAJIB gunakan daftar item dan berat gram persis di atas untuk menghitung ulang total kalori, protein, karbohidrat, lemak, serat, gula, dan mengembalikan array "foodItems" sesuai daftar yang disesuaikan pengguna dengan kalori per item yang akurat.`
    : 'Deteksi setiap komponen makanan yang terlihat di foto beserta perkiraan berat masing-masing dalam gram (contoh: Nasi Putih 150g, Kentang 80g, Ayam Goreng 90g) dan masukkan ke array "foodItems".';

  const analysisInstruction = {
    dapur: 'Audit kebersihan, tata letak, dan sanitasi dapur sesuai HACCP. Berikan skor 0-100, verdict, kategori, suhu lingkungan, material utama, dan rekomendasi perbaikan.',
    bahan: `Identifikasi kesegaran dan titik kritis bahaya (CCP) bahan pangan berdasarkan foto serta keterangan wajib pengguna (kondisi, tekstur, bau, lokasi simpan terakhir): "${ingredientInput}". Berikan skor 0-100, verdict, kategori, saran penyimpanan, batas waktu simpan, dan 3 jenis cemaran (fisik, kimia, mikrobiologi).${isBranded ? ' Bahan berlabel merek pabrikan (BPOM/HALAL) - nilai risiko lebih rendah.' : ''}`,
    penyimpanan: `Audit kebersihan, penataan (FIFO/pemisahan bahan mentah & matang), sirkulasi, dan kelayakan tempat penyimpanan pangan. ${tempContext} Berikan skor 0-100, verdict, kategori penyimpanan, suhu terukur/estimasi, batas kelayakan/status penataan, dan rekomendasi perbaikan.`,
    kemasan: `Uji keamanan bahan kemasan makanan matang (styrofoam, plastik, kertas, dll) terhadap makanan panas, minyak, dan risiko migrasi kimia. ${packagingContext || 'Identifikasi jenis bahan kemasan secara visual dari foto.'} Berikan skor 0-100, verdict, kategori keamanan kemasan, batas suhu aman, jenis kemasan/kode plastik, dan rekomendasi.`,
    makanan: `Analisis gizi dan estimasi kalori makanan pada foto. ${adjustedFoodContext} Hitung total kalori (Kkal), estimasi porsi total (gram/piring), protein (g), karbohidrat (g), lemak (g), serat (g), gula (g), skor keseimbangan gizi 0-100, verdict, dan saran nutrisi praktis.`,
  }[tab] || 'Analisis foto untuk audit keamanan pangan HACCP.';

  return `Anda adalah ahli audit HACCP (Hazard Analysis Critical Control Point) yang berpengalaman.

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
    { "name": "Nasi Putih", "grams": 150, "calories": 195 }
  ],
  "adviceTitle": "judul rekomendasi (jika valid)",
  "adviceText": "rekomendasi tindakan praktis (jika valid)"
}`;
};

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
  } = body;
  if (!imageDataUrl) {
    res.status(400).json({ error: 'imageDataUrl is required' });
    return;
  }

  let geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!geminiKey) {
    try {
      const fs = await import('fs');
      const path = await import('path');
      const cwd = process.cwd();
      const envPaths = [path.resolve(cwd, '.env'), path.resolve(cwd, 'functions/.env'), path.resolve(cwd, '../.env')];
      for (const p of envPaths) {
        if (fs.existsSync(p)) {
          const content = fs.readFileSync(p, 'utf-8');
          content.split('\n').forEach(line => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) return;
            const [k, ...v] = trimmed.split('=');
            if (k.trim() === 'GEMINI_API_KEY' && !geminiKey) {
              geminiKey = v.join('=').trim().replace(/^["']|["']$/g, '');
            }
          });
        }
      }
    } catch { /* ignore */ }
  }

  if (!geminiKey) {
    res.status(400).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    return;
  }

  const prompt = buildPrompt(tab, { ingredientInput, storageTemp, packagingMaterial, plasticCode, adjustedFoodItems, isBranded });

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: imageDataUrl.replace(/^data:image\/[a-zA-Z]+;base64,/, '')
                }
              },
              { text: prompt }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json'
        }
      })
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message || 'Koneksi Gemini ditolak.');
    }

    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) throw new Error('Format respon Gemini tidak valid.');

    const parsed = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, '').trim());

    // Validation rejected the category
    if (parsed.valid === false) {
      const reason = parsed.rejection || 'Foto tidak sesuai dengan kategori yang dipilih.';
      res.status(200).json({ ok: false, rejected: true, reason });
      return;
    }

    const scoreNum = parseInt(String(parsed.score).replace(/\D/g, ''), 10) || 70;
    const boxType = scoreNum >= 65 ? 'safe' : 'danger';
    const isBahanTab = tab === 'bahan';

    res.status(200).json({
      ok: true,
      analysis: {
        title: parsed.title || (
          isBahanTab ? 'Audit Bahan Pangan' :
          tab === 'penyimpanan' ? 'Audit Penyimpanan Pangan' :
          tab === 'dapur' ? 'Audit Area Dapur' :
          tab === 'makanan' ? 'Analisis Kalori & Gizi Makanan' :
          'Audit Kemasan Makanan Matang'
        ),
        boxType,
        boxTag: boxType === 'safe' ? 'CHECKED: AMAN (HACCP)' : 'PERINGATAN: BERISIKO',
        boxStyle: { top: '15%', left: '15%', width: '70%', height: '70%' },
        score: parsed.score || `${scoreNum}/100`,
        scoreClass: boxType === 'safe'
          ? 'text-emerald-700 bg-emerald-50 border-emerald-100'
          : 'text-red-650 bg-red-50 border-red-100',
        verdictTitle: parsed.verdictTitle || 'Analisis AI HACCP Selesai',
        verdictDesc: parsed.verdictDesc || 'Hasil analisis citra oleh Gemini AI.',
        category: parsed.category || 'Analisis Citra AI',
        temp: parsed.temp || 'Data tidak tersedia',
        packaging: parsed.packaging || 'Data tidak tersedia',
        icon: boxType === 'safe' ? 'fa-solid fa-circle-check text-emerald-600' : 'fa-solid fa-triangle-exclamation text-red-650',
        iconBg: boxType === 'safe' ? 'bg-emerald-100' : 'bg-red-100',
        adviceClass: boxType === 'safe' ? 'bg-emerald-50 text-emerald-900 border border-emerald-100' : 'bg-red-50 text-red-900 border border-red-100',
        adviceTitle: parsed.adviceTitle || 'Rekomendasi AI:',
        adviceText: parsed.adviceText || 'Segera lakukan tindakan koreksi sesuai standar HACCP.',
        cemaranFisik: parsed.cemaranFisik || '',
        cemaranKimia: parsed.cemaranKimia || '',
        cemaranMikrobiologi: parsed.cemaranMikrobiologi || '',
        calories: parsed.calories || '',
        servingSize: parsed.servingSize || '',
        protein: parsed.protein || '',
        carbs: parsed.carbs || '',
        fat: parsed.fat || '',
        fiber: parsed.fiber || '',
        sugar: parsed.sugar || '',
        detectedItems: parsed.detectedItems || '',
        foodItems: Array.isArray(parsed.foodItems)
          ? parsed.foodItems
              .filter((item) => item && item.name)
              .map((item) => ({
                name: String(item.name).trim(),
                grams: Math.max(1, Math.round(Number(item.grams) || 50)),
                calories: Math.max(0, Math.round(Number(item.calories) || 0)),
              }))
          : [],
        brandedAdvice: isBranded ? '⚠️ BAHAN BERMERK: Periksa keutuhan segel kemasan pabrik dan masa kedaluwarsa pada label.' : '',
        isBahan: isBahanTab
      }
    });
  } catch (err) {
    console.error('Gemini Vision analysis failed:', err);
    res.status(502).json({ error: err.message || 'Analisis gambar gagal.' });
  }
}
