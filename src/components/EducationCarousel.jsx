import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ALL_ARTICLES } from '../data/articles';

export default function EducationCarousel({ onViewAll, onSelectArticle }) {
  const { t, language } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // Touch swipe handling
  const touchStartX = useRef(null);
  const touchEndX = useRef(null);
  const minSwipeDistance = 40;

  // Carousel articles
  const carouselArticles = ALL_ARTICLES.slice(0, 5);

  // Auto-advance timer
  useEffect(() => {
    if (isPaused || carouselArticles.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % carouselArticles.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, carouselArticles.length]);

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? carouselArticles.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % carouselArticles.length);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > minSwipeDistance) {
      // Swiped left -> Next
      handleNext();
    } else if (distance < -minSwipeDistance) {
      // Swiped right -> Prev
      handlePrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const activeArticle = carouselArticles[currentIndex] || carouselArticles[0];
  const activeTitle = activeArticle.title[language] || activeArticle.title['id'];
  const activeDesc = activeArticle.desc[language] || activeArticle.desc['id'];
  const activeTag = activeArticle.tag[language] || activeArticle.tag['id'];

  return (
    <div className="space-y-2.5">
      {/* Header bar with Live badge & View All */}
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#90AD2E] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#123F1B]"></span>
          </span>
          <h3 className="font-display text-[15px] font-extrabold text-slate-900 dark:text-white tracking-tight">
            {language === 'en' ? "Education & Food News" : "Edukasi & Berita Pangan"}
          </h3>
        </div>
        <button 
          onClick={onViewAll} 
          className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[#123F1B] dark:hover:text-emerald-400 cursor-pointer flex items-center gap-1 transition-all-300"
        >
          {t('feedMore')} <i className="fa-solid fa-chevron-right text-[9px]"></i>
        </button>
      </div>

      {/* Main Hero Promo Slider Card (Reference Fresh Green Gradient Style) */}
      <div 
        className="relative w-full min-h-[178px] rounded-[24px] overflow-hidden bg-fresh-gradient fresh-shadow group select-none cursor-pointer p-4 flex flex-col justify-between"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => onSelectArticle && onSelectArticle(activeArticle)}
      >
        {/* Subtle decorative light orbs */}
        <div className="pointer-events-none absolute -top-10 -left-10 w-36 h-36 rounded-full bg-white/10 blur-2xl"></div>
        <div className="pointer-events-none absolute -bottom-12 right-6 w-40 h-40 rounded-full bg-[#123F1B]/45 blur-2xl"></div>

        {/* Top Badges & Slide Counter */}
        <div className="relative z-10 flex justify-between items-center mb-2">
          <div className="flex items-center gap-1.5">
            <span className="bg-white/20 backdrop-blur-md text-white text-[9px] font-bold px-2.5 py-0.5 rounded-full tracking-wide border border-white/15">
              {activeTag}
            </span>
            <span className="text-white/85 text-[9px] font-semibold flex items-center gap-1">
              <i className="fa-regular fa-clock text-[8px]"></i>{activeArticle.time}
            </span>
          </div>

          <span className="bg-black/20 backdrop-blur-sm text-white/90 text-[9px] font-mono px-2 py-0.5 rounded-full border border-white/10">
            {currentIndex + 1} / {carouselArticles.length}
          </span>
        </div>

        {/* Content Row: Text + CTA on left, Circular Framed Photo on right */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-2 pr-1">
            <h4 className="font-display text-white text-[15px] sm:text-base font-extrabold leading-snug line-clamp-2 drop-shadow-xs">
              {activeTitle}
            </h4>
            <p className="text-white/85 text-[11px] line-clamp-2 leading-relaxed">
              {activeDesc}
            </p>
            <div className="pt-1 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 bg-white text-[#123F1B] text-[10px] font-extrabold px-3.5 py-1.5 rounded-full shadow-sm group-hover:scale-105 transition-transform">
                {language === 'en' ? "Read Article" : "Baca Artikel"}
                <i className="fa-solid fa-arrow-right text-[9px]"></i>
              </span>
            </div>
          </div>

          {/* Circular Framed Visual (Reference Salad Bowl Motif) */}
          <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28">
            <div className="w-full h-full rounded-full overflow-hidden ring-4 ring-white/25 shadow-xl bg-white/10">
              <img 
                key={activeArticle.id}
                src={activeArticle.image} 
                alt={activeTitle}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=800";
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom Row: Pagination Dots (Reference Bottom-Left Style) */}
        <div className="relative z-10 flex items-center justify-between pt-3">
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            {carouselArticles.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex 
                    ? 'w-5 bg-white shadow-xs' 
                    : 'w-1.5 bg-white/40 hover:bg-white/75'
                }`}
                title={`Slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Compact Prev/Next controls */}
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={handlePrev}
              className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer border border-white/15"
              title="Sebelumnya"
            >
              <i className="fa-solid fa-chevron-left text-[9px]"></i>
            </button>
            <button
              onClick={handleNext}
              className="w-6 h-6 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer border border-white/15"
              title="Selanjutnya"
            >
              <i className="fa-solid fa-chevron-right text-[9px]"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
