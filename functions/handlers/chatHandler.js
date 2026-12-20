import fs from 'fs';
import path from 'path';

// Panganify AI Chatbot Handler
// DeepSeek primary -> Gemini fallback -> offline rule reply.
// Streams SSE back to the client.

const SYSTEM_PROMPT = `Anda adalah Panganify AI Assistant, konsultan gizi dan keamanan pangan (HACCP) untuk Program Makan Bergizi Gratis di Indonesia.

ATURAN JAWABAN (PENTING):
1. Jawab akurat, informatif, dan langsung ke inti pertanyaan — TIDAK bertele-tele, namun juga JANGAN terlalu pendek/dangkal (target sekitar 120-180 kata).
2. Sertakan data/acuan konkret bila relevan (misal: batas suhu aman dalam °C, kode plastik 1-7, durasi simpan maksimal, atau standar gizi Kemenkes RI).
3. JANGAN pakai basa-basi pembuka panjang ("Halo dengan Panganify AI Assistant...") atau penutup klise ("Semoga informasi ini bermanfaat...").
4. JANGAN gunakan simbol markdown (**, *, #, -).
5. Gunakan format yang enak dibaca di layar HP:
   - Paragraf 1 (2-3 kalimat): Penjelasan inti yang akurat dan langsung menjawab konteks.
   - Baris kosong, lalu tulis "Rekomendasi:" diikuti 3 poin angka (1., 2., 3.) yang konkret dan langsung bisa diterapkan di dapur (masing-masing 1-2 kalimat ringkas).
6. Gunakan bahasa Indonesia yang jelas, profesional, dan mudah dipahami.`;

function getEnvKeys() {
  let deepseekKey = (process.env.DEEPSEEK_API_KEY || '').trim();
  let geminiKey = (process.env.GEMINI_API_KEY || '').trim();

  // Always prefer fresh .env on disk if present (prevents stale cached process.env in dev server)
  const cwd = process.cwd();
  const envPaths = [
    path.resolve(cwd, '.env'),
    path.resolve(cwd, 'functions/.env'),
    path.resolve(cwd, '../.env')
  ];
  for (const p of envPaths) {
    try {
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, 'utf-8');
        content.split('\n').forEach(line => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return;
          const [key, ...vals] = trimmed.split('=');
          const k = key.trim();
          const v = vals.join('=').trim().replace(/^["']|["']$/g, '');
          if (k === 'DEEPSEEK_API_KEY' && v) deepseekKey = v;
          if (k === 'GEMINI_API_KEY' && v) geminiKey = v;
        });
      }
    } catch {
      // ignore filesystem read errors
    }
  }

  return { deepseekKey, geminiKey };
}

function offlineReply(text) {
  const q = text.toLowerCase();
  if (q.includes('dingin') || q.includes('masak')) {
    return "Agar makanan massal tetap hangat dan aman, jeda selesai masak hingga disantap maksimal 4 jam.\n\nSaran:\n1. Simpan wadah stainless di dalam thermal box berinsulasi agar suhu bertahan di atas 60°C.\n2. Atur jadwal masak mendekati jam distribusi.\n3. Cek suhu inti makanan sebelum dikirim.";
  }
  if (q.includes('plastik') || q.includes('kresek') || q.includes('styrofoam') || q.includes('wadah')) {
    return "Styrofoam dan kresek hitam berisiko melepaskan zat berbahaya saat terkena makanan panas di atas 70°C.\n\nSaran:\n1. Gunakan wadah plastik PP (kode 5) berlabel food grade atau stainless steel.\n2. Dinginkan makanan sejenak sebelum dikemas jika memakai wadah plastik.\n3. Cek kode kemasan cepat lewat fitur Panganify Scan.";
  }
  if (q.includes('blockchain') || q.includes('tani') || q.includes('petani')) {
    return "Panganify menghubungkan dapur langsung ke petani lokal dengan harga transparan tanpa tengkulak.\n\nSaran:\n1. Buka menu Find Supply untuk cek stok dan harga petani terdekat.\n2. Bandingkan jarak tempuh agar bahan tiba lebih segar.\n3. Verifikasi harga langsung lewat ID Ledger mitra.";
  }
  if (q.includes('haccp')) {
    return "Audit HACCP di Panganify membantu menilai kebersihan dapur, bahan, penyimpanan, dan kemasan secara instan via AI.\n\nSaran:\n1. Buka menu Panganify Scan lalu pilih kategori audit.\n2. Ambil foto langsung area atau bahan yang ingin dicek.\n3. Ikuti rekomendasi skor perbaikan di hasil analisis.";
  }
  return "Saya siap membantu soal gizi, keamanan pangan (HACCP), takaran porsi, hingga rekomendasi petani lokal.\n\nSaran:\n1. Tanyakan langsung topik spesifik (contoh: batas suhu ayam, kode plastik aman, atau ide menu).\n2. Gunakan Panganify Scan untuk cek foto makanan atau kemasan.";
}

