import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { GalleryCarousel } from '../components/GalleryCarousel';
import { LocationSection } from '../components/LocationSection';
import { GALLERY_PHOTOS } from '../data/gallery';
import { useI18n } from '../lib/i18n';

// Temporarily disabled until Andrea's real client photos arrive (Frontend update 3)
const SHOW_RECENT_WORK_GALLERY = false;

export function LandingPage() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-3xl px-4 pt-16 pb-16 text-center sm:px-6 sm:pt-24 sm:pb-20">
          <h1
            className="mx-auto max-w-2xl text-balance text-4xl font-semibold tracking-tight sm:text-6xl"
            style={{
              color: 'var(--text-primary)',
              letterSpacing: '-0.035em',
              lineHeight: 1.06,
            }}
          >
            {t.landing.heroTitle}
          </h1>

          <p
            className="mx-auto mt-5 max-w-lg text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            {t.landing.heroSubtitle}
          </p>

          <div className="mt-9 flex justify-center">
            <Link
              to="/book"
              className="hero-cta inline-flex min-h-[52px] items-center gap-2 rounded-full px-8 text-[15px] font-medium"
            >
              <span>{t.landing.heroCta}</span>
              <ChevronRight className="hero-cta-icon h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Client Haircut Gallery (re-enable via SHOW_RECENT_WORK_GALLERY once real photos arrive) */}
        {SHOW_RECENT_WORK_GALLERY ? (
          <section
            className="py-14 sm:py-16"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <div className="mx-auto max-w-5xl px-4 sm:px-6">
              <GalleryCarousel photos={GALLERY_PHOTOS} />
            </div>
          </section>
        ) : null}

        {/* Embedded Google Maps Location */}
        <LocationSection />
      </main>

      <Footer />
    </div>
  );
}
