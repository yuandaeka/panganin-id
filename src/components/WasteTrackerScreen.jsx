import React, { useState, useEffect, useRef, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../context/LanguageContext';

const PALETTE = {
  dark: '#123F1B',
  mint: '#BDD3A7',
  cream: '#E8EDD6',
  matcha: '#90AD2E',
  softCream: '#F7F9F0',
};

const RECYCLE_CENTERS = [
  {
    id: 'eco-enzym',
    name: 'CV EcoEnzym Surakarta',
    hours: 'Buka 08:00 - 17:00',
    address: 'Jl. Slamet Riyadi No. 210, Laweyan',
    accepts: ['organik', 'umum'],
    acceptsLabel: 'Sisa Sayur, Buah & Organik',
    pointsRate: '10 Poin/kg',
    coords: [-7.5685, 110.8055],
    image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'gubuk-asri',
    name: 'Sentra Recycle Gubuk Asri',
    hours: 'Buka 09:00 - 21:00',
    address: 'Jl. Adi Sucipto No. 45, Banjarsari',
    accepts: ['plastik', 'kardus', 'umum'],
    acceptsLabel: 'Plastik Kemas, Kardus & Botol',
    pointsRate: '12 Poin/kg',
    coords: [-7.5515, 110.8185],
    image: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'maggot-bsf',
    name: 'Bank Sampah Maggot BSF',
    hours: 'Buka 07:00 - 16:00',
    address: 'Jl. Ir. Sutami No. 92, Jebres',
    accepts: ['organik'],
    acceptsLabel: 'Sisa Makanan & Limbah Dapur',
    pointsRate: '15 Poin/kg',
    coords: [-7.5582, 110.8485],
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'jelantah-bersih',
    name: 'Koperasi Jelantah Bersih',
    hours: 'Buka 08:30 - 19:00',
    address: 'Jl. Veteran No. 114, Serengan',
    accepts: ['jelantah', 'b3'],
    acceptsLabel: 'Minyak Jelantah & Limbah B3',
    pointsRate: '20 Poin/L',
    coords: [-7.5825, 110.8245],
    image: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&q=80&w=600',
  },
  {
    id: 'rumah-kompos',
    name: 'Rumah Kompos Mojosongo',
    hours: 'Buka 08:00 - 18:00',
    address: 'Jl. Brigjen Katamso No. 18, Mojosongo',
    accepts: ['organik', 'kardus', 'umum'],
    acceptsLabel: 'Daun, Sayur Layu & Kompos',
    pointsRate: '10 Poin/kg',
    coords: [-7.5435, 110.8385],
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&q=80&w=600',
  },
];

const WASTE_SERVICES = [
  {
    id: 'organik',
    label: 'Organik',
    icon: 'fa-apple-whole',
    desc: 'Sisa sayur, buah, nasi & bahan basah → Kompos / Maggot BSF',
    defaultPartnerId: 'eco-enzym',
  },
  {
    id: 'jelantah',
    label: 'Jelantah',
    icon: 'fa-droplet',
    desc: 'Minyak goreng bekas masak → Pengolahan Biodiesel',
    defaultPartnerId: 'jelantah-bersih',
  },
  {
    id: 'plastik',
    label: 'Plastik',
    icon: 'fa-bottle-water',
    desc: 'Botol PET, wadah PP & kemasan bersih → Daur ulang',
    defaultPartnerId: 'gubuk-asri',
  },
  {
    id: 'b3',
    label: 'Limbah B3',
    icon: 'fa-flask',
    desc: 'Kaleng aerosol, pembersih kimia & baterai → Penanganan khusus',
    defaultPartnerId: 'jelantah-bersih',
  },
  {
    id: 'kardus',
    label: 'Kardus',
    icon: 'fa-box-open',
    desc: 'Karton pengiriman bahan baku & kertas kraft → Pulp kertas',
    defaultPartnerId: 'gubuk-asri',
  },
  {
    id: 'umum',
    label: 'Daur Ulang',
    icon: 'fa-recycle',
    desc: 'Campuran terpilah siap angkut → Sentra Bank Sampah',
    defaultPartnerId: 'rumah-kompos',
  },
];

const ECO_STORIES = [
  {
    id: 'story-1',
    title: 'Kurangi Plastik di Dapur MBG',
    tag: 'Zero Waste',
    image: 'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&q=80&w=500',
  },
  {
    id: 'story-2',
    title: 'Ubah Sisa Sayur Jadi Eco-Enzyme',
    tag: 'Upcycle',
    image: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&q=80&w=500',
  },
  {
    id: 'story-3',
    title: 'Maggot BSF Solusi Sisa Pangan',
    tag: 'Sirkular',
    image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=500',
  },
];

const MATCH_INSTITUTIONS = [
  {
    id: 'inst-maggot',
    centerId: 'maggot-bsf',
    name: 'Penangkaran Maggot BSF Solo',
    instType: 'Penangkaran Maggot BSF',
    categories: ['organik', 'umum'],
    keywords: ['nasi', 'makanan', 'sisa', 'lauk', 'daging', 'ikan', 'ayam', 'sayur', 'basah'],
    address: 'Jl. Ir. Sutami No. 92, Jebres',
    hours: '07:00 - 16:00',
    distance: '1.8 km',
    pointsRate: '15 Poin/kg',
    matchBase: 97,
  },
  {
    id: 'inst-ecoenzym',
    centerId: 'eco-enzym',
    name: 'CV EcoEnzym Surakarta',
    instType: 'Instansi Pengolah Eco-Enzyme',
    categories: ['organik', 'umum'],
    keywords: ['buah', 'kulit', 'sayur', 'jeruk', 'apel', 'nanas', 'segar'],
    address: 'Jl. Slamet Riyadi No. 210, Laweyan',
    hours: '08:00 - 17:00',
    distance: '1.2 km',
    pointsRate: '10 Poin/kg',
    matchBase: 95,
  },
  {
    id: 'inst-kompos',
    centerId: 'rumah-kompos',
    name: 'Rumah Kompos Mojosongo',
    instType: 'Unit Pengolahan Kompos',
    categories: ['organik', 'kardus', 'umum'],
    keywords: ['daun', 'sayur', 'layu', 'kompos', 'ampas', 'kopi', 'teh'],
    address: 'Jl. Brigjen Katamso No. 18, Mojosongo',
    hours: '08:00 - 18:00',
    distance: '2.5 km',
    pointsRate: '10 Poin/kg',
    matchBase: 91,
  },
  {
    id: 'inst-jelantah',
    centerId: 'jelantah-bersih',
    name: 'Koperasi Jelantah Bersih Solo',
    instType: 'Pengumpul Biodiesel Resmi',
    categories: ['jelantah', 'b3'],
    keywords: ['minyak', 'jelantah', 'goreng', 'lemak', 'oli'],
    address: 'Jl. Veteran No. 114, Serengan',
    hours: '08:30 - 19:00',
    distance: '1.6 km',
    pointsRate: '20 Poin/L',
    matchBase: 98,
  },
  {
    id: 'inst-biodiesel',
    centerId: 'jelantah-bersih',
    name: 'PT Energi Hijau Nusantara Hub',
    instType: 'Instansi Pengolah Biodiesel',
    categories: ['jelantah'],
    keywords: ['minyak', 'jelantah', 'goreng', 'curah'],
    address: 'Jl. Adi Sumarmo No. 78, Colomadu',
    hours: '08:00 - 17:00',
    distance: '3.1 km',
    pointsRate: '22 Poin/L',
    matchBase: 94,
  },
  {
    id: 'inst-gubuk',
    centerId: 'gubuk-asri',
    name: 'Sentra Recycle Gubuk Asri',
    instType: 'Bank Sampah & Cacah Plastik',
    categories: ['plastik', 'kardus', 'umum'],
    keywords: ['botol', 'plastik', 'pet', 'pp', 'gelas', 'wadah', 'kardus', 'karton'],
    address: 'Jl. Adi Sucipto No. 45, Banjarsari',
    hours: '09:00 - 21:00',
    distance: '1.4 km',
    pointsRate: '12 Poin/kg',
    matchBase: 96,
  },
  {
    id: 'inst-plastik-sejahtera',
    centerId: 'gubuk-asri',
    name: 'Koperasi Daur Ulang Plastik Sejahtera',
    instType: 'Instansi Daur Ulang PET & PP',
    categories: ['plastik'],
    keywords: ['botol', 'plastik', 'hdpe', 'kemasan', 'kresek'],
    address: 'Jl. Raya Solo-Baki No. 33, Sukoharjo',
    hours: '08:00 - 17:00',
    distance: '2.9 km',
    pointsRate: '14 Poin/kg',
    matchBase: 93,
  },
  {
    id: 'inst-dlh-b3',
    centerId: 'jelantah-bersih',
    name: 'Unit Pengelola Limbah B3 DLH Solo',
    instType: 'Instansi Pemerintah (DLH)',
    categories: ['b3'],
    keywords: ['kimia', 'baterai', 'kaleng', 'aerosol', 'pembersih', 'lampu'],
    address: 'Jl. Menteri Supeno No. 10, Manahan',
    hours: '08:00 - 15:30',
    distance: '2.0 km',
    pointsRate: '25 Poin/kg',
    matchBase: 97,
  },
  {
    id: 'inst-pulp',
    centerId: 'gubuk-asri',
    name: 'UD Karya Pulp & Karton Solo',
    instType: 'Pabrik Daur Ulang Kertas',
    categories: ['kardus', 'umum'],
    keywords: ['kardus', 'karton', 'kertas', 'box', 'kotak', 'kraft'],
    address: 'Jl. Raya Palur Km 5, Karanganyar',
    hours: '07:30 - 16:30',
    distance: '3.8 km',
    pointsRate: '11 Poin/kg',
    matchBase: 94,
  },
  {
    id: 'inst-bsi',
    centerId: 'rumah-kompos',
    name: 'Bank Sampah Induk Surakarta',
    instType: 'Instansi Daur Ulang Kota',
    categories: ['umum', 'plastik', 'kardus'],
    keywords: ['campur', 'umum', 'terpilah', 'botol', 'kertas'],
    address: 'Jl. Kyai Mojo No. 55, Pasar Kliwon',
    hours: '08:00 - 16:00',
    distance: '2.2 km',
    pointsRate: '10 Poin/kg',
    matchBase: 92,
  },
];

function createRecycleBinPin(center, isSelected) {
  const html = `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
      ${
        isSelected
          ? `<div style="background:#123F1B;color:#E8EDD6;font-weight:800;font-size:10px;padding:3px 9px;border-radius:9999px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.22);margin-bottom:4px;border:1.5px solid #BDD3A7;">${center.name}</div>`
          : ''
      }
      <div style="
        width:${isSelected ? '34px' : '28px'};
        height:${isSelected ? '34px' : '28px'};
        border-radius:10px;
        background:${isSelected ? '#90AD2E' : '#123F1B'};
        color:#FFFFFF;
        border:2.5px solid #FFFFFF;
        box-shadow:0 5px 14px rgba(18,63,27,0.38);
        display:flex;align-items:center;justify-content:center;
      ">
        <i class="fa-solid fa-trash-can-arrow-up" style="font-size:${isSelected ? '14px' : '12px'};"></i>
      </div>
    </div>
  `;

  return L.divIcon({
    className: 'panganify-pin',
    html,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function WasteTrackerScreen({
  onBackToHome,
  onSubmitWaste,
  totalWeight = 325,
  totalPoints = 4500,
}) {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState('map'); // 'map' (Peta Daur Ulang) | 'match' (Cocokkan Sampah)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCenterId, setSelectedCenterId] = useState(RECYCLE_CENTERS[0].id);

  // Cocokkan Sampah CMS Form & AI Matching state
  const [selectedWasteId, setSelectedWasteId] = useState(null);
  const [wastePhotoUrl, setWastePhotoUrl] = useState(null);
  const [wasteNameInput, setWasteNameInput] = useState('');
  const [wasteAmountInput, setWasteAmountInput] = useState('');
  const [wasteUnit, setWasteUnit] = useState('kg'); // 'kg' | 'pcs'
  const [isMatchingAi, setIsMatchingAi] = useState(false);
  const [matchedInstitutions, setMatchedInstitutions] = useState([]);
  const [submittedInstId, setSubmittedInstId] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const photoGalleryRef = useRef(null);
  const photoCameraRef = useRef(null);
  const matchResultRef = useRef(null);

  const filteredCenters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return RECYCLE_CENTERS;
    return RECYCLE_CENTERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.acceptsLabel.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeWasteObj = WASTE_SERVICES.find((w) => w.id === selectedWasteId) || null;

  // Initialize bright OpenStreetMap Leaflet map when on 'map' tab
  useEffect(() => {
    if (activeTab !== 'map') {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersRef.current = [];
      }
      return;
    }

    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-7.562, 110.824],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    }).addTo(map);

    mapInstanceRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersRef.current = [];
    };
  }, [activeTab]);

  // Sync recycle center markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    filteredCenters.forEach((center) => {
      const isSelected = center.id === selectedCenterId;
      const marker = L.marker(center.coords, {
        icon: createRecycleBinPin(center, isSelected),
        zIndexOffset: isSelected ? 1000 : 100,
      }).addTo(map);

      marker.on('click', () => {
        setSelectedCenterId(center.id);
        map.flyTo(center.coords, 14, { duration: 0.6 });
      });

      markersRef.current.push(marker);
    });
  }, [filteredCenters, selectedCenterId, activeTab]);

  const handleSelectCenterOnMap = (center) => {
    setSelectedCenterId(center.id);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(center.coords, 14, { duration: 0.6 });
    }
  };

  const handleSelectWasteService = (service) => {
    setSelectedWasteId(service.id);
    setMatchedInstitutions([]);
    setSubmittedInstId(null);
  };

  const handleOpenMatchFromCenter = (center, e) => {
    if (e) e.stopPropagation();
    setSelectedWasteId(center.accepts[0] || 'organik');
    setMatchedInstitutions([]);
    setSubmittedInstId(null);
    setActiveTab('match');
  };

  const handleWastePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setWastePhotoUrl(ev.target.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const isMatchFormReady =
    Boolean(selectedWasteId) &&
    wasteNameInput.trim().length > 0 &&
    Number(wasteAmountInput) > 0 &&
    !isMatchingAi;

  const handleRunAiMatch = (e) => {
    e.preventDefault();
    if (!isMatchFormReady) return;

    setIsMatchingAi(true);
    setMatchedInstitutions([]);
    setSubmittedInstId(null);

    setTimeout(() => {
      const lowerText = wasteNameInput.trim().toLowerCase();
      const candidates = MATCH_INSTITUTIONS.filter((inst) =>
        inst.categories.includes(selectedWasteId)
      ).map((inst) => {
        const keywordHits = inst.keywords.filter((kw) => lowerText.includes(kw)).length;
        const score = Math.min(99, inst.matchBase + keywordHits * 2);
        return { ...inst, matchScore: score };
      });

      candidates.sort((a, b) => b.matchScore - a.matchScore);
      setMatchedInstitutions(candidates);
      setIsMatchingAi(false);

      setTimeout(() => {
        matchResultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }, 550);
  };

  const handleDepositToInstitution = (inst) => {
    const rawNum = Math.max(1, Number(wasteAmountInput) || 1);
    const weightEquivalent = wasteUnit === 'kg' ? rawNum : Math.max(1, Math.round(rawNum * 0.2));
    setSubmittedInstId(inst.id);
    if (onSubmitWaste) {
      onSubmitWaste(
        weightEquivalent,
        `${wasteNameInput.trim()} (${rawNum} ${wasteUnit})`,
        inst.name
      );
    }
  };

  const handleFocusOnMap = (centerId) => {
    setSelectedCenterId(centerId);
    setActiveTab('map');
  };

  // Creative Underline-Accent Tab Bar (Distinct from Find Supply's pill switcher!)
  const renderCreativeTabBar = () => (
    <div
      className="grid grid-cols-2 gap-2 px-4 pt-2 pb-2"
      style={{ borderBottom: `1px solid rgba(189, 211, 167, 0.65)` }}
    >
      {[
        { id: 'map', label: isEn ? 'Recycle Map' : 'Peta Daur Ulang', icon: 'fa-map-location-dot' },
        { id: 'match', label: isEn ? 'Match Waste' : 'Cocokkan Sampah', icon: 'fa-recycle' },
      ].map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className="relative flex items-center justify-center gap-2 py-2 px-2 rounded-t-2xl transition-all-300 cursor-pointer"
            style={{
              backgroundColor: isActive ? '#FFFFFF' : 'transparent',
              color: isActive ? PALETTE.dark : 'rgba(18, 63, 27, 0.58)',
            }}
          >
            <span
              className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] transition-all"
              style={{
                backgroundColor: isActive ? PALETTE.matcha : PALETTE.cream,
                color: isActive ? '#FFFFFF' : PALETTE.dark,
              }}
            >
              <i className={`fa-solid ${tab.icon}`}></i>
            </span>
            <span className="text-xs font-extrabold whitespace-nowrap">{tab.label}</span>

            {/* Active Bottom Indicator Bar */}
            {isActive && (
              <span
                className="absolute bottom-0 left-3 right-3 h-[3px] rounded-full"
                style={{ backgroundColor: PALETTE.dark }}
              ></span>
            )}
          </button>
        );
      })}
    </div>
  );

  // =========================================================================
  // TAB 1: PETA DAUR ULANG (Reference Image 1 - Peta RecyClean Style)
  // =========================================================================
  if (activeTab === 'map') {
    return (
      <section
        id="screen-waste"
        className="relative w-full flex flex-col overflow-hidden animate-[fadeIn_0.25s_ease-out]"
        style={{ height: '100dvh', backgroundColor: PALETTE.softCream }}
      >
        {/* Top Soft Matcha-to-White Fade Header (Reference Image 1) */}
        <div
          className="relative z-[650] shrink-0"
          style={{
            background: 'linear-gradient(180deg, #BDD3A7 0%, #E8EDD6 55%, #FFFFFF 100%)',
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          }}
        >
          <div className="px-4 pb-1 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHome}
              className="w-9 h-9 rounded-full bg-white/85 flex items-center justify-center shadow-xs cursor-pointer shrink-0"
              style={{ color: PALETTE.dark }}
              title="Kembali ke Beranda"
            >
              <i className="fa-solid fa-arrow-left text-sm"></i>
            </button>
            <div className="min-w-0">
              <h2
                className="font-display text-base font-extrabold leading-tight truncate"
                style={{ color: PALETTE.dark }}
              >
                {isEn ? 'Recycle Map' : 'Peta Daur Ulang'}
              </h2>
              <p
                className="text-[11px] font-medium truncate"
                style={{ color: 'rgba(18, 63, 27, 0.78)' }}
              >
                {isEn
                  ? 'Find Drop Off points and Pick Up services near you.'
                  : 'Temukan titik Drop Off dan layanan Pick Up di sekitarmu.'}
              </p>
            </div>
          </div>

          {/* Creative Tab Switcher */}
          {renderCreativeTabBar()}
        </div>

        {/* Full-Flex Bright Leaflet Map Area */}
        <div className="relative flex-1 w-full overflow-hidden">
          <div
            ref={mapContainerRef}
            className="panganify-map absolute inset-0 w-full h-full z-0"
          />

          {/* Floating Clean White Search Input Bar (Reference Image 1) */}
          <div className="absolute top-3 inset-x-4 z-[600]">
            <div
              className="bg-white/95 backdrop-blur-sm rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 shadow-md"
              style={{ border: `1px solid ${PALETTE.cream}` }}
            >
              <i
                className="fa-solid fa-magnifying-glass text-xs shrink-0"
                style={{ color: 'rgba(18, 63, 27, 0.45)' }}
              ></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search Recycle Centers...' : 'Cari Sentra Recycle...'}
                className="flex-1 bg-transparent text-xs font-semibold focus:outline-none min-w-0"
                style={{ color: PALETTE.dark }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs cursor-pointer"
                  style={{ color: 'rgba(18, 63, 27, 0.5)' }}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom White Sheet: "Sentra Recycle Terdekat" (Reference Image 1) */}
        <div
          className="fixed left-0 right-0 w-full md:max-w-[460px] mx-auto z-[620] bg-white rounded-t-[26px] shadow-[0_-8px_28px_rgba(18,63,27,0.12)] pt-2.5 px-4"
          style={{
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 62px)',
            paddingBottom: '14px',
            borderTop: `1px solid ${PALETTE.cream}`,
          }}
        >
          {/* Subtle Sheet Handle */}
          <div
            className="w-10 h-1 rounded-full mx-auto mb-2.5"
            style={{ backgroundColor: PALETTE.mint }}
          ></div>

          <div className="flex items-center justify-between mb-2.5">
            <h3 className="font-display text-sm font-extrabold" style={{ color: PALETTE.dark }}>
              {isEn ? 'Nearest Recycle Centers' : 'Sentra Recycle Terdekat'}
            </h3>
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              {filteredCenters.length} {isEn ? 'Locations' : 'Lokasi'}
            </span>
          </div>

          {/* Horizontal Scrollable Recycle Center Cards (Reference Image 1 Card Layout) */}
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-0.5">
            {filteredCenters.map((center) => {
              const isSelected = center.id === selectedCenterId;
              return (
                <div
                  key={center.id}
                  onClick={() => handleSelectCenterOnMap(center)}
                  className="shrink-0 w-[198px] rounded-2xl p-2 bg-white cursor-pointer transition-all"
                  style={{
                    border: isSelected
                      ? `1.8px solid ${PALETTE.matcha}`
                      : `1px solid ${PALETTE.cream}`,
                    boxShadow: isSelected
                      ? '0 6px 16px -4px rgba(18, 63, 27, 0.14)'
                      : '0 2px 8px rgba(18, 63, 27, 0.05)',
                  }}
                >
                  {/* Top Photo */}
                  <div className="w-full h-22 rounded-xl overflow-hidden bg-slate-100 mb-2 relative">
                    <img
                      src={center.image}
                      alt={center.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      className="absolute top-1.5 right-1.5 text-[9px] font-extrabold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: PALETTE.dark, color: PALETTE.cream }}
                    >
                      {center.pointsRate}
                    </span>
                  </div>

                  {/* Hours + Name + Address */}
                  <p
                    className="text-[10px] font-extrabold leading-tight"
                    style={{ color: PALETTE.matcha }}
                  >
                    {center.hours}
                  </p>
                  <h4
                    className="font-display text-xs font-extrabold leading-snug truncate mt-0.5"
                    style={{ color: PALETTE.dark }}
                  >
                    {center.name}
                  </h4>
                  <p
                    className="text-[10px] font-medium truncate mt-0.5 flex items-center gap-1"
                    style={{ color: 'rgba(18, 63, 27, 0.65)' }}
                  >
                    <i className="fa-solid fa-location-dot text-[9px]" style={{ color: PALETTE.dark }}></i>
                    <span className="truncate">{center.address}</span>
                  </p>

                  {/* Quick Setor Action */}
                  <button
                    type="button"
                    onClick={(e) => handleOpenMatchFromCenter(center, e)}
                    className="pressable w-full mt-2 py-1.5 rounded-xl text-[10px] font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: PALETTE.dark }}
                  >
                    {isEn ? 'Deposit Here' : 'Setor ke Sini'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // TAB 2: COCOKKAN SAMPAH (Reference Image 2 - Eco Impact + 6 Circular Grid)
  // =========================================================================
  return (
    <section
      id="screen-waste-match"
      className="min-h-full animate-[fadeIn_0.25s_ease-out]"
      style={{
        backgroundColor: '#FFFFFF',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 104px)',
      }}
    >
      {/* Top Header + Creative Tab Bar */}
      <div
        style={{
          background: 'linear-gradient(180deg, #E8EDD6 0%, #FFFFFF 100%)',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        }}
      >
        <div className="px-4 pb-1 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHome}
              className="w-9 h-9 rounded-full flex items-center justify-center shadow-xs cursor-pointer shrink-0"
              style={{ backgroundColor: '#FFFFFF', color: PALETTE.dark }}
              title="Kembali ke Beranda"
            >
              <i className="fa-solid fa-arrow-left text-sm"></i>
            </button>
            <div>
              <h2 className="font-display text-base font-extrabold leading-tight" style={{ color: PALETTE.dark }}>
                Waste to Value
              </h2>
              <p className="text-[11px] font-medium" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
                {isEn ? 'Match waste types with certified recycle centers' : 'Cocokkan jenis sampah dengan sentra daur ulang'}
              </p>
            </div>
          </div>
        </div>

        {renderCreativeTabBar()}
      </div>

      {/* Main Content Body */}
      <div className="px-4 pt-4 space-y-5">
        {/* TOP ECO IMPACT SUMMARY CARD (Reference Image 2) */}
        <div
          className="rounded-[26px] p-4 space-y-3.5"
          style={{
            backgroundColor: PALETTE.cream,
            border: `1px solid ${PALETTE.mint}`,
          }}
        >
          {/* Top Row: Rank Badge + Leaf Points + Reward Chest */}
          <div className="flex items-center justify-between gap-2">
            <div
              className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full text-xs font-extrabold shadow-2xs"
              style={{ color: PALETTE.dark }}
            >
              <i className="fa-solid fa-ranking-star text-xs" style={{ color: PALETTE.matcha }}></i>
              <span>#12</span>
            </div>

            <div className="flex items-center gap-2">
              <div
                className="inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full text-xs font-extrabold shadow-2xs"
                style={{ color: PALETTE.dark }}
              >
                <i className="fa-solid fa-leaf text-xs" style={{ color: PALETTE.matcha }}></i>
                <span>{totalPoints.toLocaleString()}</span>
              </div>
              <div
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-2xs"
                style={{ color: PALETTE.dark }}
                title="Reward Ekonomi Sirkular"
              >
                <i className="fa-solid fa-gift text-xs"></i>
              </div>
            </div>
          </div>

          <p className="font-display text-sm font-extrabold px-0.5" style={{ color: PALETTE.dark }}>
            {isEn ? 'Your Kitchen Circular Impact' : 'Dampak Sirkular Dapur Anda'}
          </p>

          {/* 3 White Stat Tiles (Reused | Recycled | Composted) */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Reused', value: `${Math.round(totalWeight * 0.25)}kg`, icon: 'fa-arrows-rotate' },
              { label: 'Recycled', value: `${Math.round(totalWeight * 0.45)}kg`, icon: 'fa-recycle' },
              { label: 'Composted', value: `${Math.round(totalWeight * 0.30)}kg`, icon: 'fa-seedling' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-2xl p-3 text-center space-y-1.5 shadow-2xs"
              >
                <span className="text-[10px] font-bold block" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
                  {stat.label}
                </span>
                <i
                  className={`fa-solid ${stat.icon} text-base block`}
                  style={{ color: PALETTE.matcha }}
                ></i>
                <span className="font-display text-sm font-black block" style={{ color: PALETTE.dark }}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* WASTE COLLECTION SERVICES 3x2 CIRCULAR ICON GRID (Reference Image 2) */}
        <div className="space-y-3">
          <h3 className="font-display text-base font-extrabold" style={{ color: PALETTE.dark }}>
            {isEn ? 'Select Waste Category' : 'Pilih Jenis Sampah'}
          </h3>

          <div className="grid grid-cols-3 gap-y-4 gap-x-3">
            {WASTE_SERVICES.map((srv) => {
              const isSelected = selectedWasteId === srv.id;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => handleSelectWasteService(srv)}
                  className="pressable flex flex-col items-center gap-1.5 cursor-pointer group"
                >
                  <div className="relative">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center transition-all"
                      style={{
                        backgroundColor: isSelected ? PALETTE.dark : PALETTE.cream,
                        color: isSelected ? '#FFFFFF' : PALETTE.dark,
                        border: isSelected
                          ? `2.5px solid ${PALETTE.matcha}`
                          : `1.5px solid ${PALETTE.mint}`,
                      }}
                    >
                      <i className={`fa-solid ${srv.icon} text-2xl group-hover:scale-110 transition-transform`}></i>
                    </div>
                    <span
                      className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-white flex items-center justify-center text-[9px] font-bold shadow-xs"
                      style={{
                        color: PALETTE.dark,
                        border: `1px solid ${PALETTE.mint}`,
                      }}
                    >
                      i
                    </span>
                  </div>
                  <span
                    className="text-xs font-bold text-center leading-tight"
                    style={{ color: isSelected ? PALETTE.dark : 'rgba(18, 63, 27, 0.78)' }}
                  >
                    {srv.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 2: CMS MANUAL INPUT FORM (Appears only after selecting a category) */}
        {!selectedWasteId ? (
          <div
            className="rounded-3xl p-4 text-center space-y-1.5"
            style={{
              backgroundColor: PALETTE.softCream,
              border: `1.5px dashed ${PALETTE.mint}`,
            }}
          >
            <i className="fa-solid fa-hand-pointer text-base" style={{ color: PALETTE.matcha }}></i>
            <p className="text-xs font-extrabold" style={{ color: PALETTE.dark }}>
              {isEn ? 'Select a waste category above' : 'Pilih salah satu kategori sampah di atas'}
            </p>
            <p className="text-[11px] font-medium" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
              {isEn
                ? 'Photo, waste name, & quantity form will appear to match with recycling institutions.'
                : 'Form input foto, nama sampah, & jumlah akan muncul untuk dicocokkan dengan instansi daur ulang.'}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleRunAiMatch}
            className="rounded-3xl p-4 space-y-3.5 fresh-shadow animate-[fadeIn_0.25s_ease-out]"
            style={{
              backgroundColor: PALETTE.softCream,
              border: `1.5px solid ${PALETTE.mint}`,
            }}
          >
            {/* Hidden file inputs for Gallery & Direct Camera */}
            <input
              ref={photoGalleryRef}
              type="file"
              accept="image/*"
              onChange={handleWastePhotoUpload}
              className="hidden"
            />
            <input
              ref={photoCameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleWastePhotoUpload}
              className="hidden"
            />

            {/* Form Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs"
                  style={{ backgroundColor: PALETTE.dark }}
                >
                  <i className={`fa-solid ${activeWasteObj?.icon}`}></i>
                </span>
                <div>
                  <h4 className="font-display text-sm font-extrabold leading-tight" style={{ color: PALETTE.dark }}>
                    Input Sampah {activeWasteObj?.label}
                  </h4>
                  <p className="text-[10px] font-medium" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
                    Isi manual untuk mendapatkan rekomendasi instansi AI
                  </p>
                </div>
              </div>
              <span
                className="text-[9px] font-extrabold px-2.5 py-1 rounded-full shrink-0"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                CMS Input
              </span>
            </div>

            {/* 1. Foto Sampah (Camera or Gallery) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold block" style={{ color: PALETTE.dark }}>
                {isEn ? '1. Waste Photo' : '1. Foto Sampah'}
              </label>

              {wastePhotoUrl ? (
                <div className="relative rounded-2xl overflow-hidden h-36 bg-white" style={{ border: `1.5px solid ${PALETTE.matcha}` }}>
                  <img src={wastePhotoUrl} alt="Foto Sampah" className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 right-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => photoCameraRef.current?.click()}
                      className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-white/95 shadow-sm cursor-pointer"
                      style={{ color: PALETTE.dark }}
                    >
                      <i className="fa-solid fa-camera mr-1"></i>Kamera
                    </button>
                    <button
                      type="button"
                      onClick={() => setWastePhotoUrl(null)}
                      className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-600 text-white shadow-sm cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => photoCameraRef.current?.click()}
                    className="pressable py-2.5 px-3 rounded-2xl text-xs font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    style={{ backgroundColor: PALETTE.dark }}
                  >
                    <i className="fa-solid fa-camera" style={{ color: PALETTE.mint }}></i>
                    Ambil Kamera
                  </button>
                  <button
                    type="button"
                    onClick={() => photoGalleryRef.current?.click()}
                    className="pressable py-2.5 px-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer bg-white"
                    style={{ color: PALETTE.dark, border: `1.5px solid ${PALETTE.mint}` }}
                  >
                    <i className="fa-solid fa-image" style={{ color: PALETTE.matcha }}></i>
                    Upload Foto
                  </button>
                </div>
              )}
            </div>

            {/* 2. Sampahnya Sampah Apa (Typing Manual) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold block" style={{ color: PALETTE.dark }}>
                {isEn ? '2. What Waste Is It?' : '2. Sampahnya Sampah Apa?'} <span style={{ color: PALETTE.matcha }}>*</span>
              </label>
              <input
                type="text"
                value={wasteNameInput}
                onChange={(e) => {
                  setWasteNameInput(e.target.value);
                  setMatchedInstitutions([]);
                }}
                placeholder={`Ketik manual (misal: ${
                  selectedWasteId === 'organik'
                    ? 'Kulit buah & sisa sayur dapur'
                    : selectedWasteId === 'plastik'
                    ? 'Botol plastik PET & wadah PP'
                    : selectedWasteId === 'jelantah'
                    ? 'Minyak goreng bekas penggorengan'
                    : selectedWasteId === 'kardus'
                    ? 'Kardus kemasan bahan baku'
                    : selectedWasteId === 'b3'
                    ? 'Kaleng aerosol & botol pembersih'
                    : 'Sampah terpilah campuran'
                })...`}
                className="w-full rounded-2xl px-3.5 py-2.5 text-xs font-semibold bg-white focus:outline-none"
                style={{
                  color: PALETTE.dark,
                  border: `1.5px solid ${wasteNameInput.trim() ? PALETTE.matcha : PALETTE.mint}`,
                }}
              />
            </div>

            {/* 3. Jumlah (Typing Manual Angka + Satuan Kg / Pcs) */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold block" style={{ color: PALETTE.dark }}>
                {isEn ? '3. Quantity (Kg / Pcs)' : '3. Jumlah Sampah (Kg / Pcs)'} <span style={{ color: PALETTE.matcha }}>*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={wasteAmountInput}
                  onChange={(e) => {
                    setWasteAmountInput(e.target.value);
                    setMatchedInstitutions([]);
                  }}
                  placeholder="Ketik jumlah (misal: 15)"
                  className="flex-1 rounded-2xl px-3.5 py-2.5 text-xs font-bold bg-white focus:outline-none min-w-0"
                  style={{
                    color: PALETTE.dark,
                    border: `1.5px solid ${Number(wasteAmountInput) > 0 ? PALETTE.matcha : PALETTE.mint}`,
                  }}
                />

                {/* Unit Switcher: Kg | Pcs */}
                <div
                  className="p-1 rounded-2xl grid grid-cols-2 gap-1 shrink-0"
                  style={{ backgroundColor: PALETTE.cream, border: `1px solid ${PALETTE.mint}` }}
                >
                  {[
                    { id: 'kg', label: 'Kg' },
                    { id: 'pcs', label: 'Pcs' },
                  ].map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setWasteUnit(u.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all"
                      style={{
                        backgroundColor: wasteUnit === u.id ? PALETTE.dark : 'transparent',
                        color: wasteUnit === u.id ? '#FFFFFF' : PALETTE.dark,
                      }}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit to AI Matcher Button */}
            <button
              type="submit"
              disabled={!isMatchFormReady}
              className="pressable w-full py-3 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm transition-all-300"
              style={{
                backgroundColor: isMatchFormReady
                  ? '#123F1B'
                  : PALETTE.mint,
                color: isMatchFormReady ? '#FFFFFF' : 'rgba(18, 63, 27, 0.55)',
                cursor: isMatchFormReady ? 'pointer' : 'not-allowed',
              }}
            >
              {isMatchingAi ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  <span>{isEn ? 'AI Matching Centers & Institutions...' : 'AI Mencocokkan Penangkaran & Instansi...'}</span>
                </>
              ) : (
                <>
                  <i className="fa-solid fa-wand-magic-sparkles"></i>
                  <span>
                    {isMatchFormReady
                      ? isEn ? 'Match Waste with AI' : 'Cocokkan Sampah dengan AI'
                      : isEn ? 'Fill Waste Name & Quantity First' : 'Isi Nama & Jumlah Sampah Terlebih Dahulu'}
                  </span>
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: AI MATCHED LIST OF PENANGKARAN & INSTANSI (Only shown AFTER manual input + AI match!) */}
        {matchedInstitutions.length > 0 && (
          <div ref={matchResultRef} className="space-y-3 animate-[fadeIn_0.3s_ease-out]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-extrabold flex items-center gap-1.5" style={{ color: PALETTE.dark }}>
                  <i className="fa-solid fa-sparkles" style={{ color: PALETTE.matcha }}></i>
                  {isEn ? 'Recommended Recycling Partners' : 'Rekomendasi Penangkaran & Instansi'}
                </h3>
                <p className="text-[11px] font-medium" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
                  Cocok untuk <strong>{wasteNameInput}</strong> ({wasteAmountInput} {wasteUnit})
                </p>
              </div>
              <span
                className="text-[10px] font-extrabold px-2.5 py-1 rounded-full shrink-0"
                style={{ backgroundColor: PALETTE.matcha, color: '#FFFFFF' }}
              >
                {matchedInstitutions.length} Mitra
              </span>
            </div>

            <div className="space-y-2.5">
              {matchedInstitutions.map((inst) => {
                const isDone = submittedInstId === inst.id;
                return (
                  <div
                    key={inst.id}
                    className="rounded-3xl p-3.5 bg-white fresh-shadow space-y-2.5"
                    style={{
                      border: isDone
                        ? `2px solid ${PALETTE.matcha}`
                        : `1.5px solid ${PALETTE.mint}`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className="text-[9px] font-extrabold px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: PALETTE.matcha, color: '#FFFFFF' }}
                          >
                            {inst.matchScore}% Cocok
                          </span>
                          <span
                            className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
                          >
                            {inst.instType}
                          </span>
                        </div>
                        <h4 className="font-display text-sm font-extrabold leading-snug" style={{ color: PALETTE.dark }}>
                          {inst.name}
                        </h4>
                        <p className="text-[10px] font-medium mt-0.5 flex items-center gap-1" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
                          <i className="fa-solid fa-location-dot text-[9px]" style={{ color: PALETTE.matcha }}></i>
                          <span className="truncate">{inst.address} • {inst.distance}</span>
                        </p>
                      </div>

                      <span
                        className="text-[10px] font-extrabold px-2.5 py-1 rounded-xl shrink-0"
                        style={{ backgroundColor: PALETTE.softCream, color: PALETTE.dark, border: `1px solid ${PALETTE.cream}` }}
                      >
                        {inst.pointsRate}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => handleDepositToInstitution(inst)}
                        className="pressable py-2 px-3 rounded-xl text-[11px] font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                        style={{ backgroundColor: isDone ? PALETTE.matcha : PALETTE.dark }}
                      >
                        <i className={`fa-solid ${isDone ? 'fa-circle-check' : 'fa-truck-fast'}`}></i>
                        <span>{isDone ? 'Terkirim!' : 'Setor ke Sini'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFocusOnMap(inst.centerId)}
                        className="pressable py-2 px-3 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                        style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
                      >
                        <i className="fa-solid fa-map-location-dot" style={{ color: PALETTE.matcha }}></i>
                        <span>Lihat di Peta</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RECENT STORIES (Reference Image 2 Bottom Section) */}
        <div className="space-y-2.5">
          <h3 className="font-display text-base font-extrabold" style={{ color: PALETTE.dark }}>
            {isEn ? 'Recycling Stories' : 'Cerita Daur Ulang'}
          </h3>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {ECO_STORIES.map((story) => (
              <div
                key={story.id}
                className="shrink-0 w-52 h-32 rounded-2xl overflow-hidden relative shadow-sm"
              >
                <img
                  src={story.image}
                  alt={story.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#123F1B]/90 via-[#123F1B]/25 to-transparent"></div>
                <span
                  className="absolute top-2.5 left-2.5 text-[9px] font-extrabold px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: PALETTE.matcha, color: '#FFFFFF' }}
                >
                  {story.tag}
                </span>
                <p className="absolute bottom-2.5 inset-x-3 font-display text-xs font-extrabold text-white leading-snug">
                  {story.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
