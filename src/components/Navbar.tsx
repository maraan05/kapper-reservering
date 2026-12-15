import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme';
import { useI18n } from '../lib/i18n';
import { BrandMark } from './BrandMark';

export function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const { lang, setLang, t } = useI18n();
  const { pathname } = useLocation();
  const isLanding = pathname === '/';

  return (
    <header
      className="sticky top-0 z-30 h-14 backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: 'var(--surface-glass)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight sm:text-[15px]"
          style={{ color: 'var(--text-primary)' }}
        >
          <BrandMark className="h-[18px] w-[18px] shrink-0" />
          <span>{t.brand}</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-2.5" aria-label="Hoofdnavigatie">
          {/* Bilingual NL / EN toggle */}
          <div
            className="inline-flex items-center rounded-full p-0.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
            }}
            role="group"
            aria-label={t.nav.languageLabel}
          >
            <button
              type="button"
              onClick={() => setLang('nl')}
              aria-pressed={lang === 'nl'}
              className="min-h-[32px] rounded-full px-2.5 transition-colors"
              style={{
                backgroundColor: lang === 'nl' ? 'var(--bg)' : 'transparent',
                color: lang === 'nl' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              NL
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className="min-h-[32px] rounded-full px-2.5 transition-colors"
              style={{
                backgroundColor: lang === 'en' ? 'var(--bg)' : 'transparent',
                color: lang === 'en' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              EN
            </button>
          </div>

          {/* Light / Dark mode toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t.nav.switchToLight : t.nav.switchToDark}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            }}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isLanding ? (
            <Link
              to="/book"
              className="hidden min-h-[36px] items-center rounded-full px-4 text-xs font-medium text-white transition-opacity hover:opacity-90 sm:inline-flex sm:text-[13px]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {t.nav.bookNow}
            </Link>
          ) : (
            <Link
              to="/"
              className="inline-flex min-h-[36px] items-center rounded-full px-3.5 text-xs font-medium transition-colors sm:text-[13px]"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              {t.nav.home}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
