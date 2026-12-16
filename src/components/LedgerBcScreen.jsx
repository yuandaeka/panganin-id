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

const SUPPLIERS = [
  {
    id: 'koperasi-rejo',
    name: 'Koperasi Tani Rejo',
    tag: 'Organik • Petani Langsung',
    rating: 4.9,
    reviews: 312,
    distance: '0.8 km',
    eta: '15 mnt',
    address: 'Jl. Sutan Syahrir No. 42, Pasar Legi, Surakarta',
    hours: '05:00 – 18:00 WIB',
    hoursSub: 'Sen–Min • Pengiriman dingin & verifikasi Blockchain',
    phone: '+62 812-2710-8832',
    ledgerId: '#BC-83921',
    coords: [-7.5582, 110.8241],
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=700',
    items: [
      { name: 'Beras Organik Boyolali', price: 'Rp 13.500', unit: 'kg', stock: '450 kg', badge: '98% match' },
      { name: 'Bawang Merah Brebes', price: 'Rp 34.000', unit: 'kg', stock: '120 kg', badge: 'Local' },
      { name: 'Kubis & Kol Segar', price: 'Rp 9.000', unit: 'kg', stock: '200 kg', badge: 'Organic' },
    ],
  },
  {
    id: 'peternakan-mandiri',
    name: 'Peternak Ayam Mandiri',
    tag: 'Halal • Rantai Dingin',
    rating: 4.8,
    reviews: 245,
    distance: '1.4 km',
    eta: '20 mnt',
    address: 'Jl. Dr. Radjiman No. 118, Laweyan, Surakarta',
    hours: '04:30 – 17:00 WIB',
    hoursSub: 'Sen–Min • Potong subuh segar & sertifikat NKV',
    phone: '+62 813-9021-4410',
    ledgerId: '#BC-22839',
    coords: [-7.5715, 110.7998],
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&q=80&w=700',
    items: [
      { name: 'Daging Ayam Karkas', price: 'Rp 32.000', unit: 'kg', stock: '500 kg', badge: '96% match' },
      { name: 'Telur Ayam Omega-3', price: 'Rp 28.500', unit: 'kg', stock: '310 kg', badge: 'Local' },
    ],
  },
  {
    id: 'kebun-jebres',
    name: 'Kebun Hidroponik Jebres',
    tag: 'Hidroponik • Zero Pestisida',
    rating: 4.9,
    reviews: 189,
    distance: '1.9 km',
    eta: '18 mnt',
    address: 'Jl. Ir. Sutami No. 88, Jebres, Surakarta',
    hours: '06:00 – 19:00 WIB',
    hoursSub: 'Sen–Min • Panen pagi setiap hari',
    phone: '+62 856-4712-9088',
    ledgerId: '#BC-44102',
    coords: [-7.5540, 110.8510],
    image: 'https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&q=80&w=700',
    items: [
      { name: 'Bayam Hijau Hidroponik', price: 'Rp 12.000', unit: 'kg', stock: '90 kg', badge: 'Organic' },
      { name: 'Tomat Ceri Organik', price: 'Rp 16.000', unit: 'kg', stock: '140 kg', badge: 'Organic' },
      { name: 'Selada Keriting Segar', price: 'Rp 18.000', unit: 'kg', stock: '75 kg', badge: 'Organic' },
    ],
  },
  {
    id: 'sentra-tawangmangu',
    name: 'Sentra Sayur Tawangmangu',
    tag: 'Grosir • Langsung Kebun',
    rating: 4.7,
    reviews: 154,
    distance: '2.1 km',
    eta: '25 mnt',
    address: 'Jl. Veteran No. 205, Serengan, Surakarta',
    hours: '05:00 – 20:00 WIB',
    hoursSub: 'Sen–Min • Pasokan harian lereng Lawu',
    phone: '+62 821-3345-6670',
    ledgerId: '#BC-55091',
    coords: [-7.5842, 110.8225],
    image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&q=80&w=700',
    items: [
      { name: 'Wortel Brastagi Segar', price: 'Rp 11.500', unit: 'kg', stock: '380 kg', badge: '94% match' },
      { name: 'Cabai Merah Keriting', price: 'Rp 38.000', unit: 'kg', stock: '85 kg', badge: 'Local' },
      { name: 'Kentang Dieng Grade A', price: 'Rp 15.000', unit: 'kg', stock: '260 kg', badge: 'Local' },
    ],
  },
  {
    id: 'mina-tani',
    name: 'Mina Tani Ikan Segar',
    tag: 'Budidaya Lokal • Segar',
    rating: 4.8,
    reviews: 128,
    distance: '1.6 km',
    eta: '22 mnt',
    address: 'Jl. Kapten Mulyadi No. 64, Pasar Kliwon, Surakarta',
    hours: '05:00 – 16:00 WIB',
    hoursSub: 'Sen–Sab • Pengiriman boks es higienis',
    phone: '+62 857-2811-3099',
    ledgerId: '#BC-61209',
    coords: [-7.5790, 110.8385],
    image: 'https://images.unsplash.com/photo-1534943441045-1009d7cb0bb9?auto=format&fit=crop&q=80&w=700',
    items: [
      { name: 'Ikan Nila Merah Segar', price: 'Rp 29.000', unit: 'kg', stock: '180 kg', badge: 'Local' },
      { name: 'Fillet Ikan Lele Bersih', price: 'Rp 26.000', unit: 'kg', stock: '150 kg', badge: 'Local' },
    ],
  },
  {
    id: 'lumbung-buah',
    name: 'Lumbung Buah Nusantara',
    tag: 'Grade A • Surplus Panen',
    rating: 4.9,
    reviews: 203,
    distance: '2.4 km',
    eta: '25 mnt',
    address: 'Jl. Adi Sucipto No. 112, Colomadu, Surakarta',
    hours: '06:00 – 18:00 WIB',
    hoursSub: 'Sen–Min • Buah segar mitra petani lokal',
    phone: '+62 811-2900-5142',
    ledgerId: '#BC-77310',
    coords: [-7.5425, 110.7880],
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=700',
    items: [
      { name: 'Apel Malang Surplus', price: 'Rp 19.000', unit: 'kg', stock: '240 kg', badge: 'Organic' },
      { name: 'Jeruk Manis Karanganyar', price: 'Rp 17.500', unit: 'kg', stock: '300 kg', badge: 'Local' },
    ],
  },
];

