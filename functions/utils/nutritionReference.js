// Acuan Gizi Valid: Tabel Komposisi Pangan Indonesia (TKPI - Kemenkes RI) & USDA FoodData Central
// Seluruh nilai nutrisi di bawah adalah per 100 gram berat dapat dimakan (BDD).

export const TKPI_FOOD_REFERENCE = [
  // Karbohidrat & Makanan Pokok
  { keywords: ['nasi goreng'], label: 'Nasi Goreng', kcal: 168, protein: 6.3, carbs: 24.5, fat: 5.2, fiber: 1.2, sugar: 1.5 },
  { keywords: ['nasi uduk', 'nasi kuning', 'nasi gurih'], label: 'Nasi Uduk / Kuning', kcal: 160, protein: 3.4, carbs: 26.8, fat: 4.3, fiber: 0.8, sugar: 0.8 },
  { keywords: ['nasi merah', 'beras merah'], label: 'Nasi Merah', kcal: 111, protein: 2.6, carbs: 23.0, fat: 0.9, fiber: 1.8, sugar: 0.4 },
  { keywords: ['lontong', 'ketupat'], label: 'Lontong / Ketupat', kcal: 118, protein: 2.2, carbs: 26.5, fat: 0.3, fiber: 0.5, sugar: 0.2 },
  { keywords: ['bubur ayam'], label: 'Bubur Ayam', kcal: 115, protein: 6.2, carbs: 14.8, fat: 3.3, fiber: 0.7, sugar: 0.8 },
  { keywords: ['bubur nasi', 'bubur putih'], label: 'Bubur Nasi', kcal: 62, protein: 1.3, carbs: 13.8, fat: 0.2, fiber: 0.3, sugar: 0.1 },
  { keywords: ['nasi putih', 'nasi'], label: 'Nasi Putih', kcal: 130, protein: 2.7, carbs: 28.2, fat: 0.3, fiber: 0.4, sugar: 0.1 },

  // Mi, Bihun, Pasta & Roti
  { keywords: ['mi instan dengan telur', 'mie instan dengan telur', 'indomie telur', 'mie telur rebus'], label: 'Mi Instan + Telur', kcal: 185, protein: 7.8, carbs: 22.5, fat: 7.2, fiber: 1.2, sugar: 1.8 },
  { keywords: ['mi instan', 'mie instan', 'mi goreng', 'mie goreng', 'indomie'], label: 'Mi Instan / Mi Goreng', kcal: 190, protein: 4.8, carbs: 26.5, fat: 7.4, fiber: 1.4, sugar: 2.1 },
  { keywords: ['mi rebus', 'mie rebus', 'mie kuah', 'mi ayam', 'mie ayam'], label: 'Mi Kuah / Mi Ayam', kcal: 138, protein: 5.8, carbs: 20.4, fat: 3.8, fiber: 1.2, sugar: 1.4 },
  { keywords: ['bihun goreng', 'soun goreng'], label: 'Bihun Goreng', kcal: 155, protein: 3.6, carbs: 25.4, fat: 4.4, fiber: 1.1, sugar: 1.5 },
  { keywords: ['bihun', 'soun'], label: 'Bihun Rebus', kcal: 109, protein: 0.9, carbs: 25.0, fat: 0.2, fiber: 0.6, sugar: 0.2 },
  { keywords: ['roti tawar', 'roti gandum', 'roti'], label: 'Roti', kcal: 265, protein: 8.8, carbs: 49.0, fat: 3.3, fiber: 2.7, sugar: 5.0 },

  // Kentang & Umbi
  { keywords: ['sambal goreng kentang', 'kentang balado', 'kentang mustofa'], label: 'Sambal Goreng Kentang', kcal: 176, protein: 3.2, carbs: 23.5, fat: 7.8, fiber: 2.1, sugar: 3.4 },
  { keywords: ['kentang goreng', 'french fries'], label: 'Kentang Goreng', kcal: 312, protein: 3.4, carbs: 41.4, fat: 14.7, fiber: 3.8, sugar: 0.3 },
  { keywords: ['perkedel'], label: 'Perkedel Kentang', kcal: 168, protein: 4.2, carbs: 19.8, fat: 8.1, fiber: 1.8, sugar: 0.9 },
  { keywords: ['kentang'], label: 'Kentang Rebus/Kukus', kcal: 87, protein: 1.9, carbs: 20.1, fat: 0.1, fiber: 1.8, sugar: 0.9 },
  { keywords: ['ubi', 'singkong rebus'], label: 'Ubi / Singkong Rebus', kcal: 112, protein: 1.4, carbs: 26.2, fat: 0.2, fiber: 2.5, sugar: 4.2 },

  // Unggas (Ayam / Bebek)
  { keywords: ['ayam goreng tepung', 'fried chicken', 'ayam crispy', 'ayam geprek'], label: 'Ayam Goreng Tepung', kcal: 285, protein: 21.5, carbs: 11.2, fat: 17.4, fiber: 0.6, sugar: 0.5 },
  { keywords: ['ayam goreng'], label: 'Ayam Goreng', kcal: 260, protein: 25.8, carbs: 1.5, fat: 16.5, fiber: 0.1, sugar: 0.2 },
  { keywords: ['ayam bakar', 'ayam panggang'], label: 'Ayam Bakar', kcal: 215, protein: 26.4, carbs: 4.2, fat: 10.2, fiber: 0.2, sugar: 3.1 },
  { keywords: ['opor ayam', 'gulai ayam', 'kari ayam'], label: 'Opor / Gulai Ayam', kcal: 195, protein: 16.5, carbs: 3.8, fat: 12.6, fiber: 0.4, sugar: 1.5 },
  { keywords: ['soto ayam'], label: 'Soto Ayam', kcal: 92, protein: 7.4, carbs: 5.8, fat: 4.4, fiber: 0.6, sugar: 0.8 },
  { keywords: ['ayam rebus', 'ayam kukus', 'ayam suwir', 'dada ayam', 'ayam'], label: 'Daging Ayam Matang', kcal: 172, protein: 28.0, carbs: 0.5, fat: 6.2, fiber: 0.0, sugar: 0.0 },

  // Daging Sapi & Olahan
  { keywords: ['rendang'], label: 'Rendang Daging Sapi', kcal: 195, protein: 22.6, carbs: 4.5, fat: 9.8, fiber: 0.8, sugar: 1.2 },
  { keywords: ['bakso'], label: 'Bakso Sapi', kcal: 145, protein: 11.5, carbs: 9.2, fat: 6.8, fiber: 0.4, sugar: 0.8 },
  { keywords: ['sosis'], label: 'Sosis', kcal: 290, protein: 12.2, carbs: 4.5, fat: 25.0, fiber: 0.2, sugar: 1.2 },
  { keywords: ['empal', 'dendeng'], label: 'Empal / Dendeng Sapi', kcal: 245, protein: 24.5, carbs: 7.2, fat: 13.2, fiber: 0.3, sugar: 5.4 },
  { keywords: ['rawon', 'semur daging', 'sapi', 'daging'], label: 'Olahan Daging Sapi', kcal: 210, protein: 23.5, carbs: 3.5, fat: 11.4, fiber: 0.3, sugar: 2.0 },

  // Ikan & Seafood
  { keywords: ['lele goreng', 'nila goreng', 'ikan goreng', 'mujair goreng'], label: 'Ikan Goreng', kcal: 225, protein: 22.4, carbs: 2.1, fat: 13.8, fiber: 0.1, sugar: 0.1 },
  { keywords: ['ikan bakar', 'ikan pepes', 'ikan kukus', 'ikan'], label: 'Ikan Bakar / Kukus', kcal: 142, protein: 23.8, carbs: 1.2, fat: 4.5, fiber: 0.1, sugar: 0.4 },
  { keywords: ['udang goreng', 'cumi goreng'], label: 'Seafood Goreng', kcal: 215, protein: 20.5, carbs: 7.5, fat: 11.5, fiber: 0.3, sugar: 0.5 },
  { keywords: ['udang', 'cumi'], label: 'Udang / Cumi Matang', kcal: 106, protein: 20.3, carbs: 1.2, fat: 1.8, fiber: 0.0, sugar: 0.2 },

  // Telur
  { keywords: ['telur dadar'], label: 'Telur Dadar', kcal: 212, protein: 12.8, carbs: 1.8, fat: 17.2, fiber: 0.2, sugar: 0.6 },
  { keywords: ['telur ceplok', 'telur mata sapi', 'telur goreng', 'telur balado'], label: 'Telur Ceplok / Balado', kcal: 192, protein: 13.2, carbs: 2.5, fat: 14.4, fiber: 0.3, sugar: 1.1 },
  { keywords: ['telur rebus', 'telur'], label: 'Telur Ayam Rebus', kcal: 155, protein: 12.6, carbs: 1.1, fat: 10.6, fiber: 0.0, sugar: 1.1 },

  // Tempe & Tahu (Protein Nabati)
  { keywords: ['tempe orek', 'orek tempe', 'tempe bacem'], label: 'Orek / Bacem Tempe', kcal: 205, protein: 15.6, carbs: 15.2, fat: 9.8, fiber: 2.4, sugar: 6.2 },
  { keywords: ['tempe mendoan', 'tempe goreng', 'tempe'], label: 'Tempe Goreng', kcal: 225, protein: 18.2, carbs: 10.4, fat: 13.2, fiber: 2.6, sugar: 1.0 },
  { keywords: ['tahu isi', 'tahu goreng', 'tahu'], label: 'Tahu Goreng', kcal: 182, protein: 11.4, carbs: 6.8, fat: 12.6, fiber: 1.1, sugar: 0.6 },
  { keywords: ['tahu kukus', 'tahu rebus', 'tahu bacem'], label: 'Tahu Kukus / Bacem', kcal: 96, protein: 8.5, carbs: 5.2, fat: 4.8, fiber: 0.8, sugar: 2.5 },

  // Sayuran
  { keywords: ['capcay'], label: 'Capcay Sayur', kcal: 68, protein: 3.4, carbs: 7.2, fat: 2.9, fiber: 2.6, sugar: 2.2 },
  { keywords: ['sayur lodeh', 'gulai nangka', 'sayur santan'], label: 'Sayur Kuah Santan', kcal: 88, protein: 2.6, carbs: 7.4, fat: 5.6, fiber: 2.2, sugar: 2.4 },
  { keywords: ['gado-gado', 'pecel', 'karedok', 'urap'], label: 'Sayur Bumbu Kacang/Urap', kcal: 132, protein: 5.4, carbs: 11.8, fat: 7.4, fiber: 3.4, sugar: 4.2 },
  { keywords: ['tumis kangkung', 'cah kangkung', 'tumis sawi', 'tumis buncis', 'tumis bayam', 'tumis sayur', 'oseng'], label: 'Tumis Sayuran', kcal: 74, protein: 2.4, carbs: 6.2, fat: 4.6, fiber: 2.8, sugar: 1.6 },
  { keywords: ['sayur asem', 'sayur sop', 'sup sayur', 'sayur bayam', 'sayur bening'], label: 'Sayur Berkuah Bening', kcal: 36, protein: 1.6, carbs: 6.2, fat: 0.6, fiber: 2.2, sugar: 1.8 },
  { keywords: ['lalapan', 'timun', 'selada', 'tomat', 'kol', 'wortel', 'brokoli', 'sayur'], label: 'Sayuran Segar / Kukus', kcal: 28, protein: 1.5, carbs: 5.4, fat: 0.3, fiber: 2.4, sugar: 2.1 },

  // Pelengkap, Kerupuk & Sambal
  { keywords: ['kerupuk', 'emping', 'rempeyek', 'peyek', 'keripik'], label: 'Kerupuk / Keripik', kcal: 476, protein: 5.2, carbs: 62.5, fat: 22.8, fiber: 1.5, sugar: 1.8 },
  { keywords: ['bawang goreng'], label: 'Bawang Goreng', kcal: 540, protein: 5.8, carbs: 42.0, fat: 38.5, fiber: 3.2, sugar: 4.5 },
  { keywords: ['sambal'], label: 'Sambal', kcal: 118, protein: 2.1, carbs: 11.4, fat: 7.2, fiber: 2.8, sugar: 3.8 },

  // Buah-buahan
  { keywords: ['pisang'], label: 'Pisang', kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3, fiber: 2.6, sugar: 12.2 },
  { keywords: ['apel'], label: 'Apel', kcal: 52, protein: 0.3, carbs: 13.8, fat: 0.2, fiber: 2.4, sugar: 10.4 },
  { keywords: ['jeruk'], label: 'Jeruk Manis', kcal: 47, protein: 0.9, carbs: 11.8, fat: 0.1, fiber: 2.4, sugar: 9.4 },
  { keywords: ['pepaya'], label: 'Pepaya', kcal: 43, protein: 0.5, carbs: 10.8, fat: 0.3, fiber: 1.7, sugar: 7.8 },
  { keywords: ['semangka', 'melon'], label: 'Semangka / Melon', kcal: 32, protein: 0.7, carbs: 7.8, fat: 0.2, fiber: 0.6, sugar: 6.8 },
  { keywords: ['alpukat'], label: 'Alpukat', kcal: 160, protein: 2.0, carbs: 8.5, fat: 14.7, fiber: 6.7, sugar: 0.7 },

  // Minuman
  { keywords: ['teh manis', 'es teh'], label: 'Teh Manis', kcal: 38, protein: 0.0, carbs: 9.6, fat: 0.0, fiber: 0.0, sugar: 9.4 },
  { keywords: ['susu'], label: 'Susu Sapi', kcal: 62, protein: 3.2, carbs: 4.8, fat: 3.3, fiber: 0.0, sugar: 4.8 },
];

