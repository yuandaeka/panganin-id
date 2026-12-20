import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

const PALETTE = {
  dark: '#123F1B',
  mint: '#BDD3A7',
  cream: '#E8EDD6',
  matcha: '#90AD2E',
  softCream: '#F4F7EB',
};

const DISH_CATALOG = [
  {
    id: 'capcay',
    shortLabel: 'Capcay',
    title: 'Nasi Ayam Capcay & Apel',
    subtitle: 'Menu gizi seimbang dengan sayuran segar, protein ayam lokal, dan buah apel.',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
    calories: '520 Kkal',
    protein: '28g Protein',
    dietTag: 'Gizi Seimbang',
    timeTag: '45 Menit',
  },
  {
    id: 'taco',
    shortLabel: 'Salad Bowl',
    title: 'Chicken Salad Bowl & Jeruk',
    subtitle: 'Potongan ayam panggang dengan selada organik segar dan jeruk manis lokal.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600',
    calories: '440 Kkal',
    protein: '32g Protein',
    dietTag: 'Tinggi Serat',
    timeTag: '30 Menit',
  },
  {
    id: 'seblak',
    shortLabel: 'Soto Ayam',
    title: 'Soto Ayam & Pisang Mas',
    subtitle: 'Kuah rempah kunyit hangat dengan suwiran ayam, bihun jagung, dan pisang.',
    image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=600',
    calories: '480 Kkal',
    protein: '24g Protein',
    dietTag: 'Rempah Lokal',
    timeTag: '40 Menit',
  },
  {
    id: 'custom',
    shortLabel: 'Kustom',
    title: 'Resep Pilihan Sendiri',
    subtitle: 'Tulis nama menu pilihan Anda, AI akan menghitung komposisi bahannya.',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600',
    calories: '500 Kkal',
    protein: '26g Protein',
    dietTag: 'AI Custom',
    timeTag: 'Fleksibel',
  },
];

