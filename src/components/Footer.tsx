import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { SHOP_ADDRESS, SHOP_MAPS_URL } from '../data/shop';
import { BrandMark } from './BrandMark';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer
      className="mt-auto"
      style={{
        borderTop: '1px solid var(--border)',
        backgroundColor: 'var(--bg-secondary)',
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-7 text-sm sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span
            className="inline-flex items-center gap-2 font-medium"
            style={{ color: 'var(--text-primary)' }}
          >
            <BrandMark className="h-4 w-4 shrink-0" />
            <span>{t.brand}</span>
          </span>

          <a
            href={SHOP_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80 sm:text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{SHOP_ADDRESS}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
          </a>
        </div>

        <Link
          to="/admin"
          className="inline-flex min-h-[44px] items-center text-xs font-medium transition-opacity hover:opacity-80"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t.landing.footerBarberLogin}
        </Link>
      </div>
    </footer>
  );
}