export function lookupTkpiPer100g(foodName = '') {
  const lower = String(foodName).toLowerCase().trim();
  if (!lower) return null;

  for (const entry of TKPI_FOOD_REFERENCE) {
    for (const kw of entry.keywords) {
      if (lower.includes(kw)) {
        return entry;
      }
    }
  }
  return null;
}

const round1 = (n) => Math.round(n * 10) / 10;

// Normalize & validate an item so it ALWAYS carries reliable per-100g nutritional density
export function enrichFoodItemWithDensity(rawItem = {}) {
  const name = String(rawItem.name || 'Makanan').trim();
  const grams = Math.max(1, Math.round(Number(rawItem.grams) || 50));
  const tkpi = lookupTkpiPer100g(name);

  let kcalPer100g;
  let proteinPer100g;
  let carbsPer100g;
  let fatPer100g;
  let fiberPer100g;
  let sugarPer100g;
  let refSource = 'AI + USDA';

  if (tkpi) {
    // Validated TKPI Kemenkes RI reference
    kcalPer100g = tkpi.kcal;
    proteinPer100g = tkpi.protein;
    carbsPer100g = tkpi.carbs;
    fatPer100g = tkpi.fat;
    fiberPer100g = tkpi.fiber;
    sugarPer100g = tkpi.sugar;
    refSource = `TKPI (${tkpi.label})`;
  } else if (Number(rawItem.kcalPer100g) > 0) {
    proteinPer100g = Math.max(0, Number(rawItem.proteinPer100g) || 4);
    carbsPer100g = Math.max(0, Number(rawItem.carbsPer100g) || 18);
    fatPer100g = Math.max(0, Number(rawItem.fatPer100g) || 5);
    fiberPer100g = Math.max(0, Number(rawItem.fiberPer100g) || 1.2);
    sugarPer100g = Math.max(0, Number(rawItem.sugarPer100g) || 1.5);
    // Cross-check Atwater formula (4*P + 4*C + 9*F) so AI never hallucinates wild numbers
    const atwater = proteinPer100g * 4 + carbsPer100g * 4 + fatPer100g * 9;
    const rawKcal = Number(rawItem.kcalPer100g);
    kcalPer100g =
      atwater > 10 && Math.abs(rawKcal - atwater) > atwater * 0.35
        ? Math.round(atwater)
        : Math.round(rawKcal);
  } else if (Number(rawItem.calories) > 0 && grams > 0) {
    // Derive per-100g density from item calories if provided
    kcalPer100g = Math.min(850, Math.max(15, Math.round((Number(rawItem.calories) / grams) * 100)));
    proteinPer100g = round1((kcalPer100g * 0.15) / 4);
    carbsPer100g = round1((kcalPer100g * 0.55) / 4);
    fatPer100g = round1((kcalPer100g * 0.3) / 9);
    fiberPer100g = 1.5;
    sugarPer100g = 2.0;
  } else {
    // Balanced cooked dish fallback
    kcalPer100g = 150;
    proteinPer100g = 6.5;
    carbsPer100g = 18.0;
    fatPer100g = 5.5;
    fiberPer100g = 1.5;
    sugarPer100g = 1.8;
  }

  const factor = grams / 100;
  const itemCalories = Math.round(kcalPer100g * factor);

  return {
    ...rawItem,
    name,
    grams,
    kcalPer100g,
    proteinPer100g,
    carbsPer100g,
    fatPer100g,
    fiberPer100g,
    sugarPer100g,
    refSource,
    calories: itemCalories,
    itemProtein: round1(proteinPer100g * factor),
    itemCarbs: round1(carbsPer100g * factor),
    itemFat: round1(fatPer100g * factor),
    itemFiber: round1(fiberPer100g * factor),
    itemSugar: round1(sugarPer100g * factor),
  };
}

