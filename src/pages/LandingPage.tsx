import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { GalleryCarousel } from '../components/GalleryCarousel';
import { LocationSection } from '../components/LocationSection';
import { StudioHero } from '../components/StudioHero';
import { GALLERY_PHOTOS } from '../data/gallery';

// Temporarily disabled until Andrea's real client photos arrive (Frontend update 3)
const SHOW_RECENT_WORK_GALLERY = false;

export function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      <main className="flex-1">
        <StudioHero />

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