export default function PortionPlannerScreen({ onBackToHome, onConnectFarmers }) {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [dish, setDish] = useState('capcay');
  const [customDishText, setCustomDishText] = useState('Nasi Rendang Sapi & Melon');
  const [portionCount, setPortionCount] = useState(500);
  const [showCustomPortion, setShowCustomPortion] = useState(false);
  const [customPortionInput, setCustomPortionInput] = useState('500');
  const [budgetOptimizer, setBudgetOptimizer] = useState(true);

  const [isGenerating, setIsGenerating] = useState(false);
  const [ingredients, setIngredients] = useState([]);
  const [totalPrice, setTotalPrice] = useState(7500000);

  const recipeSectionRef = useRef(null);
  const customPortionRef = useRef(null);

  const activeDishIndex = DISH_CATALOG.findIndex((d) => d.id === dish);
  const activeDish = DISH_CATALOG[activeDishIndex] || DISH_CATALOG[0];

  const handlePrevDish = () => {
    const prevIdx = activeDishIndex <= 0 ? DISH_CATALOG.length - 1 : activeDishIndex - 1;
    setDish(DISH_CATALOG[prevIdx].id);
  };

  const handleNextDish = () => {
    const nextIdx = (activeDishIndex + 1) % DISH_CATALOG.length;
    setDish(DISH_CATALOG[nextIdx].id);
  };

  const scrollToRecipe = () => {
    recipeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    setIsGenerating(true);
    const timer = setTimeout(() => {
      calculateIngredients();
      setIsGenerating(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [dish, customDishText, portionCount, budgetOptimizer]);

  const calculateIngredients = () => {
    let list = [];
    let pricePerPortion = budgetOptimizer ? 12000 : 15000;

    if (dish === 'capcay') {
      list = [
        { name: 'Beras Lokal (Boyolali)', weight: 0.1 * portionCount, unit: 'Kg', icon: 'wheat-awn' },
        { name: 'Daging Ayam Karanganyar', weight: 0.08 * portionCount, unit: 'Kg', icon: 'egg' },
        { name: 'Bawang Merah & Putih', weight: 0.015 * portionCount, unit: 'Kg', icon: 'pepper-hot' },
        { name: 'Wortel & Sayuran Hijau', weight: 0.12 * portionCount, unit: 'Kg', icon: 'seedling' },
        { name: 'Apel Malang Grade B', weight: 1 * portionCount, unit: 'Pcs', icon: 'apple-whole' },
      ];
    } else if (dish === 'taco') {
      list = [
        { name: 'Daging Karkas Ayam', weight: 0.1 * portionCount, unit: 'Kg', icon: 'egg' },
        { name: 'Selada & Kubis Organik', weight: 0.15 * portionCount, unit: 'Kg', icon: 'seedling' },
        { name: 'Minyak Kelapa Sawit', weight: 0.02 * portionCount, unit: 'Liter', icon: 'droplet' },
        { name: 'Jeruk Manis Karanganyar', weight: 1 * portionCount, unit: 'Pcs', icon: 'lemon' },
      ];
    } else if (dish === 'seblak') {
      list = [
        { name: 'Bihun Jagung Sehat', weight: 0.08 * portionCount, unit: 'Kg', icon: 'wheat-awn' },
        { name: 'Suwiran Daging Ayam', weight: 0.06 * portionCount, unit: 'Kg', icon: 'egg' },
        { name: 'Bawang, Kunyit & Rempah', weight: 0.02 * portionCount, unit: 'Kg', icon: 'leaf' },
        { name: 'Pisang Mas Solo Raya', weight: 1 * portionCount, unit: 'Pcs', icon: 'apple-whole' },
      ];
    } else if (dish === 'custom') {
      const lowerCustom = customDishText.toLowerCase();
      let mainProtein = 'Protein Utama AI';
      let proteinIcon = 'egg';
      let mainCarb = 'Karbohidrat Pokok AI';
      let carbIcon = 'wheat-awn';
      let mainVeg = 'Sayuran & Bumbu AI';
      let vegIcon = 'seedling';
      let mainFruit = 'Buah Gizi Pendamping';
      let fruitIcon = 'apple-whole';

      if (lowerCustom.includes('rendang') || lowerCustom.includes('sapi') || lowerCustom.includes('daging')) {
        mainProtein = 'Daging Sapi Lokal';
        proteinIcon = 'cow';
        mainCarb = 'Beras Organik Sragen';
        mainVeg = 'Rempah Rendang & Santan';
        vegIcon = 'pepper-hot';
      } else if (lowerCustom.includes('ikan') || lowerCustom.includes('lele') || lowerCustom.includes('nila')) {
        mainProtein = 'Ikan Segar Mina Tani';
        proteinIcon = 'fish';
        mainCarb = 'Nasi Putih Premium';
      } else if (lowerCustom.includes('goreng') || lowerCustom.includes('mie') || lowerCustom.includes('nasi')) {
        mainCarb = 'Beras / Mie Telur';
        mainProtein = 'Telur & Suwiran Ayam';
      }

      if (lowerCustom.includes('pisang')) {
        mainFruit = 'Pisang Mas Solo Raya';
      } else if (lowerCustom.includes('semangka')) {
        mainFruit = 'Semangka Merah Segar';
      } else if (lowerCustom.includes('jeruk')) {
        mainFruit = 'Jeruk Manis Karanganyar';
        fruitIcon = 'lemon';
      } else if (lowerCustom.includes('melon')) {
        mainFruit = 'Melon Madu Grade A';
      }

      list = [
        { name: mainCarb, weight: 0.09 * portionCount, unit: 'Kg', icon: carbIcon },
        { name: mainProtein, weight: 0.07 * portionCount, unit: 'Kg', icon: proteinIcon },
        { name: mainVeg, weight: 0.11 * portionCount, unit: 'Kg', icon: vegIcon },
        { name: mainFruit, weight: 1 * portionCount, unit: 'Pcs', icon: fruitIcon },
      ];
    }

    setIngredients(list);
    setTotalPrice(pricePerPortion * portionCount);
  };

  return (
    <section
      id="screen-planner"
      className="animate-[fadeIn_0.3s_ease-out] pb-10 min-h-full"
      style={{ backgroundColor: PALETTE.cream }}
    >
      {/* ========================================================================= */}
      {/* HERO SHOWCASE (Green Fork Style + Matcha / Dark Green / Mint / Cream)     */}
      {/* ========================================================================= */}
      <div className="relative overflow-hidden" style={{ backgroundColor: PALETTE.cream }}>
        {/* Top Minimal Navigation Bar */}
        <div className="px-4 pt-3 pb-1 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToHome}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all-300 cursor-pointer shadow-xs"
            style={{
              backgroundColor: PALETTE.mint,
              color: PALETTE.dark,
            }}
            title="Kembali ke Beranda"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>

          <span
            className="text-[11px] font-extrabold tracking-wider uppercase"
            style={{ color: PALETTE.dark }}
          >
            AI Portion Planner
          </span>

          <button
            type="button"
            onClick={scrollToRecipe}
            className="text-[10px] font-extrabold px-3 py-1.5 rounded-full transition-all cursor-pointer"
            style={{
              backgroundColor: '#FFFFFF',
              color: PALETTE.dark,
              border: `1.5px solid ${PALETTE.matcha}`,
            }}
          >
            {portionCount.toLocaleString()} {isEn ? 'Portions' : 'Porsi'}
          </button>
        </div>

        {/* Centered Headline Block (No 'Standar Gizi MBG' badge) */}
        <div className="px-6 pt-5 pb-5 text-center space-y-3 relative z-10">
          {/* Dish Title */}
          <h2
            className="font-display text-2xl sm:text-[26px] font-extrabold leading-tight tracking-tight px-1"
            style={{ color: PALETTE.dark }}
          >
            {dish === 'custom' && customDishText.trim() ? customDishText : activeDish.title}
          </h2>

          {/* Concise Subtitle */}
          <p
            className="text-xs leading-relaxed max-w-[300px] mx-auto font-medium"
            style={{ color: 'rgba(18, 63, 27, 0.78)' }}
          >
            {activeDish.subtitle}
          </p>

          {/* Primary CTA Pill Button: "See Your Recipe" -> Smooth Scroll Down */}
          <div className="pt-1">
            <button
              type="button"
              onClick={scrollToRecipe}
              className="pressable inline-flex items-center gap-2.5 text-xs font-extrabold pl-4 pr-1.5 py-1.5 rounded-full shadow-md transition-all-300 cursor-pointer"
              style={{
                backgroundColor: PALETTE.matcha,
                color: '#FFFFFF',
                boxShadow: '0 8px 20px -6px rgba(18, 63, 27, 0.35)',
              }}
            >
              <span>See Your Recipe</span>
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: '#FFFFFF',
                  color: PALETTE.dark,
                }}
              >
                <i className="fa-solid fa-arrow-down text-[10px]"></i>
              </span>
            </button>
          </div>
        </div>

        {/* Curved Organic Green Wave + Centered Plate Visual + Floating Badges */}
        <div className="relative pt-10 pb-6 px-4">
          {/* Sweeping Organic Wave Background */}
          <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none overflow-hidden">
            <svg
              viewBox="0 0 400 220"
              preserveAspectRatio="none"
              className="w-full h-full"
            >
              <path
                d="M0,42 Q105,12 205,46 T400,20 L400,220 L0,220 Z"
                fill={PALETTE.dark}
              />
            </svg>
          </div>

          {/* Floating Nutrition & Info Pills */}
          <div className="relative z-20 flex justify-between items-start mb-1 px-1">
            <div className="space-y-1.5">
              <div
                className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm"
                style={{ backgroundColor: '#FFFFFF', color: PALETTE.dark }}
              >
                <i className="fa-solid fa-fire text-[10px]" style={{ color: PALETTE.matcha }}></i>
                <span>{activeDish.calories}</span>
              </div>
              <div className="block">
                <div
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm"
                  style={{ backgroundColor: '#FFFFFF', color: PALETTE.dark }}
                >
                  <i className="fa-solid fa-dumbbell text-[10px]" style={{ color: PALETTE.matcha }}></i>
                  <span>{activeDish.protein}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-right">
              <div
                className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm"
                style={{ backgroundColor: '#FFFFFF', color: PALETTE.dark }}
              >
                <i className="fa-solid fa-leaf text-[10px]" style={{ color: PALETTE.matcha }}></i>
                <span>{activeDish.dietTag}</span>
              </div>
              <div className="block">
                <div
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm"
                  style={{ backgroundColor: '#FFFFFF', color: PALETTE.dark }}
                >
                  <i className="fa-regular fa-clock text-[10px]" style={{ color: PALETTE.matcha }}></i>
                  <span>{activeDish.timeTag}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Plate Photo + Left/Right Carousel Arrows */}
          <div className="relative z-10 flex items-center justify-between -mt-2">
            <button
              type="button"
              onClick={handlePrevDish}
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all-300 cursor-pointer shrink-0"
              style={{
                border: `1.5px solid ${PALETTE.mint}`,
                backgroundColor: 'rgba(189, 211, 167, 0.16)',
                color: '#FFFFFF',
              }}
              title="Menu Sebelumnya"
            >
              <i className="fa-solid fa-arrow-left text-xs"></i>
            </button>

            <div
              className="w-44 h-44 sm:w-48 sm:h-48 rounded-full p-2 shadow-2xl mx-auto"
              style={{
                backgroundColor: 'rgba(189, 211, 167, 0.35)',
                border: `2px solid ${PALETTE.mint}`,
                viewTransitionName: 'meal-hero-plate',
              }}
            >
              <div
                className="w-full h-full rounded-full overflow-hidden"
                style={{
                  border: `4px solid ${PALETTE.cream}`,
                  backgroundColor: PALETTE.cream,
                }}
              >
                <img
                  key={activeDish.id}
                  src={activeDish.image}
                  alt={activeDish.title}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextDish}
              className="w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all-300 cursor-pointer shrink-0"
              style={{
                backgroundColor: PALETTE.cream,
                color: PALETTE.dark,
              }}
              title="Menu Berikutnya"
            >
              <i className="fa-solid fa-arrow-right text-xs"></i>
            </button>
          </div>

          {/* Subtle Dish Indicator Dots */}
          <div className="relative z-10 flex justify-center gap-1.5 pt-3">
            {DISH_CATALOG.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDish(item.id)}
                className="h-1.5 rounded-full transition-all duration-300 cursor-pointer"
                style={{
                  width: dish === item.id ? '20px' : '6px',
                  backgroundColor: dish === item.id ? PALETTE.matcha : 'rgba(232, 237, 214, 0.45)',
                }}
                title={item.shortLabel}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SIMPLE & CLEAN RECIPE / PORTION SECTION (Scroll Target)                   */}
      {/* ========================================================================= */}
      <div ref={recipeSectionRef} className="px-4 pt-5 space-y-4 scroll-mt-3">
        {/* Compact Menu Selector Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {DISH_CATALOG.map((item) => {
            const isSelected = dish === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setDish(item.id)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all-300 cursor-pointer shrink-0 shadow-2xs"
                style={{
                  backgroundColor: isSelected ? PALETTE.dark : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : PALETTE.dark,
                  border: `1px solid ${isSelected ? PALETTE.dark : PALETTE.mint}`,
                }}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Custom Dish Input (Only when 'custom' is active) */}
        {dish === 'custom' && (
          <input
            type="text"
            id="planner-custom-dish"
            value={customDishText}
            onChange={(e) => setCustomDishText(e.target.value)}
            placeholder={isEn ? 'Type menu name (e.g. Beef Rendang & Melon)...' : 'Ketik nama menu (misal: Nasi Rendang & Melon)...'}
            className="w-full rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none"
            style={{
              backgroundColor: '#FFFFFF',
              color: PALETTE.dark,
              border: `1.5px solid ${PALETTE.matcha}`,
            }}
          />
        )}

        {/* Simple Portion & Budget Card */}
        <div
          className="rounded-3xl p-4 fresh-shadow space-y-3.5"
          style={{
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.mint}`,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold" style={{ color: PALETTE.dark }}>
              {isEn ? 'Portion Count' : 'Jumlah Porsi'}
            </span>
            <span
              id="portion-value-display"
              className="text-xs font-black px-3 py-1 rounded-full"
              style={{
                backgroundColor: PALETTE.cream,
                color: PALETTE.dark,
              }}
            >
              {portionCount.toLocaleString()} {isEn ? 'Portions' : 'Porsi'}
            </span>
          </div>

          <input
            type="range"
            id="portion-range"
            min="1"
            max="2000"
            value={Math.min(2000, portionCount)}
            step="1"
            onChange={(e) => {
              const val = Math.max(1, parseInt(e.target.value, 10) || 1);
              setPortionCount(val);
              setCustomPortionInput(String(val));
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            style={{
              backgroundColor: PALETTE.cream,
              accentColor: PALETTE.matcha,
            }}
          />

          <div className="flex flex-wrap items-center gap-1.5">
            {[1, 10, 50, 200, 500, 1000].map((p) => {
              const isSelected = !showCustomPortion && portionCount === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPortionCount(p);
                    setCustomPortionInput(String(p));
                    setShowCustomPortion(false);
                  }}
                  className="px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? PALETTE.matcha : PALETTE.cream,
                    color: isSelected ? '#FFFFFF' : PALETTE.dark,
                  }}
                >
                  {p}
                </button>
              );
            })}

            {/* Custom Portion Input Toggle right beside 1000 */}
            <button
              type="button"
              onClick={() => {
                const nextOpen = !showCustomPortion;
                setShowCustomPortion(nextOpen);
                setCustomPortionInput(String(portionCount));
                if (nextOpen) {
                  setTimeout(() => customPortionRef.current?.focus(), 60);
                }
              }}
              className="px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-all cursor-pointer inline-flex items-center gap-1"
              style={{
                backgroundColor: showCustomPortion ? PALETTE.dark : '#FFFFFF',
                color: showCustomPortion ? '#FFFFFF' : PALETTE.dark,
                border: `1.5px solid ${showCustomPortion ? PALETTE.dark : PALETTE.matcha}`,
              }}
            >
              <i className="fa-solid fa-pen text-[8px]"></i>
              <span>{isEn ? 'Custom' : 'Custom'}</span>
            </button>
          </div>

          {/* Inline Custom Portion Number Field */}
          {showCustomPortion && (
            <div className="flex items-center gap-2 pt-0.5 animate-[fadeIn_0.2s_ease-out]">
              <div
                className="flex-1 flex items-center rounded-2xl px-3 py-2"
                style={{
                  backgroundColor: PALETTE.softCream,
                  border: `1.5px solid ${PALETTE.matcha}`,
                }}
              >
                <input
                  ref={customPortionRef}
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="100000"
                  value={customPortionInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCustomPortionInput(raw);
                    const parsed = parseInt(raw, 10);
                    if (!Number.isNaN(parsed) && parsed > 0) {
                      setPortionCount(Math.min(100000, parsed));
                    }
                  }}
                  placeholder={isEn ? 'Enter exact portions (e.g. 250, 3500)...' : 'Ketik jumlah porsi (misal: 250, 3500)...'}
                  className="flex-1 bg-transparent text-xs font-extrabold focus:outline-none min-w-0"
                  style={{ color: PALETTE.dark }}
                />
                <span className="text-[10px] font-bold ml-1.5" style={{ color: 'rgba(18, 63, 27, 0.65)' }}>
                  {isEn ? 'Portions' : 'Porsi'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomPortion(false)}
                className="pressable px-3.5 py-2 rounded-2xl text-[11px] font-extrabold text-white cursor-pointer shrink-0"
                style={{ backgroundColor: PALETTE.dark }}
              >
                {isEn ? 'Done' : 'OK'}
              </button>
            </div>
          )}

          {/* Minimal Budget Toggle */}
          <div
            className="pt-2.5 flex items-center justify-between"
            style={{ borderTop: `1px solid ${PALETTE.cream}` }}
          >
            <span className="text-xs font-bold flex items-center gap-2" style={{ color: PALETTE.dark }}>
              <i className="fa-solid fa-coins" style={{ color: PALETTE.matcha }}></i>
              {isEn ? 'AI Budget Optimizer' : 'Optimasi Hemat AI'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={budgetOptimizer}
              onClick={() => setBudgetOptimizer((prev) => !prev)}
              className="w-10 h-5 rounded-full p-0.5 transition-all cursor-pointer flex items-center"
              style={{
                backgroundColor: budgetOptimizer ? PALETTE.matcha : PALETTE.mint,
                justifyContent: budgetOptimizer ? 'flex-end' : 'flex-start',
              }}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs block"></span>
            </button>
          </div>
        </div>

        {/* Simple Ingredients List Card */}
        <div
          className="rounded-3xl p-4 fresh-shadow space-y-3"
          style={{
            backgroundColor: '#FFFFFF',
            border: `1px solid ${PALETTE.mint}`,
          }}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-extrabold" style={{ color: PALETTE.dark }}>
              {isEn ? 'Recipe Ingredients' : 'Bahan Resep'}
            </h3>
            <span
              id="ai-badge-status"
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                isGenerating ? 'animate-pulse' : ''
              }`}
              style={{
                backgroundColor: PALETTE.cream,
                color: PALETTE.dark,
              }}
            >
              <i className="fa-solid fa-wand-magic-sparkles" style={{ color: PALETTE.matcha }}></i>
              {isGenerating ? (isEn ? 'Calculating...' : 'Menghitung...') : (isEn ? 'AI Precision' : 'AI Presisi')}
            </span>
          </div>

          <div id="ingredients-container" className="space-y-2">
            {ingredients.map((ing, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-2xl text-xs"
                style={{
                  backgroundColor: PALETTE.softCream,
                  border: `1px solid ${PALETTE.cream}`,
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: PALETTE.mint,
                      color: PALETTE.dark,
                    }}
                  >
                    <i className={`fa-solid fa-${ing.icon}`}></i>
                  </div>
                  <span className="font-bold truncate" style={{ color: PALETTE.dark }}>
                    {ing.name}
                  </span>
                </div>
                <span
                  className="font-extrabold px-2.5 py-1 rounded-xl shrink-0 ml-2"
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: PALETTE.dark,
                    border: `1px solid ${PALETTE.mint}`,
                  }}
                >
                  {ing.weight < 1 && ing.unit !== 'Pcs'
                    ? ing.weight.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 3 })
                    : ing.weight.toLocaleString(undefined, { maximumFractionDigits: 1 })}{' '}
                  {ing.unit}
                </span>
              </div>
            ))}
          </div>

          {/* Simple Footer Total & Action */}
          <div
            className="pt-3 flex items-center justify-between gap-3"
            style={{ borderTop: `1px solid ${PALETTE.cream}` }}
          >
            <div>
              <span
                className="text-[10px] font-bold block"
                style={{ color: 'rgba(18, 63, 27, 0.65)' }}
              >
                {isEn ? 'Estimated Cost' : 'Estimasi Biaya'}
              </span>
              <span
                id="total-price-display"
                className="font-display text-base font-extrabold"
                style={{ color: PALETTE.dark }}
              >
                Rp {totalPrice.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={onConnectFarmers}
              className="pressable text-xs font-bold px-4 py-3 rounded-2xl transition-all-300 flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
              style={{
                backgroundColor: PALETTE.dark,
                color: '#FFFFFF',
              }}
            >
              <i className="fa-solid fa-cart-shopping" style={{ color: PALETTE.mint }}></i>
              <span>{isEn ? 'Order Farmers' : 'Pesan Petani'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
