import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';

/**
 * Landing hero with Andrea's studio photo.
 * - Phone: text first, whole photo below.
 * - Tablet (md): text beside the whole photo.
 * - Desktop (lg): full-width photo behind white text.
 *
 * To replace the photo, overwrite the files in /public/studio (same framing and
 * proportions). The desktop crop lives in `.studio-hero-photo` in index.css.
 */
export function StudioHero() {
  const { t } = useI18n();

  return (
    <section className="studio-hero">
      <div className="studio-hero-inner mx-auto grid max-w-5xl gap-8 px-4 pt-10 pb-12 sm:px-6 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-9 md:py-14">
        <div>
          <h1 className="studio-hero-title text-balance text-4xl font-semibold md:text-[40px]">
            {t.landing.heroTitle}
          </h1>

          <p className="studio-hero-subtitle mt-4 text-base leading-relaxed lg:mt-5 lg:text-lg">
            {t.landing.heroSubtitle}
          </p>

          <Link
            to="/book"
            className="hero-cta mt-7 inline-flex min-h-[52px] items-center gap-2 rounded-full px-8 text-[15px] font-medium lg:mt-8"
          >
            <span>{t.landing.heroCta}</span>
            <ChevronRight className="hero-cta-icon h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <img
          className="studio-hero-photo"
          src="/studio/studio-1200.webp"
          srcSet="/studio/studio-800.webp 800w, /studio/studio-1200.webp 1200w, /studio/studio-1826.webp 1826w"
          sizes="(min-width: 1024px) 100vw, (min-width: 768px) 50vw, 100vw"
          width={1826}
          height={2000}
          alt={t.landing.heroImageAlt}
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
