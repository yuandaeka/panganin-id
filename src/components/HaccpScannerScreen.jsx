import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  computeDeterministicNutrition,
  enrichFoodItemWithDensity,
} from '../utils/nutritionReference';

const PALETTE = {
  dark: '#123F1B',
  mint: '#BDD3A7',
  cream: '#E8EDD6',
  matcha: '#90AD2E',
  softCream: '#F7F9F0',
};

const SCAN_CATEGORIES = [
  {
    id: 'bahan',
    title: { id: 'Bahan', en: 'Ingredients' },
    subtitle: {
      id: 'Kesegaran, tekstur, bau & keamanan bahan pangan',
      en: 'Freshness, texture, odor & raw ingredient safety',
    },
    badge: { id: 'Foto + Info Wajib', en: 'Photo + Info Required' },
    icon: 'fa-carrot',
    headerTitle: { id: 'Scan Bahan Pangan', en: 'Scan Ingredients' },
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'penyimpanan',
    title: { id: 'Penyimpanan', en: 'Storage' },
    subtitle: {
      id: 'Audit kulkas, chiller, freezer & rak bahan',
      en: 'Audit fridge, chiller, freezer & dry racks',
    },
    badge: { id: 'Foto + Suhu (Opsional)', en: 'Photo + Temp (Optional)' },
    icon: 'fa-snowflake',
    headerTitle: { id: 'Scan Penyimpanan', en: 'Scan Storage' },
    image: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'dapur',
    title: { id: 'Dapur', en: 'Kitchen' },
    subtitle: {
      id: 'Kebersihan, sanitasi & tata letak area masak',
      en: 'Hygiene, sanitation & cooking area layout',
    },
    badge: { id: 'Foto Langsung', en: 'Direct Photo' },
    icon: 'fa-kitchen-set',
    headerTitle: { id: 'Scan Area Dapur', en: 'Scan Kitchen Area' },
    image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'kemasan',
    title: { id: 'Kemasan Makanan', en: 'Food Packaging' },
    subtitle: {
      id: 'Keamanan wadah makanan matang & kode plastik',
      en: 'Cooked meal container safety & plastic codes',
    },
    badge: { id: 'Foto + Detail (Opsional)', en: 'Photo + Details (Optional)' },
    icon: 'fa-box-open',
    headerTitle: { id: 'Scan Kemasan Matang', en: 'Scan Food Packaging' },
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'makanan',
    title: { id: 'Makanan & Kalori', en: 'Meal & Calories' },
    subtitle: {
      id: 'Hitung estimasi kalori, protein, karbo, lemak & gizi hidangan',
      en: 'Calculate calories, protein, carbs, fat & meal nutrition',
    },
    badge: { id: 'Foto Langsung • Gizi AI', en: 'Direct Photo • AI Nutrition' },
    icon: 'fa-utensils',
    headerTitle: { id: 'Scan Makanan & Kalori', en: 'Scan Meal & Calories' },
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600',
    featured: true,
  },
];

const PLASTIC_CODES = [
  { code: '1 - PET', label: '1 PET' },
  { code: '2 - HDPE', label: '2 HDPE' },
  { code: '3 - PVC', label: '3 PVC' },
  { code: '4 - LDPE', label: '4 LDPE' },
  { code: '5 - PP', label: '5 PP' },
  { code: '6 - PS', label: '6 PS' },
  { code: '7 - Other', label: '7 Other' },
];

const TEMP_PRESETS = ['-18°C (Freezer)', '4°C (Chiller)', '10°C (Kulkas)', '25°C (Suhu Ruang)'];

