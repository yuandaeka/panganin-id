import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export const SUBSCRIPTION_PLANS = [
  {
    id: 'free',
    tierNumber: 1,
    name: 'Free',
    segmentLabel: 'B2C Dasar',
    price: 'Rp 0',
    period: '/ bulan (Gratis)',
    saveTag: 'Akses Dasar Harian',
    target: 'Pengguna umum, pelajar, mahasiswa, pengguna baru',
    cardBg: '#F4F7EB',
    cardText: '#123F1B',
    subText: 'rgba(18, 63, 27, 0.72)',
    cardBorder: '#BDD3A7',
    btnBg: '#FFFFFF',
    btnText: '#123F1B',
    checkBg: '#90AD2E',
    checkColor: '#FFFFFF',
    quotas: [
      { label: 'Chat Bot', val: '5 / hari' },
      { label: 'Cam Scan', val: '3 / hari' },
      { label: 'Portion', val: '3 / hari' },
      { label: 'Akun', val: '1 Personal' },
    ],
    features: [
      '5 Chat Bot / hari (~150 / bulan)',
      '3 Cam Scan / hari (~90 / bulan)',
      '3 Portion Planner / hari (~90 / bulan)',
      '1 Akun Personal',
      'Pelacakan kalori harian dasar',
      'Riwayat scan 7 hari',
      'Rekomendasi nutrisi umum',
    ],
  },
  {
    id: 'pro',
    tierNumber: 2,
    name: 'Pro',
    segmentLabel: 'B2C Lanjutan',
    price: 'Rp 50.000',
    period: '/ bulan',
    saveTag: 'Populer Individu',
    target: 'Pengguna aktif diet/fitness, mahasiswa gizi, Personal Trainer pemula',
    cardBg: '#90AD2E',
    cardText: '#123F1B',
    subText: 'rgba(18, 63, 27, 0.82)',
    cardBorder: '#7D9825',
    btnBg: '#FFFFFF',
    btnText: '#123F1B',
    checkBg: '#123F1B',
    checkColor: '#E8EDD6',
    quotas: [
      { label: 'Chat Bot', val: '15 / hari' },
      { label: 'Cam Scan', val: '10 / hari' },
      { label: 'Portion', val: '10 / hari' },
      { label: 'Akun', val: '1 Personal' },
    ],
    features: [
      '15 Chat Bot / hari (~450 / bulan)',
      '10 Cam Scan / hari (~300 / bulan)',
      '10 Portion Planner / hari (~300 / bulan)',
      '1 Akun Personal • Bebas iklan',
      'Riwayat scan 30 hari',
      'Rekomendasi meal plan harian',
      'Grafik progres mingguan',
    ],
  },
  {
    id: 'business',
    tierNumber: 3,
    name: 'Business',
    segmentLabel: 'UMKM & Startup',
    price: 'Rp 100.000',
    period: '/ bulan',
    saveTag: 'Terbaik untuk UMKM',
    target: 'Katering sehat rumahan, UMKM kuliner, kafe, cloud kitchen, klinik kecil',
    cardBg: '#FFFFFF',
    cardText: '#123F1B',
    subText: 'rgba(18, 63, 27, 0.72)',
    cardBorder: '#BDD3A7',
    btnBg: '#E8EDD6',
    btnText: '#123F1B',
    checkBg: '#90AD2E',
    checkColor: '#FFFFFF',
    quotas: [
      { label: 'Chat Bot', val: '50 / hari' },
      { label: 'Cam Scan', val: '35 / hari' },
      { label: 'Portion', val: '35 / hari' },
      { label: 'Akun', val: '3 Staf' },
    ],
    features: [
      '50 Chat Bot / hari (~1.500 / bulan)',
      '35 Cam Scan & 35 Portion / hari',
      'Hingga 3 Akun Staf (Admin + Dapur)',
      'Export label & rincian gizi (PDF/CSV)',
      'Kalkulator kalori per porsi menu',
      'Riwayat data tak terbatas',
      'Dukungan prioritas WhatsApp',
    ],
  },
  {
    id: 'enterprise',
    tierNumber: 4,
    name: 'Ultra Enterprise',
    segmentLabel: 'Institusi Besar',
    price: 'Rp 299rb – 1,5jt',
    period: '/ bulan (Custom)',
    saveTag: 'Eksklusif • Unlimited*',
    target: 'Dapur Satuan Pelayanan MBG Pemerintah, Rumah Sakit, katering industri',
    cardBg: '#123F1B',
    cardText: '#FFFFFF',
    subText: 'rgba(232, 237, 214, 0.82)',
    cardBorder: '#24592F',
    btnBg: '#BDD3A7',
    btnText: '#123F1B',
    checkBg: '#90AD2E',
    checkColor: '#123F1B',
    quotas: [
      { label: 'Chat Bot', val: 'Unlimited*' },
      { label: 'Cam Scan', val: 'Unlimited*' },
      { label: 'Portion', val: 'Unlimited*' },
      { label: 'Akun', val: '5–25+ Staf' },
    ],
    features: [
      'Unlimited* Chat Bot (FUP 300–500 / hari)',
      'Unlimited* Cam Scan & Portion (FUP 200–300 / hari)',
      '5 – 25+ Akun Staf / Ahli Gizi (Custom Role)',
      'Dashboard monitoring gizi massal (standar BGN/Kemenkes)',
      'Laporan audit harian/bulanan otomatis',
      'Custom fitur & integrasi API',
      'Pendampingan onboarding khusus',
    ],
    fupNote:
      '*FUP (Fair Usage Policy): Batas wajar otomatis 200–500 transaksi/hari sesuai skala paket untuk menjaga stabilitas sistem.',
  },
];

