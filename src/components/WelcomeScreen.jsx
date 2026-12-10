import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function WelcomeScreen({ onStart }) {
  const { t } = useLanguage();
  const [isSplashing, setIsSplashing] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handleSignInClick = () => {
    if (isSplashing) return;
    setIsSplashing(true);

    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 1500);

    const doneTimer = setTimeout(() => {
      if (onStart) onStart();
    }, 1850);

    timersRef.current = [fadeTimer, doneTimer];
  };

  return (
    <div className="relative w-full h-full bg-[#E8EDD6] dark:bg-slate-900 overflow-hidden flex flex-col justify-between animate-[fadeIn_0.4s_ease-out]">
      {/* ========================================================================= */}
      {/* SPLASH LOADING SCREEN OVERLAY (Triggered after clicking Sign in)          */}
      {/* ========================================================================= */}
      {isSplashing && (
        <div
          className={`absolute inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-350 ${
            isFadingOut ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            background: 'radial-gradient(circle at 50% 42%, #F7F9F0 0%, #E8EDD6 65%, #D8E4C5 100%)',
          }}
        >
          {/* Decorative soft botanical glow */}
          <div
            className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-45"
            style={{ backgroundColor: '#BDD3A7' }}
          ></div>

          {/* Centered Logo P + Expanding Pulse Halo */}
          <div className="relative flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center">
              {/* Outer pulsing rings */}
              <span
                className="absolute w-28 h-28 rounded-full"
                style={{
                  border: '2px solid #90AD2E',
                  animation: 'splashRingPulse 1.5s cubic-bezier(0.22, 1, 0.36, 1) infinite',
                }}
              ></span>
              <span
                className="absolute w-28 h-28 rounded-full"
                style={{
                  border: '2px solid #BDD3A7',
                  animation: 'splashRingPulse 1.5s cubic-bezier(0.22, 1, 0.36, 1) 0.55s infinite',
                }}
              ></span>

              {/* Circular soft badge holding Logo P */}
              <div
                className="relative z-10 w-28 h-28 rounded-[32px] bg-white/90 shadow-xl flex items-center justify-center p-4"
                style={{
                  border: '2px solid #BDD3A7',
                  boxShadow: '0 16px 36px -10px rgba(18, 63, 27, 0.25)',
                  animation: 'splashLogoPop 0.65s cubic-bezier(0.22, 1, 0.36, 1) both',
                }}
              >
                <img
                  src="/panganify.png"
                  alt="Panganify Logo"
                  className="w-full h-full object-contain drop-shadow-sm"
                />
              </div>
            </div>

            {/* Wordmark "PANGANIFY" underneath Logo P */}
            <div className="mt-6 text-center space-y-1.5">
              <h1
                className="font-display text-2xl sm:text-[26px] font-black uppercase"
                style={{
                  color: '#123F1B',
                  animation: 'splashTextRise 0.6s ease-out 0.2s both',
                }}
              >
                PANGANIFY
              </h1>
              <p
                className="text-[11px] font-bold tracking-wider uppercase"
                style={{
                  color: 'rgba(18, 63, 27, 0.65)',
                  animation: 'fadeIn 0.5s ease-out 0.38s both',
                }}
              >
                Smart Food Management
              </p>
            </div>

            {/* Sleek Animated Loading Progress Bar */}
            <div
              className="mt-7 w-40 h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'rgba(18, 63, 27, 0.12)' }}
            >
              <div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #90AD2E 0%, #123F1B 100%)',
                  animation: 'splashProgress 1.5s cubic-bezier(0.4, 0, 0.2, 1) forwards',
                }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Top section with Hero Image */}
      <div className="relative h-[48%] sm:h-[50%] w-full">
        {/* Hero Image with bottom fade mask */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <img
            alt="Fresh Organic Salad"
            className="w-full h-full object-cover object-center image-fade-bottom opacity-90 transition-transform duration-700 hover:scale-105"
            src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=800"
            onError={(e) => {
              // Fallback food photo if image offline
              e.target.src = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800";
            }}
          />
        </div>
      </div>

      {/* Bottom section with Text Headline & Action CTA */}
      <div
        className="flex-1 flex flex-col justify-end px-8 z-10 relative bg-gradient-to-t from-[#E8EDD6] via-[#E8EDD6] to-transparent dark:from-slate-900 dark:via-slate-900 dark:to-transparent pt-4"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 36px)' }}
      >
        {/* Logo & Headline Text */}
        <div className="text-center mb-8 relative">
          {/* Logo P Standalone replacing Discovery text */}
          <div className="flex justify-center mb-3">
            <img
              src="/panganify.png"
              alt="Panganify"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md hover:scale-105 transition-transform duration-300"
            />
          </div>

          <h2 className="font-serif-welcome text-[27px] sm:text-[32px] leading-[1.25] font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('welcomeHeadlinePart1')}{' '}
            <span className="text-brand-green italic font-medium">{t('welcomeHeadlinePart2')}</span>{' '}
            {t('welcomeHeadlinePart3')} <br />
            <span className="text-brand-brown">{t('welcomeHeadlinePart4')}</span>
          </h2>

          {/* Decorative scribble underline vector */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-48 h-4 pointer-events-none">
            <svg
              className="w-full h-full opacity-80"
              fill="none"
              stroke="#90AD2E"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              viewBox="0 0 180 20"
            >
              <path d="M10,10 Q50,0 90,12 T170,8"></path>
            </svg>
          </div>
        </div>

        {/* Call to Action Buttons */}
        <div className="w-full space-y-4 pt-2">
          {/* Primary Sign In Button */}
          <button
            onClick={handleSignInClick}
            className="w-full bg-brand-green-gradient text-white rounded-full py-4 text-base font-semibold shadow-[0_8px_20px_rgba(125,189,62,0.35)] transition-all duration-200 hover:scale-[1.02] active:scale-95 cursor-pointer flex items-center justify-center gap-2 group"
          >
            <span>{t('welcomeSignInBtn')}</span>
            <i className="fa-solid fa-arrow-right text-sm group-hover:translate-x-1 transition-transform"></i>
          </button>

          {/* Secondary Sign Up Prompt */}
          <p className="text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
            {t('welcomeNoAccount')}{' '}
            <button
              onClick={handleSignInClick}
              className="text-brand-green font-bold hover:underline cursor-pointer focus:outline-none"
            >
              {t('welcomeSignUpNow')}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