// Compress uploaded/captured image so mobile high-res photos upload fast
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function HaccpScannerScreen({ onBackToHome }) {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const pick = (obj) => (obj ? obj[language] || obj.id : '');
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Photo & Camera state
  const [imageDataUrl, setImageDataUrl] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');

  // Category-specific form fields
  const [bahanNotes, setBahanNotes] = useState(''); // Required for 'bahan'
  const [storageTemp, setStorageTemp] = useState(''); // Optional for 'penyimpanan'
  const [packagingMaterial, setPackagingMaterial] = useState(''); // Optional for 'kemasan'
  const [plasticCode, setPlasticCode] = useState(''); // Optional for 'kemasan'

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [rejectionMessage, setRejectionMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Editable detected food items for 'makanan' follow-up accuracy adjustment
  const [editableFoodItems, setEditableFoodItems] = useState([]);
  const [newFoodName, setNewFoodName] = useState('');
  const [newFoodGrams, setNewFoodGrams] = useState('50');
  const [isRecalculating, setIsRecalculating] = useState(false);

  // Refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const galleryInputRef = useRef(null);
  const nativeCameraInputRef = useRef(null);
  const resultRef = useRef(null);

  const activeCategoryObj = SCAN_CATEGORIES.find((c) => c.id === selectedCategory);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const resetCategoryFlow = () => {
    stopCamera();
    setImageDataUrl(null);
    setCameraError('');
    setBahanNotes('');
    setStorageTemp('');
    setPackagingMaterial('');
    setPlasticCode('');
    setAnalysisResult(null);
    setRejectionMessage('');
    setErrorMessage('');
    setEditableFoodItems([]);
    setNewFoodName('');
    setNewFoodGrams('50');
  };

  const handleSelectCategory = (categoryId) => {
    resetCategoryFlow();
    setSelectedCategory(categoryId);
  };

  const handleBackToCategories = () => {
    resetCategoryFlow();
    setSelectedCategory(null);
  };

  // Start live camera (with automatic fallback to native camera input on mobile if unavailable)
  const handleOpenCamera = async () => {
    setCameraError('');
    setRejectionMessage('');
    setErrorMessage('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      nativeCameraInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);

      // Attach stream once video element mounts
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      // Fallback to native mobile camera picker if permission denied or unsupported
      nativeCameraInputRef.current?.click();
    }
  };

  const handleCaptureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const width = video.videoWidth || 720;
    const height = video.videoHeight || 720;
    const maxDim = 1024;
    let targetW = width;
    let targetH = height;
    if (width > maxDim || height > maxDim) {
      if (width > height) {
        targetH = Math.round((height * maxDim) / width);
        targetW = maxDim;
      } else {
        targetW = Math.round((width * maxDim) / height);
        targetH = maxDim;
      }
    }
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, targetW, targetH);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    setImageDataUrl(dataUrl);
    setAnalysisResult(null);
    setRejectionMessage('');
    setErrorMessage('');
    stopCamera();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setImageDataUrl(compressed);
      setAnalysisResult(null);
      setRejectionMessage('');
      setErrorMessage('');
      stopCamera();
    } catch {
      setErrorMessage('Gagal membaca file foto. Coba pilih foto lain.');
    } finally {
      e.target.value = '';
    }
  };

  // Validation:
  // - 'bahan' requires BOTH photo AND non-empty bahanNotes
  // - 'penyimpanan', 'dapur', 'kemasan' only require photo (extra forms are optional)
  const isReadyToAnalyze = (() => {
    if (!imageDataUrl || isAnalyzing) return false;
    if (selectedCategory === 'bahan') {
      return bahanNotes.trim().length > 0;
    }
    return true;
  })();

  // Apply instant, mathematically deterministic TKPI Kemenkes recalculation whenever items/grams change
  const applyLiveDeterministicUpdate = (nextItems) => {
    const calc = computeDeterministicNutrition(nextItems);
    const withIds = calc.enrichedItems.map((it, idx) => ({
      ...it,
      id: nextItems[idx]?.id || `${Date.now()}-${idx}`,
    }));
    setEditableFoodItems(withIds);
    setAnalysisResult((prev) =>
      prev
        ? {
            ...prev,
            calories: calc.caloriesText,
            servingSize: calc.servingSizeText,
            protein: calc.proteinText,
            carbs: calc.carbsText,
            fat: calc.fatText,
            fiber: calc.fiberText,
            sugar: calc.sugarText,
            score: calc.scoreText,
            boxType: calc.scoreNum >= 65 ? 'safe' : 'danger',
            verdictTitle: calc.verdictTitle,
            verdictDesc: calc.verdictDesc,
            adviceTitle: calc.adviceTitle,
            adviceText: calc.adviceText,
            foodItems: withIds,
          }
        : prev
    );
  };

  const syncFoodItemsFromAnalysis = (analysis) => {
    let rawList = [];
    if (Array.isArray(analysis.foodItems) && analysis.foodItems.length > 0) {
      rawList = analysis.foodItems.map((item, i) => ({
        ...item,
        id: `${Date.now()}-${i}`,
        name: item.name,
        grams: Number(item.grams) || 50,
      }));
    } else if (analysis.detectedItems) {
      rawList = analysis.detectedItems
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name, i) => ({
          id: `${Date.now()}-${i}`,
          name,
          grams: 100,
        }));
    }
    if (rawList.length > 0) {
      const calc = computeDeterministicNutrition(rawList);
      setEditableFoodItems(
        calc.enrichedItems.map((it, idx) => ({
          ...it,
          id: rawList[idx]?.id || `${Date.now()}-${idx}`,
        }))
      );
    } else {
      setEditableFoodItems([]);
    }
  };

  const handleAnalyze = async () => {
    if (!isReadyToAnalyze) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setRejectionMessage('');
    setErrorMessage('');

    try {
      const res = await fetch('/api/haccp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl,
          tab: selectedCategory,
          ingredientInput: selectedCategory === 'bahan' ? bahanNotes.trim() : '',
          storageTemp: selectedCategory === 'penyimpanan' ? storageTemp.trim() : '',
          packagingMaterial: selectedCategory === 'kemasan' ? packagingMaterial.trim() : '',
          plasticCode: selectedCategory === 'kemasan' ? plasticCode.trim() : '',
          language,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Gagal menghubungi layanan AI Panganify Scan.');
      }

      if (data.rejected) {
        setRejectionMessage(data.reason || 'Foto tidak sesuai dengan kategori yang dipilih.');
      } else if (data.ok && data.analysis) {
        setAnalysisResult(data.analysis);
        if (selectedCategory === 'makanan') {
          syncFoodItemsFromAnalysis(data.analysis);
        }
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        throw new Error('Respon analisis tidak valid.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Terjadi kesalahan saat menganalisis foto.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateFoodItem = (id, field, value) => {
    const next = editableFoodItems.map((item) => {
      if (item.id !== id) return item;
      if (field === 'grams') {
        const cleanGrams = Math.max(1, Math.round(Number(value) || 1));
        return enrichFoodItemWithDensity({ ...item, grams: cleanGrams });
      }
      // If food name changed, re-resolve per-100g density from TKPI reference
      return enrichFoodItemWithDensity({
        id: item.id,
        name: value,
        grams: item.grams,
      });
    });
    applyLiveDeterministicUpdate(next);
  };

  const handleStepFoodGrams = (id, delta) => {
    const next = editableFoodItems.map((item) =>
      item.id === id
        ? enrichFoodItemWithDensity({
            ...item,
            grams: Math.max(5, Math.round((Number(item.grams) || 0) + delta)),
          })
        : item
    );
    applyLiveDeterministicUpdate(next);
  };

  const handleRemoveFoodItem = (id) => {
    const next = editableFoodItems.filter((item) => item.id !== id);
    applyLiveDeterministicUpdate(next);
  };

  const handleAddFoodItem = () => {
    const cleanName = newFoodName.trim();
    const cleanGrams = Math.max(1, Math.round(Number(newFoodGrams) || 50));
    if (!cleanName) return;
    const added = enrichFoodItemWithDensity({
      id: `${Date.now()}-${Math.random()}`,
      name: cleanName,
      grams: cleanGrams,
    });
    const next = [...editableFoodItems, added];
    applyLiveDeterministicUpdate(next);
    setNewFoodName('');
    setNewFoodGrams('50');
  };

  const handleRecalculateNutrition = async () => {
    const validItems = editableFoodItems
      .filter((item) => item.name.trim() && Number(item.grams) > 0)
      .map((item) => ({ name: item.name.trim(), grams: Math.round(Number(item.grams)) }));

    if (!imageDataUrl || validItems.length === 0 || isRecalculating) return;

    setIsRecalculating(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/haccp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl,
          tab: 'makanan',
          adjustedFoodItems: validItems,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal menghitung ulang kalori.');
      }

      if (data.ok && data.analysis) {
        setAnalysisResult(data.analysis);
        syncFoodItemsFromAnalysis(data.analysis);
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      } else {
        throw new Error('Respon hitung ulang tidak valid.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Terjadi kesalahan saat menghitung ulang.');
    } finally {
      setIsRecalculating(false);
    }
  };

  // =========================================================================
  // VIEW 1: 4-CARD CATEGORY SELECTION MENU (Mandatory first step)
  // =========================================================================
  if (!selectedCategory) {
    return (
      <section
        id="screen-haccp"
        className="p-4 space-y-5 animate-[fadeIn_0.3s_ease-out] min-h-full"
        style={{ backgroundColor: PALETTE.softCream }}
      >
        {/* Top Header */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToHome}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all-300 cursor-pointer shrink-0 shadow-xs"
            style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            title="Kembali ke Beranda"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>
          <div>
            <h2 className="font-display text-xl font-extrabold leading-tight" style={{ color: PALETTE.dark }}>
              Panganify Scan
            </h2>
            <p className="text-xs font-medium" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
              {isEn ? 'Choose a category to start your AI audit' : 'Pilih salah satu kategori untuk mulai audit AI'}
            </p>
          </div>
        </div>

        {/* Highlight Banner */}
        <div
          className="rounded-3xl p-4 text-white fresh-shadow relative overflow-hidden"
          style={{ backgroundColor: '#123F1B' }}
        >
          <div className="relative z-10 flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'rgba(232, 237, 214, 0.2)' }}
            >
              <i className="fa-solid fa-camera-retro text-lg text-white"></i>
            </div>
            <div>
              <p className="font-display text-sm font-extrabold leading-snug">
                {isEn ? 'AI-Powered Food Safety & Nutrition Audit' : 'Audit Keamanan Pangan Berbasis AI'}
              </p>
              <p className="text-[11px] text-white/85 mt-0.5 leading-snug">
                {isEn
                  ? 'Capture directly from camera or gallery to check HACCP safety & meal calories.'
                  : 'Ambil foto langsung dari kamera atau galeri untuk cek kelayakan HACCP.'}
              </p>
            </div>
          </div>
        </div>

        {/* 5 Category Cards Grid */}
        <div className="space-y-2.5">
          <span
            className="text-[11px] font-extrabold uppercase tracking-wider block px-0.5"
            style={{ color: 'rgba(18, 63, 27, 0.65)' }}
          >
            {isEn ? 'Select Scan Category (5 Menus)' : 'Pilih Kategori Scan (5 Menu)'}
          </span>

          <div className="grid grid-cols-2 gap-3">
            {SCAN_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`pressable flex overflow-hidden rounded-[22px] fresh-shadow text-left cursor-pointer group ${
                  cat.featured ? 'col-span-2 flex-row items-stretch' : 'flex-col'
                }`}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.mint}`,
                }}
              >
                {/* Top / Left Visual Photo Area */}
                <div
                  className={`relative overflow-hidden shrink-0 ${
                    cat.featured ? 'w-32 min-h-[120px]' : 'w-full h-28'
                  }`}
                  style={{ backgroundColor: PALETTE.cream }}
                >
                  <img
                    src={cat.image}
                    alt={pick(cat.title)}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  {/* Subtle botanical gradient overlay for crisp badge legibility */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(18,63,27,0.18) 0%, rgba(18,63,27,0.05) 55%, rgba(18,63,27,0.55) 100%)',
                    }}
                  ></div>

                  {/* Step Number Badge */}
                  <span
                    className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full text-[10px] font-black flex items-center justify-center shadow-sm"
                    style={{ backgroundColor: PALETTE.dark, color: PALETTE.cream, border: '1.5px solid rgba(232,237,214,0.6)' }}
                  >
                    {idx + 1}
                  </span>

                  {/* Floating Category Icon Pill */}
                  <div
                    className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-xl bg-white/95 backdrop-blur-xs shadow-md flex items-center justify-center group-hover:scale-110 transition-transform"
                    style={{ color: PALETTE.dark }}
                  >
                    <i className={`fa-solid ${cat.icon} text-sm`}></i>
                  </div>
                </div>

                {/* Bottom Info Area */}
                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h3
                      className="font-display text-sm font-extrabold leading-snug"
                      style={{ color: PALETTE.dark }}
                    >
                      {pick(cat.title)}
                    </h3>
                    <p
                      className="text-[10px] mt-1 leading-relaxed line-clamp-2"
                      style={{ color: 'rgba(18, 63, 27, 0.7)' }}
                    >
                      {pick(cat.subtitle)}
                    </p>
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-1">
                    <span
                      className="text-[9px] font-extrabold px-2 py-0.5 rounded-full truncate"
                      style={{
                        backgroundColor: PALETTE.cream,
                        color: PALETTE.dark,
                      }}
                    >
                      {pick(cat.badge)}
                    </span>
                    <i
                      className="fa-solid fa-arrow-right text-[10px] group-hover:translate-x-0.5 transition-transform shrink-0"
                      style={{ color: PALETTE.matcha }}
                    ></i>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW 2: DEDICATED CATEGORY SCAN FLOW
  // =========================================================================
  return (
    <section
      id="screen-haccp-flow"
      className="p-4 space-y-4 animate-[fadeIn_0.3s_ease-out] min-h-full"
      style={{ backgroundColor: PALETTE.softCream }}
    >
      {/* Hidden File Inputs (Gallery + Native Mobile Camera Fallback) */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={nativeCameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Header with Back to 4-Card Menu */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleBackToCategories}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-all-300 cursor-pointer shrink-0 shadow-xs"
            style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            title="Pilih Kategori Lain"
          >
            <i className="fa-solid fa-arrow-left text-sm"></i>
          </button>
          <div className="min-w-0">
            <h2
              className="font-display text-lg font-extrabold leading-tight truncate"
              style={{ color: PALETTE.dark }}
            >
              {pick(activeCategoryObj?.headerTitle)}
            </h2>
            <p className="text-[11px] font-medium truncate" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
              {pick(activeCategoryObj?.subtitle)}
            </p>
          </div>
        </div>

        <span
          className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: PALETTE.mint, color: PALETTE.dark }}
        >
          <i className={`fa-solid ${activeCategoryObj?.icon} text-sm`}></i>
        </span>
      </div>

      {/* ===================================================================== */}
      {/* STEP 1: PHOTO / CAMERA INPUT CARD                                     */}
      {/* ===================================================================== */}
      <div
        className="rounded-3xl p-4 fresh-shadow space-y-3"
        style={{ backgroundColor: '#FFFFFF', border: `1.5px solid ${PALETTE.mint}` }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: PALETTE.dark }}>
            <i className="fa-solid fa-camera" style={{ color: PALETTE.matcha }}></i>
            {isEn ? `1. ${pick(activeCategoryObj?.title)} Photo` : `1. Foto ${pick(activeCategoryObj?.title)}`}
          </span>
          <span
            className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: imageDataUrl ? PALETTE.matcha : PALETTE.cream,
              color: imageDataUrl ? '#FFFFFF' : PALETTE.dark,
            }}
          >
            {imageDataUrl ? (isEn ? '✓ Photo Ready' : '✓ Foto Siap') : (isEn ? 'Required' : 'Wajib')}
          </span>
        </div>

        {/* Live Camera Stream View */}
        {isCameraOpen ? (
          <div className="space-y-2.5">
            <div
              className="relative w-full h-64 rounded-2xl overflow-hidden bg-black flex items-center justify-center"
              style={{ border: `2px solid ${PALETTE.matcha}` }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Viewfinder corner guide */}
              <div className="pointer-events-none absolute inset-5 border-2 border-dashed border-white/60 rounded-2xl"></div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCaptureFrame}
                className="pressable py-2.5 px-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                style={{ backgroundColor: PALETTE.matcha }}
              >
                <i className="fa-solid fa-circle-dot"></i>
                {isEn ? 'Capture Photo' : 'Jepret Foto'}
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="pressable py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                <i className="fa-solid fa-xmark"></i>
                {isEn ? 'Cancel' : 'Batal'}
              </button>
            </div>
          </div>
        ) : imageDataUrl ? (
          /* Captured / Uploaded Photo Preview */
          <div className="space-y-2.5">
            <div
              className="relative w-full h-56 rounded-2xl overflow-hidden"
              style={{ backgroundColor: PALETTE.cream, border: `1.5px solid ${PALETTE.mint}` }}
            >
              <img
                src={imageDataUrl}
                alt="Preview Scan"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleOpenCamera}
                className="pressable py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                <i className="fa-solid fa-camera" style={{ color: PALETTE.matcha }}></i>
                {isEn ? 'Retake' : 'Foto Ulang'}
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="pressable py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                <i className="fa-solid fa-image" style={{ color: PALETTE.matcha }}></i>
                {isEn ? 'Choose Gallery' : 'Ganti dari Galeri'}
              </button>
            </div>
          </div>
        ) : (
          /* Empty Photo Prompt with Camera + Gallery Buttons */
          <div
            className="rounded-2xl p-5 text-center space-y-3"
            style={{
              backgroundColor: PALETTE.softCream,
              border: `1.5px dashed ${PALETTE.mint}`,
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              <i className="fa-solid fa-cloud-arrow-up text-xl"></i>
            </div>
            <p className="text-xs font-semibold" style={{ color: PALETTE.dark }}>
              {isEn ? 'Take a photo with your camera or upload from gallery' : 'Ambil langsung dengan kamera atau pilih foto dari galeri'}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleOpenCamera}
                className="pressable py-2.5 px-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                style={{ backgroundColor: PALETTE.dark }}
              >
                <i className="fa-solid fa-camera" style={{ color: PALETTE.mint }}></i>
                {isEn ? 'Camera' : 'Kamera'}
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="pressable py-2.5 px-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: PALETTE.cream,
                  color: PALETTE.dark,
                  border: `1px solid ${PALETTE.mint}`,
                }}
              >
                <i className="fa-solid fa-images" style={{ color: PALETTE.matcha }}></i>
                {isEn ? 'Upload Photo' : 'Upload Foto'}
              </button>
            </div>
          </div>
        )}

        {cameraError && (
          <p className="text-[11px] font-semibold text-red-600">{cameraError}</p>
        )}
      </div>

      {/* ===================================================================== */}
      {/* STEP 2: CATEGORY-SPECIFIC ADDITIONAL FORM                             */}
      {/* ===================================================================== */}

      {/* 1. BAHAN: Wajib isi kondisi / tekstur / bau / terakhir disimpan dimana */}
      {selectedCategory === 'bahan' && (
        <div
          className="rounded-3xl p-4 fresh-shadow space-y-3"
          style={{ backgroundColor: '#FFFFFF', border: `1.5px solid ${PALETTE.mint}` }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: PALETTE.dark }}>
              <i className="fa-solid fa-clipboard-list" style={{ color: PALETTE.matcha }}></i>
              {isEn ? '2. Condition, Texture, Odor & Storage' : '2. Kondisi, Tekstur, Bau & Penyimpanan'}
            </span>
            <span
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0"
              style={{
                backgroundColor: bahanNotes.trim() ? PALETTE.matcha : PALETTE.cream,
                color: bahanNotes.trim() ? '#FFFFFF' : PALETTE.dark,
              }}
            >
              {bahanNotes.trim() ? (isEn ? '✓ Filled' : '✓ Terisi') : (isEn ? 'Required' : 'Wajib')}
            </span>
          </div>

          <textarea
            rows={4}
            value={bahanNotes}
            onChange={(e) => setBahanNotes(e.target.value)}
            placeholder={
              isEn
                ? 'Describe condition, texture, odor, and where it was last stored...\nExample: Fresh condition, firm texture not slimy, normal odor, stored in 4°C chiller since morning.'
                : 'Tuliskan kondisi, tekstur, bau, dan terakhir disimpan di mana...\nContoh: Kondisi segar, tekstur kenyal tidak berlendir, bau normal, terakhir disimpan di chiller 4°C sejak pagi.'
            }
            className="w-full rounded-2xl p-3 text-xs font-medium leading-relaxed focus:outline-none resize-none"
            style={{
              backgroundColor: PALETTE.softCream,
              color: PALETTE.dark,
              border: `1.5px solid ${bahanNotes.trim() ? PALETTE.matcha : PALETTE.mint}`,
            }}
          />

          <p className="text-[10px] font-medium" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
            {isEn
              ? '* Required together with photo to unlock AI Analysis.'
              : '* Wajib diisi bersama foto agar tombol Analisis AI aktif.'}
          </p>
        </div>
      )}

      {/* 2. PENYIMPANAN: Form Suhu Opsional */}
      {selectedCategory === 'penyimpanan' && (
        <div
          className="rounded-3xl p-4 fresh-shadow space-y-3"
          style={{ backgroundColor: '#FFFFFF', border: `1.5px solid ${PALETTE.mint}` }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: PALETTE.dark }}>
              <i className="fa-solid fa-temperature-half" style={{ color: PALETTE.matcha }}></i>
              {isEn ? '2. Storage Temperature' : '2. Suhu Penyimpanan'}
            </span>
            <span
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              {isEn ? 'Optional' : 'Opsional'}
            </span>
          </div>

          <input
            type="text"
            value={storageTemp}
            onChange={(e) => setStorageTemp(e.target.value)}
            placeholder={
              isEn
                ? 'Example: 4°C, -18°C, or 25°C (optional)'
                : 'Contoh: 4°C, -18°C, atau 25°C (boleh dikosongkan)'
            }
            className="w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
            style={{
              backgroundColor: PALETTE.softCream,
              color: PALETTE.dark,
              border: `1.5px solid ${PALETTE.mint}`,
            }}
          />

          <div className="flex flex-wrap gap-1.5">
            {TEMP_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setStorageTemp(preset)}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all"
                style={{
                  backgroundColor: storageTemp === preset ? PALETTE.matcha : PALETTE.cream,
                  color: storageTemp === preset ? '#FFFFFF' : PALETTE.dark,
                }}
              >
                {preset}
              </button>
            ))}
          </div>

          <p className="text-[10px] font-medium" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
            {isEn
              ? 'More accurate if temperature is filled. If left empty, AI will estimate conditions from the photo.'
              : 'Lebih akurat jika suhu diisi. Jika tidak diisi, AI akan memperkirakan kondisinya dari foto.'}
          </p>
        </div>
      )}

      {/* 3. DAPUR: Foto langsung (info singkat saja) */}
      {selectedCategory === 'dapur' && (
        <div
          className="rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5"
          style={{ backgroundColor: PALETTE.cream, border: `1px solid ${PALETTE.mint}` }}
        >
          <i className="fa-solid fa-circle-info text-xs shrink-0" style={{ color: PALETTE.dark }}></i>
          <p className="text-[11px] font-semibold" style={{ color: PALETTE.dark }}>
            {isEn
              ? 'Simply upload or capture your kitchen area, then tap AI Analysis.'
              : 'Cukup unggah atau foto area dapur, lalu langsung klik Analisis AI.'}
          </p>
        </div>
      )}

      {/* 5. MAKANAN & KALORI: Foto langsung untuk hitung kalori & gizi */}
      {selectedCategory === 'makanan' && (
        <div
          className="rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5"
          style={{ backgroundColor: PALETTE.cream, border: `1px solid ${PALETTE.mint}` }}
        >
          <i className="fa-solid fa-fire text-xs shrink-0" style={{ color: PALETTE.matcha }}></i>
          <p className="text-[11px] font-semibold" style={{ color: PALETTE.dark }}>
            {isEn
              ? 'Snap a photo of your meal, then tap Analyze to calculate calories, protein, carbs, fat & fiber.'
              : 'Foto makanan Anda, lalu klik Analisis untuk menghitung kalori, protein, karbohidrat, lemak & serat.'}
          </p>
        </div>
      )}

      {/* 4. KEMASAN MAKANAN MATANG: Bahan kemasan & kode logo plastik (Opsional) */}
      {selectedCategory === 'kemasan' && (
        <div
          className="rounded-3xl p-4 fresh-shadow space-y-3"
          style={{ backgroundColor: '#FFFFFF', border: `1.5px solid ${PALETTE.mint}` }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: PALETTE.dark }}>
              <i className="fa-solid fa-recycle" style={{ color: PALETTE.matcha }}></i>
              {isEn ? '2. Packaging Material & Plastic Code' : '2. Detail Bahan & Logo Plastik'}
            </span>
            <span
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              {isEn ? 'Optional' : 'Opsional'}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold uppercase tracking-wider block" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
              {isEn ? 'Packaging Material' : 'Bahan Kemasan'}
            </label>
            <input
              type="text"
              value={packagingMaterial}
              onChange={(e) => setPackagingMaterial(e.target.value)}
              placeholder={
                isEn
                  ? 'Example: Plastic, Styrofoam, Kraft Paper, Stainless, Leaf...'
                  : 'Contoh: Plastik, Styrofoam, Kertas Kraft, Stainless, Daun...'
              }
              className="w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none"
              style={{
                backgroundColor: PALETTE.softCream,
                color: PALETTE.dark,
                border: `1.5px solid ${PALETTE.mint}`,
              }}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-extrabold uppercase tracking-wider block" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
              {isEn ? 'Plastic Recycling Code (If Visible)' : 'Kode Logo Plastik (Jika Ada)'}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PLASTIC_CODES.map((p) => {
                const isSelected = plasticCode === p.code;
                return (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => setPlasticCode(isSelected ? '' : p.code)}
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-all"
                    style={{
                      backgroundColor: isSelected ? PALETTE.matcha : PALETTE.cream,
                      color: isSelected ? '#FFFFFF' : PALETTE.dark,
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ANALYZE ACTION BUTTON                                                 */}
      {/* ===================================================================== */}
      <button
        type="button"
        disabled={!isReadyToAnalyze}
        onClick={handleAnalyze}
        className="pressable w-full py-3.5 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-md transition-all-300"
        style={{
          backgroundColor: isReadyToAnalyze
            ? '#123F1B'
            : PALETTE.mint,
          color: isReadyToAnalyze ? '#FFFFFF' : 'rgba(18, 63, 27, 0.55)',
          cursor: isReadyToAnalyze ? 'pointer' : 'not-allowed',
          opacity: isReadyToAnalyze ? 1 : 0.75,
        }}
      >
        {isAnalyzing ? (
          <>
            <i className="fa-solid fa-spinner fa-spin"></i>
            <span>{isEn ? 'Analyzing with AI...' : 'Menganalisis dengan AI...'}</span>
          </>
        ) : (
          <>
            <i className="fa-solid fa-wand-magic-sparkles"></i>
            <span>
              {selectedCategory === 'bahan' && !isReadyToAnalyze
                ? isEn
                  ? 'Complete Photo & Ingredient Condition to Analyze'
                  : 'Lengkapi Foto & Kondisi Bahan untuk Analisis'
                : !imageDataUrl
                ? isEn
                  ? 'Upload or Capture a Photo First'
                  : 'Unggah / Ambil Foto Terlebih Dahulu'
                : isEn
                ? `Analyze ${pick(activeCategoryObj?.title)} Now`
                : `Analisis ${pick(activeCategoryObj?.title)} Sekarang`}
            </span>
          </>
        )}
      </button>

      {/* Rejection Alert */}
      {rejectionMessage && (
        <div className="rounded-2xl p-3.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
          <i className="fa-solid fa-triangle-exclamation text-amber-600 mt-0.5 shrink-0"></i>
          <div>
            <p className="font-extrabold">
              {isEn ? 'Photo Does Not Match Category' : 'Foto Tidak Sesuai Kategori'}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed">{rejectionMessage}</p>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="rounded-2xl p-3.5 bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2.5">
          <i className="fa-solid fa-circle-exclamation text-red-600 mt-0.5 shrink-0"></i>
          <div>
            <p className="font-extrabold">{isEn ? 'Analysis Failed' : 'Analisis Gagal'}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* AI ANALYSIS RESULT CARD                                               */}
      {/* ===================================================================== */}
      {analysisResult && (
        <div
          ref={resultRef}
          className="rounded-3xl p-4 fresh-shadow space-y-3.5 animate-[fadeIn_0.3s_ease-out]"
          style={{ backgroundColor: '#FFFFFF', border: `1.5px solid ${PALETTE.matcha}` }}
        >
          {/* Header + Score */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: analysisResult.boxType === 'safe' ? PALETTE.cream : '#FEE2E2',
                  color: analysisResult.boxType === 'safe' ? PALETTE.dark : '#B91C1C',
                }}
              >
                <i
                  className={`fa-solid ${
                    analysisResult.boxType === 'safe' ? 'fa-circle-check' : 'fa-triangle-exclamation'
                  } text-lg`}
                ></i>
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-extrabold truncate" style={{ color: PALETTE.dark }}>
                  {analysisResult.title}
                </h3>
                <p className="text-[11px] font-bold" style={{ color: PALETTE.matcha }}>
                  {analysisResult.verdictTitle}
                </p>
              </div>
            </div>

            <span
              className="text-xs font-black px-3 py-1 rounded-full shrink-0"
              style={{
                backgroundColor: analysisResult.boxType === 'safe' ? PALETTE.dark : '#DC2626',
                color: '#FFFFFF',
              }}
            >
              {analysisResult.score}
            </span>
          </div>

          {/* Verdict Description */}
          <p className="text-xs leading-relaxed" style={{ color: 'rgba(18, 63, 27, 0.85)' }}>
            {analysisResult.verdictDesc}
          </p>

          {/* NUTRITION & CALORIE BREAKDOWN (Specific to Makanan) */}
          {selectedCategory === 'makanan' ? (
            <div className="space-y-2.5">
              {/* Total Calories Banner */}
              <div
                className="rounded-2xl p-3.5 flex items-center justify-between gap-3"
                style={{ backgroundColor: PALETTE.dark, color: '#FFFFFF' }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: PALETTE.matcha, color: '#FFFFFF' }}
                  >
                    <i className="fa-solid fa-fire text-base"></i>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/75 block">
                      {isEn ? 'Estimated Calories' : 'Estimasi Kalori'}
                    </span>
                    <span className="font-display text-lg font-black leading-tight block">
                      {analysisResult.calories || '— Kkal'}
                    </span>
                  </div>
                </div>
                {analysisResult.servingSize && (
                  <span
                    className="text-[10px] font-extrabold px-2.5 py-1 rounded-full shrink-0"
                    style={{ backgroundColor: 'rgba(232, 237, 214, 0.18)', color: PALETTE.cream }}
                  >
                    {analysisResult.servingSize}
                  </span>
                )}
              </div>

              {/* 4 Macro Tiles: Protein, Carbs, Fat, Fiber */}
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: 'Protein', val: analysisResult.protein || '—', icon: 'fa-dumbbell' },
                  { label: isEn ? 'Carbs' : 'Karbo', val: analysisResult.carbs || '—', icon: 'fa-wheat-awn' },
                  { label: isEn ? 'Fat' : 'Lemak', val: analysisResult.fat || '—', icon: 'fa-droplet' },
                  { label: isEn ? 'Fiber' : 'Serat', val: analysisResult.fiber || '—', icon: 'fa-leaf' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl p-2 text-center space-y-0.5"
                    style={{ backgroundColor: PALETTE.softCream, border: `1px solid ${PALETTE.cream}` }}
                  >
                    <i className={`fa-solid ${m.icon} text-[10px]`} style={{ color: PALETTE.matcha }}></i>
                    <span className="font-display text-xs font-black block" style={{ color: PALETTE.dark }}>
                      {m.val}
                    </span>
                    <span className="text-[9px] font-bold block" style={{ color: 'rgba(18, 63, 27, 0.65)' }}>
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Sugar badge if present */}
              {analysisResult.sugar && (
                <div
                  className="rounded-2xl px-3 py-2 flex items-center justify-between text-[11px]"
                  style={{ backgroundColor: PALETTE.softCream, border: `1px solid ${PALETTE.cream}` }}
                >
                  <span className="font-bold" style={{ color: 'rgba(18, 63, 27, 0.75)' }}>
                    {isEn ? 'Estimated Total Sugar' : 'Estimasi Gula Total'}
                  </span>
                  <span className="font-extrabold" style={{ color: PALETTE.dark }}>
                    {analysisResult.sugar}
                  </span>
                </div>
              )}

              {/* INTERACTIVE FOLLOW-UP FORM: Detected Food Items + Adjust Grams + Add Item + Recalculate */}
              <div
                className="rounded-2xl p-3 space-y-2.5"
                style={{ backgroundColor: PALETTE.softCream, border: `1.5px solid ${PALETTE.mint}` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-extrabold flex items-center gap-1.5" style={{ color: PALETTE.dark }}>
                      <i className="fa-solid fa-sliders" style={{ color: PALETTE.matcha }}></i>
                      {isEn ? 'Detected Foods (Adjust Grams)' : 'Makanan Terdeteksi (Sesuaikan Gram)'}
                    </h4>
                    <p className="text-[10px] font-medium mt-0.5" style={{ color: 'rgba(18, 63, 27, 0.68)' }}>
                      {isEn
                        ? 'Adjust gram weights or add missing items for higher accuracy.'
                        : 'Ubah berat gram atau tambah item jika belum sesuai agar lebih akurat.'}
                    </p>
                  </div>
                  <span
                    className="text-[9px] font-extrabold px-2 py-0.5 rounded-full shrink-0"
                    style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
                  >
                    {editableFoodItems.length} Item
                  </span>
                </div>

                {/* Editable List of Detected Foods */}
                <div className="space-y-2">
                  {editableFoodItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl p-2 bg-white flex items-center gap-1.5 shadow-2xs"
                      style={{ border: `1px solid ${PALETTE.cream}` }}
                    >
                      <div className="flex-1 min-w-0">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateFoodItem(item.id, 'name', e.target.value)}
                          className="w-full text-xs font-bold bg-transparent focus:outline-none truncate"
                          style={{ color: PALETTE.dark }}
                          placeholder="Nama makanan"
                        />
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9.5px] font-extrabold" style={{ color: PALETTE.matcha }}>
                            {item.calories} Kkal
                          </span>
                          {item.kcalPer100g && (
                            <span className="text-[8.5px] font-semibold" style={{ color: 'rgba(18, 63, 27, 0.55)' }}>
                              • {item.kcalPer100g} Kkal/100g ({item.refSource || 'TKPI'})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Stepper - / Gram Input / + */}
                      <div
                        className="flex items-center rounded-lg p-0.5 shrink-0"
                        style={{ backgroundColor: PALETTE.softCream, border: `1px solid ${PALETTE.mint}` }}
                      >
                        <button
                          type="button"
                          onClick={() => handleStepFoodGrams(item.id, -10)}
                          className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black cursor-pointer"
                          style={{ color: PALETTE.dark }}
                          title="-10 gram"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.grams}
                          onChange={(e) => handleUpdateFoodItem(item.id, 'grams', e.target.value)}
                          className="w-11 text-center text-xs font-extrabold bg-transparent focus:outline-none"
                          style={{ color: PALETTE.dark }}
                        />
                        <span className="text-[10px] font-bold pr-1" style={{ color: 'rgba(18, 63, 27, 0.6)' }}>
                          g
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStepFoodGrams(item.id, 10)}
                          className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black cursor-pointer"
                          style={{ color: PALETTE.dark }}
                          title="+10 gram"
                        >
                          +
                        </button>
                      </div>

                      {/* Delete Item Button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveFoodItem(item.id)}
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] cursor-pointer shrink-0 hover:bg-red-50 text-red-500"
                        title="Hapus item"
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Quick Add Missing Food Item Row */}
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newFoodName}
                    onChange={(e) => setNewFoodName(e.target.value)}
                    placeholder={isEn ? '+ Add food (e.g. Potato)' : '+ Tambah makanan (misal: Kentang)'}
                    className="flex-1 min-w-0 rounded-xl px-2.5 py-2 text-[11px] font-semibold bg-white focus:outline-none"
                    style={{ color: PALETTE.dark, border: `1px solid ${PALETTE.mint}` }}
                  />
                  <div
                    className="flex items-center rounded-xl px-2 py-2 bg-white shrink-0"
                    style={{ border: `1px solid ${PALETTE.mint}` }}
                  >
                    <input
                      type="number"
                      min="1"
                      value={newFoodGrams}
                      onChange={(e) => setNewFoodGrams(e.target.value)}
                      className="w-10 text-center text-[11px] font-bold bg-transparent focus:outline-none"
                      style={{ color: PALETTE.dark }}
                    />
                    <span className="text-[10px] font-bold" style={{ color: 'rgba(18, 63, 27, 0.6)' }}>
                      g
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddFoodItem}
                    disabled={!newFoodName.trim()}
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0 cursor-pointer disabled:opacity-45"
                    style={{ backgroundColor: PALETTE.matcha }}
                    title="Tambah ke daftar"
                  >
                    <i className="fa-solid fa-plus"></i>
                  </button>
                </div>

                {/* Recalculate with Adjusted Grams Button */}
                <button
                  type="button"
                  disabled={editableFoodItems.length === 0 || isRecalculating}
                  onClick={handleRecalculateNutrition}
                  className="pressable w-full py-2.5 px-3 rounded-xl text-xs font-extrabold text-white flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: PALETTE.dark }}
                >
                  {isRecalculating ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      <span>{isEn ? 'Recalculating Calories...' : 'Menghitung Ulang Kalori...'}</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-arrows-rotate" style={{ color: PALETTE.mint }}></i>
                      <span>{isEn ? 'Recalculate with AI Accuracy' : 'Hitung Ulang Kalori Lebih Akurat'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Key Info Grid (For Bahan, Penyimpanan, Dapur, Kemasan) */
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl p-2.5" style={{ backgroundColor: PALETTE.softCream, border: `1px solid ${PALETTE.cream}` }}>
                <span className="text-[9px] font-extrabold uppercase block" style={{ color: 'rgba(18, 63, 27, 0.6)' }}>
                  {isEn ? 'Temp / Storage' : 'Suhu / Penyimpanan'}
                </span>
                <span className="text-[11px] font-bold mt-0.5 block" style={{ color: PALETTE.dark }}>
                  {analysisResult.temp}
                </span>
              </div>
              <div className="rounded-2xl p-2.5" style={{ backgroundColor: PALETTE.softCream, border: `1px solid ${PALETTE.cream}` }}>
                <span className="text-[9px] font-extrabold uppercase block" style={{ color: 'rgba(18, 63, 27, 0.6)' }}>
                  {isEn ? 'Material / Safe Limit' : 'Material / Batas Aman'}
                </span>
                <span className="text-[11px] font-bold mt-0.5 block" style={{ color: PALETTE.dark }}>
                  {analysisResult.packaging}
                </span>
              </div>
            </div>
          )}

          {/* 3 Hazard Risks (Specific to Bahan) */}
          {selectedCategory === 'bahan' &&
            (analysisResult.cemaranFisik || analysisResult.cemaranKimia || analysisResult.cemaranMikrobiologi) && (
              <div className="space-y-2 pt-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider block" style={{ color: 'rgba(18, 63, 27, 0.65)' }}>
                  {isEn ? 'Critical Control Points (CCP)' : 'Identifikasi Titik Kritis (CCP)'}
                </span>
                {analysisResult.cemaranFisik && (
                  <div className="rounded-2xl p-2.5 text-[11px]" style={{ backgroundColor: PALETTE.softCream }}>
                    <strong style={{ color: PALETTE.dark }}>{isEn ? 'Physical Hazard: ' : 'Cemaran Fisik: '}</strong>
                    <span style={{ color: 'rgba(18, 63, 27, 0.8)' }}>{analysisResult.cemaranFisik}</span>
                  </div>
                )}
                {analysisResult.cemaranKimia && (
                  <div className="rounded-2xl p-2.5 text-[11px]" style={{ backgroundColor: PALETTE.softCream }}>
                    <strong style={{ color: PALETTE.dark }}>{isEn ? 'Chemical Hazard: ' : 'Cemaran Kimia: '}</strong>
                    <span style={{ color: 'rgba(18, 63, 27, 0.8)' }}>{analysisResult.cemaranKimia}</span>
                  </div>
                )}
                {analysisResult.cemaranMikrobiologi && (
                  <div className="rounded-2xl p-2.5 text-[11px]" style={{ backgroundColor: PALETTE.softCream }}>
                    <strong style={{ color: PALETTE.dark }}>{isEn ? 'Microbiological Hazard: ' : 'Cemaran Mikrobiologi: '}</strong>
                    <span style={{ color: 'rgba(18, 63, 27, 0.8)' }}>{analysisResult.cemaranMikrobiologi}</span>
                  </div>
                )}
              </div>
            )}

          {/* Recommendation Box */}
          <div
            className="rounded-2xl p-3 text-xs space-y-1"
            style={{
              backgroundColor: PALETTE.cream,
              border: `1px solid ${PALETTE.mint}`,
              color: PALETTE.dark,
            }}
          >
            <p className="font-extrabold flex items-center gap-1.5">
              <i className="fa-solid fa-lightbulb" style={{ color: PALETTE.matcha }}></i>
              {analysisResult.adviceTitle || 'Rekomendasi Tindakan'}
            </p>
            <p className="text-[11px] leading-relaxed">{analysisResult.adviceText}</p>
          </div>
        </div>
      )}
    </section>
  );
}
