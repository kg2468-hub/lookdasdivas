import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CaretLeft, CaretRight } from '@phosphor-icons/react';
import type { HeroBannerSlide, ProductCategory } from '../../types/store';

interface HeroCarouselProps {
  slides: HeroBannerSlide[];
  onSelectSlideAction: (category?: ProductCategory, slug?: string) => void;
}

const AUTO_ADVANCE_MS = 6500;

export function HeroCarousel({ slides, onSelectSlideAction }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  const count = slides.length;

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const timer = window.setInterval(goNext, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [goNext, isPaused, count]);

  const handlePointerDown = (clientX: number) => {
    dragStartX.current = clientX;
    didDrag.current = false;
  };

  const handlePointerUp = (clientX: number) => {
    if (dragStartX.current === null) return;
    const delta = clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(delta) > 48) {
      didDrag.current = true;
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const currentSlide = slides[activeIndex];

  return (
    <section
      className="hero"
      aria-roledescription="carrossel"
      aria-label="Destaques e promoções da loja"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        dragStartX.current = null;
      }}
      onTouchStart={(e) => handlePointerDown(e.touches[0].clientX)}
      onTouchEnd={(e) => handlePointerUp(e.changedTouches[0].clientX)}
      onMouseDown={(e) => handlePointerDown(e.clientX)}
      onMouseUp={(e) => handlePointerUp(e.clientX)}
    >
      <div className="hero__track">
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={slide.id}
              className={`hero__slide ${isActive ? 'hero__slide--active' : ''}`}
              aria-hidden={!isActive}
              onClick={() => {
                if (!didDrag.current) {
                  onSelectSlideAction(slide.targetCategory, slide.targetSlug);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <img
                src={slide.imageUrl}
                alt={slide.imageAlt}
                className="hero__image"
                loading={index === 0 ? 'eager' : 'lazy'}
                draggable={false}
              />
              <div className="hero__gradient" />
            </div>
          );
        })}
      </div>

      <div className="hero__content">
        <div className="hero__content-inner">
          <span className="hero__eyebrow">{currentSlide.eyebrow}</span>
          <h1 className="hero__title">{currentSlide.title}</h1>
          <p className="hero__subtitle">{currentSlide.subtitle}</p>
          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--ghost-light"
              onClick={() =>
                onSelectSlideAction(currentSlide.targetCategory, currentSlide.targetSlug)
              }
            >
              <span>{currentSlide.ctaLabel}</span>
              <ArrowRight size={16} weight="light" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {count > 1 && (
        <div className="hero__controls" aria-label="Controles do banner">
          <button
            type="button"
            className="hero__arrow"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Banner anterior"
          >
            <CaretLeft size={18} weight="light" />
          </button>

          <div className="hero__dots" role="tablist" aria-label="Slides do banner">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Ir para slide ${idx + 1}: ${slide.eyebrow}`}
                className={`hero__dot ${idx === activeIndex ? 'hero__dot--active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(idx);
                }}
              />
            ))}
          </div>

          <button
            type="button"
            className="hero__arrow"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Próximo banner"
          >
            <CaretRight size={18} weight="light" />
          </button>
        </div>
      )}
    </section>
  );
}