const AI_PICKS = [
  {
    id: 'pick-beras',
    name: 'Beras Organik Boyolali',
    match: '98% match',
    meta: 'Stok 450 kg',
    eta: '15 mnt',
    price: 'Rp 13.500',
    unit: '/kg',
    rating: 4.9,
    supplierId: 'koperasi-rejo',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=500',
  },
  {
    id: 'pick-ayam',
    name: 'Daging Ayam Karkas',
    match: '96% match',
    meta: 'Stok 500 kg',
    eta: '20 mnt',
    price: 'Rp 32.000',
    unit: '/kg',
    rating: 4.8,
    supplierId: 'peternakan-mandiri',
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=500',
  },
  {
    id: 'pick-wortel',
    name: 'Wortel Brastagi Segar',
    match: '94% match',
    meta: 'Stok 380 kg',
    eta: '25 mnt',
    price: 'Rp 11.500',
    unit: '/kg',
    rating: 4.7,
    supplierId: 'sentra-tawangmangu',
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&q=80&w=500',
  },
  {
    id: 'pick-telur',
    name: 'Telur Ayam Omega-3',
    match: '93% match',
    meta: 'Stok 310 kg',
    eta: '20 mnt',
    price: 'Rp 28.500',
    unit: '/kg',
    rating: 4.8,
    supplierId: 'peternakan-mandiri',
    image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&q=80&w=500',
  },
];

const FRESH_ORGANIC = [
  {
    id: 'fo-tomat',
    name: 'Tomat Ceri Organik',
    badge: 'Organic',
    price: 'Rp 16.000 • kg',
    supplierId: 'kebun-jebres',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'fo-bayam',
    name: 'Bayam Hidroponik',
    badge: 'Local',
    price: 'Rp 12.000 • kg',
    supplierId: 'kebun-jebres',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'fo-apel',
    name: 'Apel Malang Surplus',
    badge: 'Organic',
    price: 'Rp 19.000 • kg',
    supplierId: 'lumbung-buah',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'fo-bawang',
    name: 'Bawang Merah Brebes',
    badge: 'Local',
    price: 'Rp 34.000 • kg',
    supplierId: 'koperasi-rejo',
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'fo-cabai',
    name: 'Cabai Merah Keriting',
    badge: 'Local',
    price: 'Rp 38.000 • kg',
    supplierId: 'sentra-tawangmangu',
    image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 'fo-nila',
    name: 'Ikan Nila Segar',
    badge: 'Local',
    price: 'Rp 29.000 • kg',
    supplierId: 'mina-tani',
    image: 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&q=80&w=400',
  },
];

