import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import WelcomeScreen from './components/WelcomeScreen';
import Navbar from './components/Navbar';
import TopHeader from './components/TopHeader';
import HomeScreen from './components/HomeScreen';
import PortionPlannerScreen from './components/PortionPlannerScreen';
import HaccpScannerScreen from './components/HaccpScannerScreen';
import LedgerBcScreen from './components/LedgerBcScreen';
import WasteTrackerScreen from './components/WasteTrackerScreen';
import AiChatbotScreen from './components/AiChatbotScreen';
import NewsPortalScreen from './components/NewsPortalScreen';
import EmergencyScreen from './components/EmergencyScreen';
import ProfileScreen from './components/ProfileScreen';
import './App.css';

export default function App() {
  const [activePage, setActivePage] = useState('welcome');
  const [darkMode, setDarkMode] = useState(false);
  const [morphOverlay, setMorphOverlay] = useState(null);
  const mainRef = useRef(null);
  const morphTimerRef = useRef(null);

  // Elegant Shared-Element & Native View Transition navigator
  const navigateToPage = (nextPage, sourceEvent = null) => {
    if (!nextPage || nextPage === activePage) return;

    // Optional expanding shared-element morph from the clicked card/tile
    if (sourceEvent?.currentTarget && mainRef.current) {
      const targetRect = sourceEvent.currentTarget.getBoundingClientRect();
      const containerRect = mainRef.current.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(sourceEvent.currentTarget);

      if (morphTimerRef.current) clearTimeout(morphTimerRef.current);
      setMorphOverlay({
        top: targetRect.top - containerRect.top,
        left: targetRect.left - containerRect.left,
        width: targetRect.width,
        height: targetRect.height,
        borderRadius: computedStyle.borderRadius || '24px',
        expanded: false,
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMorphOverlay((prev) => (prev ? { ...prev, expanded: true } : null));
        });
      });

      morphTimerRef.current = setTimeout(() => {
        setMorphOverlay(null);
      }, 360);
    }

    if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        flushSync(() => {
          setActivePage(nextPage);
        });
      });
    } else {
      setActivePage(nextPage);
    }
  };
  const [profile, setProfile] = useState({
    name: "Chef Amir",
    email: "amir.kitchen@panganify.id",
    phone: "+62 812-3456-7890",
    dapur: "Dapur MBG Solo",
    image: null,
    language: "id"
  });
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState({
    title: "Transaksi Blockchain Terverifikasi",
    desc: "Sisa limbah organik berhasil disalurkan ke CV EcoEnzym Surakarta."
  });

  // Circular economy reward points (synchronized globally)
  const [totalWasteWeight, setTotalWasteWeight] = useState(325);
  const [totalWastePoints, setTotalWastePoints] = useState(4500);

  // Toast notifications helper
  const triggerNotification = (title, desc) => {
    if (title && desc) {
      setToastMessage({ title, desc });
    }
    setShowToast(true);
  };

  // Auto-hide toast after 6 seconds
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  // Handle Waste submission
  const handleSubmitWaste = (weight, type, partnerName) => {
    const pointsEarned = weight * 10;
    setTotalWasteWeight(prev => prev + weight);
    setTotalWastePoints(prev => prev + pointsEarned);

    triggerNotification(
      `Limbah ${weight} Kg Terdaftarkan di Blockchain`,
      `Berhasil disalurkan ke: ${partnerName}.`
    );

    // Auto navigate back to home screen after a short delay
    setTimeout(() => {
      navigateToPage('home');
    }, 2500);
  };

  return (
    <div
      className={`w-full bg-[#E8EDD6] dark:bg-slate-950 text-[#123F1B] dark:text-slate-150 antialiased font-sans flex flex-col justify-center items-center overflow-hidden ${darkMode ? 'dark' : ''}`}
      style={{ height: '100dvh' }}
    >
      
      {/* MAIN INTERACTIVE HUB (Full-screen on all phones including iPhone Pro Max; centered frame on tablet/desktop) */}
      <main
        ref={mainRef}
        className="w-full md:max-w-[460px] dark:bg-slate-900 shadow-xl shadow-[#123F1B]/10 dark:shadow-slate-950/20 flex flex-col relative overflow-hidden"
        style={{
          height: '100dvh',
          backgroundColor: activePage === 'home' ? '#E8EDD6' : '#F7F9F0',
        }}
      >
        {/* Shared-Element Morph Overlay (Expands smoothly from tapped card/button) */}
        {morphOverlay && (
          <div
            className="pointer-events-none absolute"
            style={{
              zIndex: 9995,
              top: morphOverlay.expanded ? 0 : `${morphOverlay.top}px`,
              left: morphOverlay.expanded ? 0 : `${morphOverlay.left}px`,
              width: morphOverlay.expanded ? '100%' : `${morphOverlay.width}px`,
              height: morphOverlay.expanded ? '100%' : `${morphOverlay.height}px`,
              borderRadius: morphOverlay.expanded ? '0px' : morphOverlay.borderRadius,
              backgroundColor: 'rgba(232, 237, 214, 0.92)',
              opacity: morphOverlay.expanded ? 0 : 0.72,
              transition:
                'top 0.34s cubic-bezier(0.22, 1, 0.36, 1), left 0.34s cubic-bezier(0.22, 1, 0.36, 1), width 0.34s cubic-bezier(0.22, 1, 0.36, 1), height 0.34s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.34s ease-out',
            }}
          />
        )}
        
        {/* Top brand header, hidden on home, ledger, waste, profile, welcome, and chatbot screens */}
        {activePage !== 'chatbot' && activePage !== 'welcome' && activePage !== 'home' && activePage !== 'ledger' && activePage !== 'waste' && activePage !== 'profile' && (
          <TopHeader 
            userInitials={profile.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            userImage={profile.image}
            onProfileClick={(e) => navigateToPage('profile', e)}
            onNotificationToggle={() => triggerNotification(
              profile.language === 'id' ? "Transaksi Blockchain Terverifikasi" : "Blockchain Transaction Verified",
              profile.language === 'id' ? "Sisa limbah organik berhasil disalurkan ke CV EcoEnzym Surakarta." : "Organic waste residue successfully distributed to CV EcoEnzym Surakarta."
            )} 
          />
        )}

        {/* Notification Banner Toast (Absolute position below TopHeader) */}
        {showToast && activePage !== 'welcome' && (
          <div 
            id="notification-toast" 
            className="mx-4 bg-emerald-800 text-white p-3 rounded-2xl flex items-start gap-2.5 shadow-lg animate-bounce z-40 absolute top-20 inset-x-0"
          >
            <i className="fa-solid fa-circle-check text-emerald-300 mt-1 shrink-0"></i>
            <div className="flex-1">
              <p className="text-xs font-semibold">{toastMessage.title}</p>
              <p className="text-[10px] text-emerald-100 mt-0.5">{toastMessage.desc}</p>
            </div>
            <button 
              onClick={() => setShowToast(false)} 
              className="text-emerald-200 hover:text-white cursor-pointer rounded-full hover:bg-white/10 p-0.5"
              title="Tutup"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}

        {/* Main Content Area */}
        {activePage === 'welcome' ? (
          <WelcomeScreen onStart={() => navigateToPage('home')} />
        ) : activePage !== 'chatbot' ? (
          <div
            key={activePage}
            className={`flex-1 overflow-y-auto relative shared-screen-enter ${activePage === 'home' || activePage === 'ledger' || activePage === 'waste' || activePage === 'profile' ? 'pt-0' : 'pt-1'}`}
            style={{
              paddingBottom:
                activePage === 'ledger' || activePage === 'waste'
                  ? '0px'
                  : 'calc(env(safe-area-inset-bottom, 0px) + 96px)',
            }}
          >
            {activePage === 'home' && (
              <HomeScreen 
                onSwitchTab={navigateToPage} 
                onSelectArticle={setSelectedArticle} 
                profile={profile}
                setProfile={setProfile}
                triggerNotification={triggerNotification}
                userInitials={profile.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                onProfileClick={(e) => navigateToPage('profile', e)}
                onNotificationToggle={() => triggerNotification(
                  profile.language === 'id' ? "Transaksi Blockchain Terverifikasi" : "Blockchain Transaction Verified",
                  profile.language === 'id' ? "Sisa limbah organik berhasil disalurkan ke CV EcoEnzym Surakarta." : "Organic waste residue successfully distributed to CV EcoEnzym Surakarta."
                )}
              />
            )}

            {activePage === 'news' && (
              <NewsPortalScreen 
                initialArticle={selectedArticle} 
                onBackToHome={(e) => navigateToPage('home', e)} 
              />
            )}

            {activePage === 'portion' && (
              <PortionPlannerScreen 
                onBackToHome={(e) => navigateToPage('home', e)} 
                onConnectFarmers={(e) => navigateToPage('ledger', e)} 
              />
            )}

            {activePage === 'haccp' && (
              <HaccpScannerScreen 
                onBackToHome={(e) => navigateToPage('home', e)} 
              />
            )}

            {activePage === 'ledger' && (
              <LedgerBcScreen 
                onBackToHome={(e) => navigateToPage('home', e)} 
              />
            )}

            {activePage === 'waste' && (
              <WasteTrackerScreen 
                onBackToHome={(e) => navigateToPage('home', e)} 
                onSubmitWaste={handleSubmitWaste} 
                totalWeight={totalWasteWeight}
                totalPoints={totalWastePoints}
              />
            )}

            {activePage === 'emergency' && (
              <EmergencyScreen 
                onBackToHome={(e) => navigateToPage('home', e)} 
              />
            )}

            {activePage === 'profile' && (
              <ProfileScreen 
                onBackToHome={(e) => navigateToPage('home', e)} 
                profile={profile}
                setProfile={setProfile}
                darkMode={darkMode}
                setDarkMode={setDarkMode}
              />
            )}
          </div>
        ) : (
          <div
            key="chatbot"
            className="flex-1 flex flex-col overflow-hidden relative shared-screen-enter"
            style={{
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)',
            }}
          >
            <AiChatbotScreen 
              onClose={(e) => navigateToPage('home', e)} 
            />
          </div>
        )}

        {/* FLOATING AI CHATBOT POP-UP BUBBLE (Always on top, fixed right above bottom-right navbar) */}
        {activePage !== 'welcome' && activePage !== 'chatbot' && (
          <div
            className="fixed left-0 right-0 w-full md:max-w-[460px] mx-auto pointer-events-none"
            style={{
              zIndex: 9999,
              bottom: 'calc(env(safe-area-inset-bottom, 0px) + 74px)',
            }}
          >
            <button
              type="button"
              id="floating-ai-chatbot-btn"
              onClick={(e) => navigateToPage('chatbot', e)}
              className="pointer-events-auto ml-auto mr-3.5 rounded-full text-white flex items-center justify-center cursor-pointer transition-all-300 hover:scale-110 active:scale-95 pressable group relative"
              style={{
                width: '50px',
                height: '50px',
                backgroundColor: '#123F1B',
                border: '2.5px solid #E8EDD6',
                boxShadow: '0 8px 20px -4px rgba(18, 63, 27, 0.45)',
              }}
              title="AI Chatbot — Asisten Panganan Pintar"
            >
              <i className="fa-solid fa-robot text-lg group-hover:rotate-6 transition-transform"></i>
              {/* Live indicator dot */}
              <span
                className="absolute flex"
                style={{ top: '-2px', right: '-2px', width: '13px', height: '13px' }}
              >
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: '#BDD3A7' }}
                ></span>
                <span
                  className="relative inline-flex rounded-full h-full w-full border-2 border-white"
                  style={{ backgroundColor: '#90AD2E' }}
                ></span>
              </span>
            </button>
          </div>
        )}

        {/* FIXED BOTTOM NAVIGATION BAR */}
        {activePage !== 'welcome' && (
          <Navbar activePage={activePage} setActivePage={navigateToPage} />
        )}
      </main>

    </div>
  );
}

