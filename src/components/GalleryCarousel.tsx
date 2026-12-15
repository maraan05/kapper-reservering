import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';
import type { GalleryPhoto } from '../types/booking';
import { useI18n } from '../lib/i18n';

interface GalleryCarouselProps {
  photos: GalleryPhoto[];
}

export function GalleryCarousel({ photos }: GalleryCarouselProps) {
  const { lang, t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, photos.length]);

  function scrollByCard(direction: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(340, el.clientWidth * 0.8);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2
            className="text-2xl font-semibold tracking-tight sm:text-3xl"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.025em' }}
          >
            {t.landing.galleryHeading}
          </h2>
          <p className="mt-1.5 text-sm sm:text-[15px]" style={{ color: 'var(--text-secondary)' }}>
            {t.landing.gallerySubtitle}
          </p>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label={t.landing.galleryPrev}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label={t.landing.galleryNext}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Snap Carousel */}
      <div
        ref={trackRef}
        className="snap-strip -mx-4 flex gap-4 overflow-x-auto px-4 pb-3 scroll-pl-4 scroll-pr-4 sm:mx-0 sm:px-0 sm:scroll-pl-0 sm:scroll-pr-0"
      >
        {photos.map((photo, index) => {
          const title = lang === 'nl' ? photo.titleNl : photo.titleEn;
          const caption = lang === 'nl' ? photo.captionNl : photo.captionEn;

          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative aspect-[4/5] w-[264px] shrink-0 snap-start overflow-hidden rounded-3xl text-left transition-transform duration-300 hover:-translate-y-0.5 sm:w-[292px]"
              style={{
                border: '1px solid var(--border)',
                background: `var(--card-studio-${photo.studioSurface})`,
              }}
            >
              {photo.imageSrc ? (
                <img
                  src={photo.imageSrc}
                  alt={title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between p-5">
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md"
                      style={{
                        backgroundColor: 'var(--surface-glass)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      {t.landing.galleryPlaceholderTag}
                    </span>
                  </div>

                  <div className="my-auto flex flex-col items-center justify-center gap-2.5 opacity-60">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={{ border: '1px dashed var(--border-strong)' }}
                    >
                      <ImageIcon
                        className="h-5 w-5"
                        style={{ color: 'var(--text-secondary)' }}
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <p
                      className="text-[15px] font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {title}
                    </p>
                    <p
                      className="mt-0.5 line-clamp-2 text-xs leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {caption}
                    </p>
                  </div>
                </div>
              )}

              {photo.imageSrc ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-5 text-white">
                  <p className="text-[15px] font-semibold tracking-tight">{title}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-white/80">{caption}</p>
                </div>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && activeIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'nl' ? activePhoto.titleNl : activePhoto.titleEn}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.72)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveIndex(null);
          }}
        >
          <div
            className="animate-sheet-up relative w-full max-w-md overflow-hidden rounded-3xl"
            style={{
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--border-strong)',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label={t.landing.closeLightbox}
              className="absolute top-3.5 right-3.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md"
              style={{
                backgroundColor: 'var(--surface-glass)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className="flex aspect-[4/5] w-full flex-col items-center justify-center"
              style={{
                background: activePhoto.imageSrc
                  ? '#000000'
                  : `var(--card-studio-${activePhoto.studioSurface})`,
              }}
            >
              {activePhoto.imageSrc ? (
                <img
                  src={activePhoto.imageSrc}
                  alt={lang === 'nl' ? activePhoto.titleNl : activePhoto.titleEn}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="px-8 text-center">
                  <div
                    className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
                    style={{ border: '1px dashed var(--border-strong)' }}
                  >
                    <ImageIcon
                      className="h-6 w-6"
                      style={{ color: 'var(--text-secondary)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {t.landing.galleryPlaceholderTag}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {t.landing.galleryPlaceholderNote}
                  </p>
                </div>
              )}
            </div>

            <div
              className="flex items-center justify-between gap-4 px-5 py-4"
              style={{ borderTop: '1px solid var(--border)' }}
            >
              <div className="min-w-0">
                <p
                  className="truncate text-[15px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {lang === 'nl' ? activePhoto.titleNl : activePhoto.titleEn}
                </p>
                <p
                  className="mt-0.5 truncate text-xs"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {lang === 'nl' ? activePhoto.captionNl : activePhoto.captionEn}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                  }
                  aria-label={t.landing.galleryPrev}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                  aria-label={t.landing.galleryNext}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