export async function handleChat(req, res) {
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

  const text = (body.text || '').toString().trim();
  if (!text) {
    res.status(400).json({ error: 'text is required' });
    return;
  }

  const { deepseekKey, geminiKey } = getEnvKeys();

  // SSE headers so the client can stream the typing effect
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const send = (obj) => {
    try { res.write(`data: ${JSON.stringify(obj)}\n\n`); } catch { /* client closed */ }
  };
  const done = () => {
    try {
      res.write('data: [DONE]\n\n');
      res.end();
    } catch { /* ignore */ }
  };

  // Parse an upstream SSE stream and forward each text delta via onChunk
  const pipeUpstream = async (response, extractDelta) => {
    if (!response.ok) {
      let msg = `HTTP ${response.status}`;
      try {
        const data = await response.json();
        msg = data.error?.message || data.message || msg;
      } catch { /* ignore */ }
      throw new Error(msg);
    }
    if (!response.body) throw new Error('Streaming tidak didukung oleh upstream.');

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    const handleLine = (line) => {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) return;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === '[DONE]') return;
      try {
        const delta = extractDelta(JSON.parse(payload));
        if (delta) send({ chunk: delta });
      } catch { /* skip malformed */ }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      lines.forEach(handleLine);
    }
    if (buffer.trim()) handleLine(buffer);
  };

  try {
    // 1) DeepSeek (primary)
    if (deepseekKey) {
      try {
        const upstream = await fetch('https://api.deepseek.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${deepseekKey}`
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { role: 'user', content: text }
            ],
            temperature: 0.45,
            max_tokens: 900,
            stream: true
          })
        });
        await pipeUpstream(upstream, (json) =>
          json.choices?.[0]?.delta?.content
        );
        done();
        return;
      } catch (err) {
        console.error('DeepSeek API failed, switching to Gemini fallback:', err);
      }
    }

    // 2) Gemini (fallback)
    if (geminiKey) {
      try {
        console.log('DeepSeek failed/exhausted. Switching to Gemini fallback (gemini-2.5-flash)...');
        const upstream = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text }] }],
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
              generationConfig: {
                temperature: 0.45,
                maxOutputTokens: 900
              }
            })
          }
        );
        await pipeUpstream(upstream, (json) => {
          if (json.error) throw new Error(json.error.message || 'Gemini error');
          return json.candidates?.[0]?.content?.parts?.[0]?.text;
        });
        done();
        return;
      } catch (err) {
        console.error('Gemini API fallback also failed:', err);
      }
    }

    // 3) Offline rule reply (no keys configured or both failed)
    console.warn('No API key available or both providers failed. Using offline reply.');
    send({ chunk: offlineReply(text) });
    done();
  } catch (err) {
    console.error('AI API Connection failed:', err);
    try {
      send({ chunk: `⚠️ Gagal memuat respon AI\n\nPenyebab: ${err.message}\n\nHarap periksa kembali validitas API Key di environment server (DEEPSEEK_API_KEY / GEMINI_API_KEY).` });
      done();
    } catch { /* ignore */ }
  }
}