export default function SubscriptionView({
  currentPlanId = 'free',
  onSelectPlan,
  onClose,
}) {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [expandedPlanId, setExpandedPlanId] = useState(
    currentPlanId === 'free' ? 'enterprise' : currentPlanId
  );
  const [freeTrialEnabled, setFreeTrialEnabled] = useState(true);

  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === expandedPlanId) ||
    SUBSCRIPTION_PLANS[3];

  const handleActivate = (plan) => {
    if (onSelectPlan) {
      onSelectPlan(plan, freeTrialEnabled);
    }
  };

  return (
    <section
      id="screen-subscription"
      className="min-h-full animate-[fadeIn_0.25s_ease-out] px-4 pb-10"
      style={{
        backgroundColor: '#E8EDD6',
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 18px)',
      }}
    >
      {/* Top Bar: Back Button + Centered Exclusive Heading */}
      <div className="relative flex items-center justify-center mb-5 min-h-[44px]">
        <button
          type="button"
          onClick={onClose}
          className="absolute left-0 w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-95"
          style={{ color: '#123F1B', border: '1px solid #BDD3A7' }}
          title="Kembali ke Profil"
        >
          <i className="fa-solid fa-chevron-left text-sm"></i>
        </button>

        <div className="text-center px-12">
          <h2
            className="font-display text-xl font-black leading-tight tracking-tight"
            style={{ color: '#123F1B' }}
          >
            Get Unlimited
            <br />
            Access
          </h2>
        </div>
      </div>

      {/* STACKED OVERLAPPING FOLDER-TAB SUBSCRIPTION CARDS (Reference Visual) */}
      <div className="flex flex-col">
        {SUBSCRIPTION_PLANS.map((plan, index) => {
          const isExpanded = expandedPlanId === plan.id;
          const isCurrent = currentPlanId === plan.id;

          return (
            <div
              key={plan.id}
              onClick={() => setExpandedPlanId(plan.id)}
              className="relative rounded-[28px] transition-all duration-300 cursor-pointer overflow-hidden"
              style={{
                backgroundColor: plan.cardBg,
                color: plan.cardText,
                border: `1.5px solid ${plan.cardBorder}`,
                marginTop: index === 0 ? '0px' : '-20px',
                zIndex: index + 1,
                paddingTop: '18px',
                paddingBottom: index === SUBSCRIPTION_PLANS.length - 1 || isExpanded ? '22px' : '34px',
                paddingLeft: '20px',
                paddingRight: '20px',
                boxShadow:
                  plan.id === 'enterprise'
                    ? '0 14px 32px -10px rgba(18, 63, 27, 0.4)'
                    : '0 -4px 16px rgba(18, 63, 27, 0.08)',
              }}
            >
              {/* Card Header Row (Tier Name + Price on Left, Pill CTA on Right) */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-xs font-extrabold tracking-tight"
                      style={{ color: plan.subText }}
                    >
                      {plan.name}
                    </span>
                    <span
                      className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor:
                          plan.id === 'enterprise'
                            ? 'rgba(189, 211, 167, 0.2)'
                            : plan.id === 'pro'
                            ? 'rgba(18, 63, 27, 0.14)'
                            : '#E8EDD6',
                        color: plan.cardText,
                      }}
                    >
                      {plan.segmentLabel}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1 mt-0.5 flex-wrap">
                    <span className="font-display text-xl sm:text-2xl font-black leading-tight">
                      {plan.price}
                    </span>
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: plan.subText }}
                    >
                      {plan.period}
                    </span>
                  </div>
                </div>

                {/* Right Pill Choose Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedPlanId(plan.id);
                    handleActivate(plan);
                  }}
                  className="pressable px-4 py-2 rounded-full text-xs font-extrabold shrink-0 cursor-pointer shadow-xs"
                  style={{
                    backgroundColor: plan.btnBg,
                    color: plan.btnText,
                  }}
                >
                  {isCurrent ? (isEn ? 'Active ✓' : 'Aktif ✓') : 'Choose'}
                </button>
              </div>

              {/* Expanded Body: Tag, Daily Quotas & Feature Checklist */}
              {isExpanded && (
                <div className="mt-3.5 pt-3 space-y-3 animate-[fadeIn_0.25s_ease-out]" style={{ borderTop: `1px solid ${plan.id === 'enterprise' ? 'rgba(189,211,167,0.2)' : 'rgba(18,63,27,0.12)'}` }}>
                  {/* Highlight Save/Segment Tag */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-extrabold"
                      style={{
                        color: plan.id === 'enterprise' ? '#BDD3A7' : plan.cardText,
                      }}
                    >
                      {plan.saveTag}
                    </span>
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: plan.subText }}
                    >
                      Reset Kuota Harian
                    </span>
                  </div>

                  {/* Compact 4-Quota Grid */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {plan.quotas.map((q) => (
                      <div
                        key={q.label}
                        className="rounded-xl p-1.5 text-center"
                        style={{
                          backgroundColor:
                            plan.id === 'enterprise'
                              ? 'rgba(232, 237, 214, 0.12)'
                              : plan.id === 'pro'
                              ? 'rgba(255, 255, 255, 0.35)'
                              : '#F7F9F0',
                        }}
                      >
                        <span
                          className="text-[8.5px] font-bold block leading-tight"
                          style={{ color: plan.subText }}
                        >
                          {q.label}
                        </span>
                        <span className="text-[10px] font-black block mt-0.5 leading-tight">
                          {q.val}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Feature Checklist with Circular Checkmarks (Reference Visual) */}
                  <ul className="space-y-2 pt-0.5">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-xs font-medium leading-snug">
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                          style={{
                            backgroundColor: plan.checkBg,
                            color: plan.checkColor,
                          }}
                        >
                          <i className="fa-solid fa-check text-[8px]"></i>
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Target Segment & Optional FUP Note */}
                  <p
                    className="text-[10px] leading-relaxed pt-1"
                    style={{ color: plan.subText }}
                  >
                    <strong>Cocok untuk:</strong> {plan.target}
                  </p>
                  {plan.fupNote && (
                    <p
                      className="text-[9.5px] leading-relaxed italic"
                      style={{ color: 'rgba(189, 211, 167, 0.78)' }}
                    >
                      {plan.fupNote}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom 7-Day Free Trial Toggle Pill (Reference Visual) */}
      <div
        className="mt-4 bg-white rounded-full px-5 py-3 flex items-center justify-between shadow-xs"
        style={{ border: '1px solid #BDD3A7' }}
      >
        <span className="text-xs font-bold" style={{ color: '#123F1B' }}>
          {isEn ? 'Start 7-day free trial' : 'Mulai uji coba gratis 7 hari'}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={freeTrialEnabled}
          onClick={() => setFreeTrialEnabled((prev) => !prev)}
          className="w-11 h-6 rounded-full p-0.5 transition-all cursor-pointer flex items-center"
          style={{
            backgroundColor: freeTrialEnabled ? '#90AD2E' : '#BDD3A7',
            justifyContent: freeTrialEnabled ? 'flex-end' : 'flex-start',
          }}
        >
          <span className="w-5 h-5 rounded-full bg-white shadow-sm block"></span>
        </button>
      </div>

      {/* Primary Dark Green CTA Button (Reference Visual) */}
      <button
        type="button"
        onClick={() => handleActivate(selectedPlan)}
        className="pressable mt-3 w-full py-3.5 px-5 rounded-full text-xs font-extrabold text-white shadow-md cursor-pointer flex items-center justify-center gap-2"
        style={{ backgroundColor: '#123F1B' }}
      >
        <i className="fa-solid fa-crown" style={{ color: '#BDD3A7' }}></i>
        <span>
          {selectedPlan.id === 'free'
            ? isEn ? 'Continue with Free Plan' : 'Lanjutkan dengan Paket Free'
            : freeTrialEnabled
            ? isEn ? `Start 7-Day Free Trial • ${selectedPlan.name}` : `Coba Gratis 7 Hari • ${selectedPlan.name}`
            : isEn ? `Activate ${selectedPlan.name} Plan` : `Aktifkan Paket ${selectedPlan.name}`}
        </span>
      </button>
    </section>
  );
}