function createSupplierPin(supplier, isSelected) {
  const html = `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
      ${
        isSelected
          ? `<div style="background:#FFFFFF;color:#123F1B;font-weight:800;font-size:11px;padding:4px 10px;border-radius:9999px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,0.28);margin-bottom:5px;border:1.5px solid #BDD3A7;">${supplier.name}</div>`
          : ''
      }
      <div style="position:relative;display:flex;align-items:center;justify-content:center;">
        ${
          isSelected
            ? `<div style="position:absolute;width:48px;height:48px;border-radius:9999px;background:rgba(144,173,46,0.38);border:1.5px solid rgba(189,211,167,0.7);"></div>`
            : ''
        }
        <div style="
          width:${isSelected ? '34px' : '28px'};
          height:${isSelected ? '34px' : '28px'};
          border-radius:50% 50% 50% 4px;
          transform:rotate(-45deg);
          background:${isSelected ? '#90AD2E' : '#7A9A2B'};
          border:2.5px solid #FFFFFF;
          box-shadow:0 4px 12px rgba(0,0,0,0.35);
          display:flex;align-items:center;justify-content:center;
          position:relative;z-index:2;
        ">
          <i class="fa-solid fa-seedling" style="transform:rotate(45deg);color:#123F1B;font-size:${isSelected ? '13px' : '11px'};"></i>
        </div>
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

export default function LedgerBcScreen({ onBackToHome }) {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'bahan'
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSupplierId, setActiveSupplierId] = useState(SUPPLIERS[0].id);
  const [detailSupplier, setDetailSupplier] = useState(null);
  const [favorites, setFavorites] = useState({});
  const [actionToast, setActionToast] = useState('');

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const cardStripRef = useRef(null);

  const triggerMiniToast = (msg) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(''), 2600);
  };

  const toggleFavorite = (id, e) => {
    if (e) e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredSuppliers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SUPPLIERS;
    return SUPPLIERS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q) ||
        s.items.some((item) => item.name.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredPicks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return AI_PICKS;
    return AI_PICKS.filter((p) => p.name.toLowerCase().includes(q));
  }, [searchQuery]);

  const filteredOrganic = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FRESH_ORGANIC;
    return FRESH_ORGANIC.filter(
      (p) => p.name.toLowerCase().includes(q) || p.badge.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Initialize Leaflet map when in 'map' view and not in store detail
  useEffect(() => {
    if (viewMode !== 'map' || detailSupplier) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersRef.current = [];
      }
      return;
    }

    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-7.5665, 110.822],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    }).addTo(map);

    mapInstanceRef.current = map;

    // Ensure proper rendering inside mobile flex viewport
    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersRef.current = [];
    };
  }, [viewMode, detailSupplier]);

  // Sync markers with filteredSuppliers & activeSupplierId
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    filteredSuppliers.forEach((supplier) => {
      const isSelected = supplier.id === activeSupplierId;
      const marker = L.marker(supplier.coords, {
        icon: createSupplierPin(supplier, isSelected),
        zIndexOffset: isSelected ? 1000 : 100,
      }).addTo(map);

      marker.on('click', () => {
        setActiveSupplierId(supplier.id);
        map.flyTo(supplier.coords, 14, { duration: 0.6 });
      });

      markersRef.current.push(marker);
    });
  }, [filteredSuppliers, activeSupplierId, viewMode, detailSupplier]);

  const handleSelectSupplierOnMap = (supplier) => {
    setActiveSupplierId(supplier.id);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(supplier.coords, 14, { duration: 0.6 });
    }
  };

  const handleAiDiscover = () => {
    const best = filteredSuppliers[0] || SUPPLIERS[0];
    setActiveSupplierId(best.id);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(best.coords, 14, { duration: 0.65 });
    }
    triggerMiniToast(`AI merekomendasikan: ${best.name} (${best.distance})`);
  };

  const handleRecenterMap = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([-7.5665, 110.822], 13, { duration: 0.6 });
    }
  };

  const openSupplierById = (supplierId) => {
    const found = SUPPLIERS.find((s) => s.id === supplierId);
    if (found) setDetailSupplier(found);
  };

  const handleCopyAddress = async (address) => {
    try {
      await navigator.clipboard.writeText(address);
      triggerMiniToast('Alamat mitra berhasil disalin!');
    } catch {
      triggerMiniToast('Alamat: ' + address);
    }
  };

  // =========================================================================
  // VIEW 3: SUPPLIER / STORE DETAIL SCREEN (Matches Reference Screenshot 3)
  // =========================================================================
  if (detailSupplier) {
    const isFav = !!favorites[detailSupplier.id];
    return (
      <section
        id="screen-supplier-detail"
        className="min-h-full animate-[fadeIn_0.25s_ease-out] relative"
        style={{
          backgroundColor: PALETTE.softCream,
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 104px)',
        }}
      >
        {/* Mini Toast */}
        {actionToast && (
          <div
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-bold shadow-lg whitespace-nowrap"
            style={{ backgroundColor: PALETTE.dark, color: PALETTE.cream }}
          >
            {actionToast}
          </div>
        )}

        {/* Full-Bleed Hero Store Photo */}
        <div className="relative w-full h-64 overflow-hidden">
          <img
            src={detailSupplier.image}
            alt={detailSupplier.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/30"></div>

          {/* Floating Top Controls (Back, Favorite, Share) */}
          <div
            className="absolute inset-x-4 flex items-center justify-between"
            style={{ top: 'calc(env(safe-area-inset-top, 0px) + 14px)' }}
          >
            <button
              type="button"
              onClick={() => setDetailSupplier(null)}
              className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center cursor-pointer hover:bg-black/60 transition-all"
              title="Kembali"
            >
              <i className="fa-solid fa-arrow-left text-sm"></i>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => toggleFavorite(detailSupplier.id, e)}
                className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center cursor-pointer hover:bg-black/60 transition-all"
                title="Simpan Mitra"
              >
                <i
                  className={`${isFav ? 'fa-solid' : 'fa-regular'} fa-heart text-sm`}
                  style={{ color: isFav ? '#90AD2E' : '#FFFFFF' }}
                ></i>
              </button>
              <button
                type="button"
                onClick={() => handleCopyAddress(`${detailSupplier.name} - ${detailSupplier.address}`)}
                className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center cursor-pointer hover:bg-black/60 transition-all"
                title="Bagikan"
              >
                <i className="fa-solid fa-arrow-up-from-bracket text-sm"></i>
              </button>
            </div>
          </div>

          {/* Photo Counter Badge */}
          <span className="absolute bottom-9 right-4 bg-black/55 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
            <i className="fa-regular fa-image text-[10px]"></i> 1/4
          </span>
        </div>

        {/* Overlapping White Store Header Card */}
        <div className="px-4 -mt-6 relative z-10 space-y-3.5">
          <div
            className="rounded-3xl p-4 shadow-md space-y-3"
            style={{ backgroundColor: '#FFFFFF', border: `1px solid ${PALETTE.cream}` }}
          >
            <h2
              className="font-serif-welcome text-2xl font-extrabold leading-tight"
              style={{ color: PALETTE.dark }}
            >
              {detailSupplier.name}
            </h2>

            {/* Rating + Tag + Distance Row */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: PALETTE.matcha, color: '#FFFFFF' }}
              >
                <i className="fa-solid fa-star text-[9px]"></i>
                {detailSupplier.rating} ({detailSupplier.reviews})
              </span>
              <span
                className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                {detailSupplier.tag}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold" style={{ color: PALETTE.dark }}>
                <i className="fa-solid fa-location-dot text-[10px]" style={{ color: PALETTE.matcha }}></i>
                {detailSupplier.distance}
              </span>
            </div>

            {/* Address Row */}
            <div className="flex items-start gap-2.5 pt-1">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                <i className="fa-solid fa-location-dot text-xs"></i>
              </div>
              <p className="text-xs font-medium leading-relaxed" style={{ color: 'rgba(18, 63, 27, 0.8)' }}>
                {detailSupplier.address}
              </p>
            </div>
          </div>

          {/* Vibrant Matcha "Open Today" Banner Card */}
          <div className="relative pt-2">
            <span
              className="absolute top-0 right-4 z-10 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs"
              style={{ backgroundColor: PALETTE.dark, color: '#FFFFFF' }}
            >
              <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: PALETTE.matcha }}></span>
              {isEn ? 'Open Now' : 'Buka Sekarang'}
            </span>
            <div
              className="rounded-3xl p-3.5 flex items-center gap-3 shadow-sm"
              style={{ backgroundColor: PALETTE.matcha, color: PALETTE.dark }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                <i className="fa-regular fa-clock text-base"></i>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold leading-snug">
                  {isEn ? 'Open today' : 'Buka hari ini'} • {detailSupplier.hours}
                </p>
                <p className="text-[10px] font-semibold opacity-85 truncate mt-0.5">
                  {detailSupplier.hoursSub}
                </p>
              </div>
            </div>
          </div>

          {/* 2x2 Quick Actions Grid (Reference Screenshot 3) */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => triggerMiniToast(`Terverifikasi Blockchain: ${detailSupplier.ledgerId}`)}
              className="pressable py-3 px-3.5 rounded-2xl flex items-center gap-2 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              <i className="fa-solid fa-circle-info" style={{ color: PALETTE.dark }}></i>
              <span>Ledger {detailSupplier.ledgerId}</span>
            </button>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${detailSupplier.coords[0]},${detailSupplier.coords[1]}`}
              target="_blank"
              rel="noreferrer"
              className="pressable py-3 px-3.5 rounded-2xl flex items-center gap-2 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              <i className="fa-solid fa-diamond-turn-right" style={{ color: PALETTE.dark }}></i>
              <span>{isEn ? 'Directions' : 'Rute Maps'}</span>
            </a>

            <a
              href={`tel:${detailSupplier.phone.replace(/\s+/g, '')}`}
              className="pressable py-3 px-3.5 rounded-2xl flex items-center gap-2 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              <i className="fa-solid fa-phone" style={{ color: PALETTE.dark }}></i>
              <span>{isEn ? 'Contact Partner' : 'Hubungi Mitra'}</span>
            </a>

            <button
              type="button"
              onClick={() => handleCopyAddress(detailSupplier.address)}
              className="pressable py-3 px-3.5 rounded-2xl flex items-center gap-2 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
            >
              <i className="fa-regular fa-copy" style={{ color: PALETTE.dark }}></i>
              <span>{isEn ? 'Copy Address' : 'Salin Alamat'}</span>
            </button>
          </div>

          {/* Available Raw Materials List */}
          <div
            className="rounded-3xl p-4 space-y-2.5 shadow-xs"
            style={{ backgroundColor: '#FFFFFF', border: `1px solid ${PALETTE.mint}` }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-extrabold" style={{ color: PALETTE.dark }}>
                {isEn ? 'Available Raw Materials' : 'Bahan Baku Tersedia'}
              </h3>
              <span
                className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
              >
                {isEn ? 'Farmer Price' : 'Harga Petani'}
              </span>
            </div>

            <div className="space-y-2">
              {detailSupplier.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-2xl"
                  style={{ backgroundColor: PALETTE.softCream, border: `1px solid ${PALETTE.cream}` }}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold truncate" style={{ color: PALETTE.dark }}>
                      {item.name}
                    </p>
                    <p className="text-[10px] font-semibold" style={{ color: 'rgba(18, 63, 27, 0.65)' }}>
                      Stok: {item.stock} • {item.badge}
                    </p>
                  </div>
                  <span className="text-xs font-black shrink-0 ml-2" style={{ color: PALETTE.dark }}>
                    {item.price}
                    <span className="text-[10px] font-semibold opacity-70">/{item.unit}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Full-Width Dark Green "Order Now" Pill Button */}
          <button
            type="button"
            onClick={() =>
              triggerMiniToast(`Permintaan pasokan dikirim ke ${detailSupplier.name}!`)
            }
            className="pressable w-full py-2.5 pl-6 pr-2.5 rounded-full flex items-center justify-between shadow-lg cursor-pointer"
            style={{ backgroundColor: PALETTE.dark, color: '#FFFFFF' }}
          >
            <span className="font-display text-sm font-extrabold">
              {isEn ? 'Order Ingredients Now' : 'Pesan Bahan Sekarang'}
            </span>
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: PALETTE.matcha, color: PALETTE.dark }}
            >
              <i className="fa-solid fa-arrow-right text-sm"></i>
            </span>
          </button>
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW 1: INTERACTIVE LEAFLET MAP VIEW (Reference Screenshot 1)
  // =========================================================================
  if (viewMode === 'map') {
    return (
      <section
        id="screen-blockchain"
        className="relative w-full overflow-hidden animate-[fadeIn_0.25s_ease-out]"
        style={{ height: '100dvh', backgroundColor: PALETTE.cream }}
      >
        {/* Mini Toast */}
        {actionToast && (
          <div
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[1200] px-4 py-2 rounded-full text-xs font-bold shadow-lg whitespace-nowrap"
            style={{ backgroundColor: PALETTE.dark, color: PALETTE.cream, border: `1px solid ${PALETTE.mint}` }}
          >
            {actionToast}
          </div>
        )}

        {/* REAL LEAFLET MAP CONTAINER */}
        <div
          ref={mapContainerRef}
          className="panganify-map absolute inset-0 w-full h-full z-0"
        />

        {/* FLOATING TOP OVERLAY: Back + Mode Switcher + Search Bar */}
        <div
          className="absolute inset-x-4 z-[600] space-y-2.5 pointer-events-none"
          style={{ top: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
        >
          {/* Row 1: Back button + Segmented Switcher (Peta Mitra | Bahan Baku) */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={onBackToHome}
              className="w-10 h-10 rounded-full flex items-center justify-center shadow-md cursor-pointer shrink-0 backdrop-blur-md"
              style={{ backgroundColor: 'rgba(18, 63, 27, 0.85)', color: '#FFFFFF', border: '1px solid rgba(189,211,167,0.35)' }}
              title="Kembali ke Beranda"
            >
              <i className="fa-solid fa-arrow-left text-sm"></i>
            </button>

            <div
              className="flex-1 p-1 rounded-full grid grid-cols-2 shadow-md backdrop-blur-md"
              style={{ backgroundColor: 'rgba(18, 63, 27, 0.78)', border: '1px solid rgba(189,211,167,0.3)' }}
            >
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className="py-2 px-3 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                style={{ backgroundColor: PALETTE.dark, color: '#FFFFFF', border: `1px solid ${PALETTE.matcha}` }}
              >
                <i className="fa-solid fa-store text-[11px]" style={{ color: PALETTE.matcha }}></i>
                <span>{isEn ? 'Partner Map' : 'Peta Mitra'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('bahan')}
                className="py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                style={{ color: 'rgba(232, 237, 214, 0.85)' }}
              >
                <i className="fa-solid fa-carrot text-[11px]"></i>
                <span>{isEn ? 'Raw Materials' : 'Bahan Baku'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Floating White Search Pill + Matcha "AI Discover" Button */}
          <div className="bg-white rounded-full p-1.5 pl-4 flex items-center gap-2 shadow-lg pointer-events-auto">
            <i className="fa-solid fa-magnifying-glass text-xs shrink-0" style={{ color: 'rgba(18, 63, 27, 0.5)' }}></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isEn ? 'Search ingredients, nearby farmers...' : 'Cari bahan baku, petani terdekat...'}
              className="flex-1 bg-transparent text-xs font-semibold focus:outline-none min-w-0"
              style={{ color: PALETTE.dark }}
            />
            <button
              type="button"
              onClick={handleAiDiscover}
              className="pressable px-3.5 py-2 rounded-full text-[11px] font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
              style={{ backgroundColor: PALETTE.matcha, color: PALETTE.dark }}
            >
              <i className="fa-solid fa-wand-magic-sparkles text-[10px]"></i>
              <span>AI Discover</span>
            </button>
          </div>
        </div>

        {/* Floating GPS / Recenter Button */}
        <button
          type="button"
          onClick={handleRecenterMap}
          className="absolute right-4 z-[600] w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 active:scale-95 transition-all"
          style={{
            top: 'calc(env(safe-area-inset-top, 0px) + 126px)',
            color: PALETTE.dark,
          }}
          title="Pusatkan Peta"
        >
          <i className="fa-solid fa-crosshairs text-base"></i>
        </button>

        {/* BOTTOM HORIZONTAL SUPPLIER CARDS STRIP (Fixed directly above Navbar with clean 13px gap) */}
        <div
          ref={cardStripRef}
          className="fixed left-0 right-0 w-full md:max-w-[460px] mx-auto z-[600] px-4 flex gap-3 overflow-x-auto no-scrollbar pb-1"
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 76px)' }}
        >
          {filteredSuppliers.map((supplier) => {
            const isSelected = supplier.id === activeSupplierId;
            const isFav = !!favorites[supplier.id];
            return (
              <div
                key={supplier.id}
                onClick={() => handleSelectSupplierOnMap(supplier)}
                className="shrink-0 w-[290px] bg-white rounded-[24px] p-3 shadow-xl flex gap-3 items-stretch cursor-pointer transition-all"
                style={{
                  border: isSelected ? `2px solid ${PALETTE.matcha}` : '2px solid transparent',
                }}
              >
                {/* Thumbnail */}
                <div className="w-22 h-24 rounded-2xl overflow-hidden shrink-0 bg-slate-100">
                  <img
                    src={supplier.image}
                    alt={supplier.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h3
                        className="font-serif-welcome text-sm font-extrabold leading-tight truncate"
                        style={{ color: PALETTE.dark }}
                      >
                        {supplier.name}
                      </h3>
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(supplier.id, e)}
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                        style={{ backgroundColor: PALETTE.cream, color: isFav ? PALETTE.matcha : PALETTE.dark }}
                      >
                        <i className={`${isFav ? 'fa-solid' : 'fa-regular'} fa-heart text-[10px]`}></i>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: PALETTE.matcha, color: PALETTE.dark }}
                      >
                        <i className="fa-solid fa-star text-[8px]"></i> {supplier.rating}
                      </span>
                      <span className="text-[10px] font-bold flex items-center gap-0.5" style={{ color: 'rgba(18, 63, 27, 0.7)' }}>
                        <i className="fa-solid fa-location-dot text-[9px]" style={{ color: PALETTE.matcha }}></i>
                        {supplier.distance}
                      </span>
                    </div>

                    <p
                      className="text-[10px] truncate mt-1 font-medium"
                      style={{ color: 'rgba(18, 63, 27, 0.65)' }}
                    >
                      {supplier.address}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDetailSupplier(supplier);
                    }}
                    className="pressable w-full mt-2 py-1.5 px-3 rounded-full text-[11px] font-extrabold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: PALETTE.dark }}
                  >
                    <span>More Details</span>
                    <i className="fa-solid fa-arrow-right text-[9px]"></i>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW 2: BAHAN BAKU CATALOG VIEW (Reference Screenshot 2)
  // =========================================================================
  return (
    <section
      id="screen-supply-catalog"
      className="min-h-full px-4 space-y-5 animate-[fadeIn_0.25s_ease-out]"
      style={{
        backgroundColor: PALETTE.softCream,
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 104px)',
      }}
    >
      {/* Top Bar: Back + Segmented Switcher */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBackToHome}
          className="w-10 h-10 rounded-full flex items-center justify-center shadow-xs cursor-pointer shrink-0"
          style={{ backgroundColor: PALETTE.cream, color: PALETTE.dark }}
          title="Kembali ke Beranda"
        >
          <i className="fa-solid fa-arrow-left text-sm"></i>
        </button>

        <div
          className="flex-1 p-1 rounded-full grid grid-cols-2 shadow-xs"
          style={{ backgroundColor: PALETTE.cream, border: `1px solid ${PALETTE.mint}` }}
        >
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className="py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            style={{ color: 'rgba(18, 63, 27, 0.7)' }}
          >
            <i className="fa-solid fa-store text-[11px]"></i>
            <span>{isEn ? 'Partner Map' : 'Peta Mitra'}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('bahan')}
            className="py-2 px-3 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
            style={{ backgroundColor: PALETTE.dark, color: '#FFFFFF' }}
          >
            <i className="fa-solid fa-carrot text-[11px]" style={{ color: PALETTE.matcha }}></i>
            <span>{isEn ? 'Raw Materials' : 'Bahan Baku'}</span>
          </button>
        </div>
      </div>

      {/* White Pill Search Bar with Matcha Button */}
      <div
        className="bg-white rounded-full p-1.5 pl-4 flex items-center gap-2 shadow-sm"
        style={{ border: `1px solid ${PALETTE.mint}` }}
      >
        <i className="fa-solid fa-magnifying-glass text-xs shrink-0" style={{ color: 'rgba(18, 63, 27, 0.45)' }}></i>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isEn ? 'Search rice, chicken, vegetables, farmers...' : 'Cari beras, ayam, sayur, petani...'}
          className="flex-1 bg-transparent text-xs font-semibold focus:outline-none min-w-0"
          style={{ color: PALETTE.dark }}
        />
        <button
          type="button"
          onClick={() => setViewMode('map')}
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
          style={{ backgroundColor: PALETTE.matcha, color: PALETTE.dark }}
          title="Lihat di Peta"
        >
          <i className="fa-solid fa-wand-magic-sparkles text-xs"></i>
        </button>
      </div>

      {/* SECTION 1: AI PERSONALIZED PICKS (Horizontal Raw Ingredient Cards) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <h3 className="font-serif-welcome text-lg font-extrabold" style={{ color: PALETTE.dark }}>
              AI Personalized Picks
            </h3>
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px]"
              style={{ backgroundColor: PALETTE.cream, color: PALETTE.matcha }}
            >
              <i className="fa-solid fa-wand-magic-sparkles"></i>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className="text-xs font-bold cursor-pointer"
            style={{ color: 'rgba(18, 63, 27, 0.65)' }}
          >
            See all
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {filteredPicks.map((item) => {
            const isFav = !!favorites[item.id];
            return (
              <div
                key={item.id}
                onClick={() => openSupplierById(item.supplierId)}
                className="shrink-0 w-48 bg-white rounded-[22px] overflow-hidden fresh-shadow cursor-pointer group"
                style={{ border: `1px solid ${PALETTE.cream}` }}
              >
                <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span
                    className="absolute top-2.5 left-2.5 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs"
                    style={{ backgroundColor: PALETTE.matcha, color: PALETTE.dark }}
                  >
                    {item.match}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(item.id, e)}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/95 flex items-center justify-center shadow-xs cursor-pointer"
                    style={{ color: isFav ? PALETTE.matcha : PALETTE.dark }}
                  >
                    <i className={`${isFav ? 'fa-solid' : 'fa-regular'} fa-heart text-xs`}></i>
                  </button>
                </div>

                <div className="p-3 space-y-1.5">
                  <h4
                    className="font-serif-welcome text-sm font-extrabold leading-snug truncate"
                    style={{ color: PALETTE.dark }}
                  >
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] font-semibold" style={{ color: 'rgba(18, 63, 27, 0.65)' }}>
                    <span className="flex items-center gap-1">
                      <i className="fa-solid fa-box text-[9px]" style={{ color: PALETTE.matcha }}></i>
                      {item.meta}
                    </span>
                    <span className="flex items-center gap-1">
                      <i className="fa-regular fa-clock text-[9px]" style={{ color: PALETTE.matcha }}></i>
                      {item.eta}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-black" style={{ color: PALETTE.dark }}>
                      {item.price}
                      <span className="text-[10px] font-semibold opacity-70">{item.unit}</span>
                    </span>
                    <span className="text-[11px] font-extrabold flex items-center gap-1" style={{ color: PALETTE.dark }}>
                      <i className="fa-solid fa-star text-[10px]" style={{ color: PALETTE.matcha }}></i>
                      {item.rating}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: FRESH & ORGANIC (Compact Raw Ingredient Cards) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="font-serif-welcome text-lg font-extrabold" style={{ color: PALETTE.dark }}>
            Fresh & Organic
          </h3>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className="text-xs font-bold cursor-pointer"
            style={{ color: 'rgba(18, 63, 27, 0.65)' }}
          >
            See all
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {filteredOrganic.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openSupplierById(item.supplierId)}
              className="pressable text-left cursor-pointer group space-y-1.5"
            >
              <div className="relative h-24 w-full rounded-2xl overflow-hidden bg-slate-100 shadow-xs">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span
                  className="absolute top-1.5 left-1.5 text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-xs"
                  style={{ backgroundColor: PALETTE.matcha, color: PALETTE.dark }}
                >
                  {item.badge}
                </span>
              </div>
              <div>
                <h4
                  className="font-display text-[11px] font-extrabold leading-tight truncate"
                  style={{ color: PALETTE.dark }}
                >
                  {item.name}
                </h4>
                <p className="text-[10px] font-semibold truncate mt-0.5" style={{ color: 'rgba(18, 63, 27, 0.65)' }}>
                  {item.price}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
