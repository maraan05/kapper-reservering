import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { SHOP_ADDRESS, SHOP_COORDS, SHOP_MAPS_URL, SHOP_NAME } from '../data/shop';
import { useI18n } from '../lib/i18n';

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

export function LocationSection() {
  const { t } = useI18n();
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: SHOP_COORDS,
      zoom: 16,
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
    });

    map.attributionControl.setPrefix(false);

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'andrea-map-pin-wrapper',
      html: '<div class="andrea-map-pin"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
      popupAnchor: [0, -12],
    });

    L.marker(SHOP_COORDS, { icon: pinIcon })
      .addTo(map)
      .bindPopup(
        `<div style="font-size:13px;line-height:1.4"><strong>${SHOP_NAME}</strong><br/><span style="opacity:0.75">Wilhelminasingel 38, Nijmegen</span></div>`
      );

    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      map.remove();
    };
  }, []);

  return (
    <section
      className="py-14 sm:py-16"
      style={{ borderTop: '1px solid var(--border)' }}
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.025em' }}
            >
              {t.landing.locationHeading}
            </h2>
            <p
              className="mt-1.5 text-sm sm:text-[15px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {SHOP_ADDRESS}
            </p>
          </div>

          <a
            href={SHOP_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-xs font-medium transition-opacity hover:opacity-85 sm:text-sm"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            <MapPin
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
            <span>{t.landing.openInMaps}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
          </a>
        </div>

        <div
          className="relative h-[280px] w-full overflow-hidden rounded-3xl sm:h-[340px]"
          style={{
            border: '1px solid var(--border)',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            ref={mapContainerRef}
            aria-label={`${SHOP_NAME} — ${SHOP_ADDRESS}`}
            className="andrea-map h-full w-full"
          />
        </div>
      </div>
    </section>
  );
}