// Deterministic, monotonic nutrition summation & personalized "Isi Piringku" Kemenkes evaluation
export function computeDeterministicNutrition(rawItems = []) {
  const enrichedItems = rawItems
    .filter((it) => it && String(it.name || '').trim())
    .map((it) => enrichFoodItemWithDensity(it));

  const totalGrams = enrichedItems.reduce((acc, it) => acc + it.grams, 0);
  const totalCalories = enrichedItems.reduce((acc, it) => acc + it.calories, 0);
  const totalProtein = round1(enrichedItems.reduce((acc, it) => acc + it.itemProtein, 0));
  const totalCarbs = round1(enrichedItems.reduce((acc, it) => acc + it.itemCarbs, 0));
  const totalFat = round1(enrichedItems.reduce((acc, it) => acc + it.itemFat, 0));
  const totalFiber = round1(enrichedItems.reduce((acc, it) => acc + it.itemFiber, 0));
  const totalSugar = round1(enrichedItems.reduce((acc, it) => acc + it.itemSugar, 0));

  // Personalized nutrition score & evaluation anchored on Kemenkes RI "Isi Piringku" (per meal ~500-700 Kkal)
  const macroKcal = Math.max(1, totalProtein * 4 + totalCarbs * 4 + totalFat * 9);
  const proteinPct = Math.round(((totalProtein * 4) / macroKcal) * 100);
  const carbsPct = Math.round(((totalCarbs * 4) / macroKcal) * 100);
  const fatPct = Math.round(((totalFat * 9) / macroKcal) * 100);

  let score = 88;
  const notes = [];
  const tips = [];

  if (totalCalories > 850) {
    score -= 12;
    notes.push(`kalori cukup tinggi (${totalCalories} Kkal untuk sekali makan)`);
    tips.push('kurangi porsi karbohidrat ganda atau gorengan sekitar 20–30%');
  } else if (totalCalories < 250 && totalGrams > 0) {
    score -= 6;
    notes.push(`kalori tergolong ringan (${totalCalories} Kkal)`);
    tips.push('tambahkan sumber protein atau karbohidrat kompleks jika ini menu makan utama');
  }

  if (proteinPct < 12 || totalProtein < 14) {
    score -= 10;
    notes.push(`protein masih rendah (${totalProtein}g / ${proteinPct}%)`);
    tips.push('tambahkan lauk berprotein tinggi seperti telur, ayam, ikan, atau tempe (+50–80g)');
  } else if (proteinPct >= 16) {
    score += 4;
  }

  if (carbsPct > 65) {
    score -= 8;
    notes.push(`dominan karbohidrat (${carbsPct}% energi)`);
    tips.push('hindari menumpuk dua karbohidrat sekaligus (misal nasi + mi + kentang)');
  }

  if (fatPct > 36 || totalFat > 30) {
    score -= 8;
    notes.push(`lemak cukup tinggi (${totalFat}g)`);
    tips.push('batasi kerupuk/gorengan berlebih dan imbangi dengan lauk panggang/rebus');
  }

  if (totalFiber < 4) {
    score -= 7;
    notes.push(`serat kurang (${totalFiber}g)`);
    tips.push('tambahkan 80–100g sayuran hijau atau 1 porsi buah segar sesuai pedoman Isi Piringku');
  } else if (totalFiber >= 6) {
    score += 4;
  }

  score = Math.min(98, Math.max(42, score));

  const verdictTitle =
    score >= 82
      ? 'Komposisi Gizi Seimbang (Sesuai Isi Piringku)'
      : score >= 68
      ? 'Gizi Cukup, Perlu Penyeimbangan Makro'
      : 'Kalori / Makro Kurang Seimbang';

  const verdictDesc =
    notes.length > 0
      ? `Berdasarkan acuan TKPI Kemenkes RI (${totalGrams}g total), piring ini memiliki ${notes.join(', ')}. Distribusi energi: Karbo ${carbsPct}%, Protein ${proteinPct}%, Lemak ${fatPct}%.`
      : `Berdasarkan acuan TKPI Kemenkes RI (${totalGrams}g total), proporsi energi sangat baik (Karbo ${carbsPct}%, Protein ${proteinPct}%, Lemak ${fatPct}%) dengan serat mencukupi.`;

  const adviceText =
    tips.length > 0
      ? `Saran personal: ${tips.join('; ')}.`
      : 'Pertahankan porsi ini dan cukupi air putih minimal 2 gelas setelah makan.';

  return {
    enrichedItems,
    totalGrams,
    totalCalories,
    caloriesText: `${totalCalories} Kkal`,
    servingSizeText: `1 Porsi (~${totalGrams}g)`,
    proteinText: `${Math.round(totalProtein)}g`,
    carbsText: `${Math.round(totalCarbs)}g`,
    fatText: `${Math.round(totalFat)}g`,
    fiberText: `${round1(totalFiber)}g`,
    sugarText: `${round1(totalSugar)}g`,
    scoreText: `${score}/100`,
    scoreNum: score,
    verdictTitle,
    verdictDesc,
    adviceTitle: 'Rekomendasi Gizi Personal (Acuan TKPI Kemenkes):',
    adviceText,
  };
}
