import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar({ activePage, setActivePage }) {
  const { t } = useLanguage();

  const navItems = [
    { id: 'home', btnId: 'nav-btn-home', icon: 'fa-house', label: t('navHome') },
    { id: 'portion', btnId: 'nav-btn-planner', icon: 'fa-calculator', label: t('navPlanner') },
    { id: 'ledger', btnId: 'nav-btn-blockchain', icon: 'fa-carrot', label: t('navLedger') },
    { id: 'haccp', btnId: 'nav-btn-haccp', icon: 'fa-camera-retro', label: t('navHaccp') },
    { id: 'waste', btnId: 'nav-btn-waste', icon: 'fa-recycle', label: t('navWaste') },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 w-full md:max-w-[460px] mx-auto bg-white/95 backdrop-blur-xl text-slate-600 border-t border-slate-200/70 px-2 pt-2.5 rounded-t-3xl grid grid-cols-5 items-center card-shadow"
      style={{
        zIndex: 9990,
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
      }}
    >
      {navItems.map((item) => {
        const isActive = activePage === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={(e) => setActivePage(item.id, e)}
            id={item.btnId}
            className="flex flex-col items-center justify-center gap-1 cursor-pointer transition-all-300 py-1 px-0.5 rounded-xl"
            style={{ color: isActive ? '#123F1B' : '#94a3b8' }}
          >
            <i
              className={`fa-solid ${item.icon} text-lg transition-transform duration-300 ${
                isActive ? '-translate-y-0.5 scale-110' : ''
              }`}
            ></i>
            <span
              className="font-bold leading-tight text-center truncate w-full"
              style={{ fontSize: '9px' }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
