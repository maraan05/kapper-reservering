import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { AdminTimeslot } from '../types/booking';
import { Navbar } from '../components/Navbar';
import { AddTimeslotsSheet } from '../components/AddTimeslotsSheet';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  deleteTimeslot,
  freeTimeslot,
  getAdminTimeslots,
  getBarberSession,
  isDemoMode,
  onBarberAuthChange,
  signInBarber,
  signOutBarber,
} from '../lib/api';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  formatDateHeading,
  formatFullDateTime,
  formatTimeRange,
  getLocalDateKey,
  groupSlotsByDate,
  normalizeWhatsAppUrl,
} from '../lib/dates';
import { useI18n } from '../lib/i18n';

type TimeframeFilter = 'upcoming' | 'past' | 'all';
type StatusFilter = 'all' | 'booked' | 'open';

type PendingAction =
  | { type: 'free'; slot: AdminTimeslot }
  | { type: 'delete'; slot: AdminTimeslot };

export function AdminPage() {
  const { lang, t } = useI18n();
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [slots, setSlots] = useState<AdminTimeslot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('upcoming');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [showAddSheet, setShowAddSheet] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const session = await getBarberSession();
        if (active) setUser(session);
      } catch {
        // Unconfigured or unauthenticated
      } finally {
        if (active) setAuthChecked(true);
      }
    })();

    const unsubscribe = onBarberAuthChange((nextUser) => {
      setUser(nextUser);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const loadSlots = useCallback(async () => {
    if (!user) return;
    setLoadingSlots(true);
    try {
      const data = await getAdminTimeslots();
      setSlots(data);
    } finally {
      setLoadingSlots(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadSlots();
    }
  }, [user, loadSlots]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      const signedIn = await signInBarber(email, password);
      setUser(signedIn);
      setPassword('');
    } catch {
      setLoginError(t.admin.loginError);
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleSignOut() {
    await signOutBarber();
    setUser(null);
    setSlots([]);
  }

  async function handleConfirmAction() {
    if (!pendingAction) return;
    setActionBusy(true);
    try {
      if (pendingAction.type === 'free' && pendingAction.slot.reservation) {
        await freeTimeslot(pendingAction.slot.reservation.id);
      } else if (pendingAction.type === 'delete') {
        await deleteTimeslot(pendingAction.slot.id);
      }
      setPendingAction(null);
      await loadSlots();
    } finally {
      setActionBusy(false);
    }
  }

  const nowMs = Date.now();

  const { upcomingOpen, upcomingBooked } = useMemo(() => {
    let open = 0;
    let booked = 0;
    for (const s of slots) {
      if (new Date(s.start_time).getTime() >= nowMs) {
        if (s.reservation) booked += 1;
        else open += 1;
      }
    }
    return { upcomingOpen: open, upcomingBooked: booked };
  }, [slots, nowMs]);

  const filteredSlots = useMemo(() => {
    return slots.filter((s) => {
      const startMs = new Date(s.start_time).getTime();
      if (timeframe === 'upcoming' && startMs < nowMs) return false;
      if (timeframe === 'past' && startMs >= nowMs) return false;
      if (statusFilter === 'booked' && !s.reservation) return false;
      if (statusFilter === 'open' && s.reservation) return false;
      return true;
    });
  }, [slots, timeframe, statusFilter, nowMs]);

  const grouped = useMemo(() => groupSlotsByDate(filteredSlots), [filteredSlots]);
  const existingDateKeys = useMemo(
    () => new Set(slots.map((s) => getLocalDateKey(s.start_time))),
    [slots]
  );
  const sortedDateKeys = useMemo(() => {
    const keys = Array.from(grouped.keys());
    return timeframe === 'past' ? keys.reverse() : keys;
  }, [grouped, timeframe]);

  if (!isSupabaseConfigured && !isDemoMode) {
    return (
      <div className="flex min-h-dvh flex-col">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
          <div
            className="w-full rounded-3xl p-6 text-center"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
            }}
          >
            <h1 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.admin.configMissingTitle}
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.admin.configMissingBody}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      {isDemoMode ? (
        <div
          className="px-4 py-2 text-center text-xs font-medium"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {t.admin.demoBanner}
        </div>
      ) : null}

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {!authChecked ? (
          <div className="py-16 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {t.booking.loading}
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-sm py-8 sm:py-14">
            <h1
              className="text-3xl font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
            >
              {t.admin.loginTitle}
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t.admin.loginSubtitle}
            </p>

            {isDemoMode ? (
              <p
                className="mt-4 rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                {t.admin.demoLoginHint}
              </p>
            ) : null}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="barber-email"
                  className="mb-1.5 block text-xs font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.admin.email}
                </label>
                <input
                  id="barber-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl px-3.5 text-[15px]"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="barber-password"
                  className="mb-1.5 block text-xs font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.admin.password}
                </label>
                <input
                  id="barber-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[46px] w-full rounded-xl px-3.5 text-[15px]"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                />
              </div>

              {loginError ? (
                <div
                  role="alert"
                  className="rounded-xl px-3.5 py-2.5 text-sm"
                  style={{
                    backgroundColor: 'var(--danger-soft)',
                    color: 'var(--danger)',
                  }}
                >
                  {loginError}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loginBusy}
                className="min-h-[48px] w-full rounded-full text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {loginBusy ? t.admin.signingIn : t.admin.signIn}
              </button>
            </form>
          </div>
        ) : (
          <div>
            {/* Dashboard Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1
                  className="text-3xl font-semibold tracking-tight"
                  style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}
                >
                  {t.admin.dashboardTitle}
                </h1>
                <p
                  className="tabular-nums mt-1.5 text-sm"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {t.admin.summaryUpcoming(upcomingOpen, upcomingBooked)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSheet(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.admin.addSlots}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  aria-label={t.admin.signOut}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-sm font-medium"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">{t.admin.signOut}</span>
                </button>
              </div>
            </div>

            {/* Segmented Filters */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex rounded-full p-1 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                {(
                  [
                    ['upcoming', t.admin.filterUpcoming],
                    ['past', t.admin.filterPast],
                    ['all', t.admin.filterAll],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTimeframe(key)}
                    className="min-h-[34px] rounded-full px-3.5 transition-colors"
                    style={{
                      backgroundColor: timeframe === key ? 'var(--bg)' : 'transparent',
                      color:
                        timeframe === key
                          ? 'var(--text-primary)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div
                className="inline-flex rounded-full p-1 text-xs font-medium"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                {(
                  [
                    ['all', t.admin.statusAll],
                    ['booked', t.admin.statusBooked],
                    ['open', t.admin.statusOpen],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className="min-h-[34px] rounded-full px-3.5 transition-colors"
                    style={{
                      backgroundColor: statusFilter === key ? 'var(--bg)' : 'transparent',
                      color:
                        statusFilter === key
                          ? 'var(--text-primary)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Agenda List */}
            <div className="mt-8 space-y-8">
              {loadingSlots ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-20 animate-pulse rounded-2xl"
                      style={{ backgroundColor: 'var(--bg-secondary)' }}
                    />
                  ))}
                </div>
              ) : sortedDateKeys.length === 0 ? (
                <div
                  className="rounded-3xl px-6 py-14 text-center text-sm"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {t.admin.emptyAgenda}
                </div>
              ) : (
                sortedDateKeys.map((dateKey) => {
                  const dayRows = grouped.get(dateKey) ?? [];
                  return (
                    <section key={dateKey}>
                      <h2
                        className="mb-3 text-base font-semibold tracking-tight"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {formatDateHeading(dateKey, lang)}
                      </h2>
                      <div
                        className="divide-y overflow-hidden rounded-2xl"
                        style={{
                          border: '1px solid var(--border)',
                          backgroundColor: 'var(--bg)',
                        }}
                      >
                        {dayRows.map((slot) => {
                          const res = slot.reservation;
                          return (
                            <div
                              key={slot.id}
                              className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
                              style={{ borderColor: 'var(--border)' }}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span
                                    className="tabular-nums text-[15px] font-semibold"
                                    style={{ color: 'var(--text-primary)' }}
                                  >
                                    {formatTimeRange(slot.start_time, slot.end_time, lang)}
                                  </span>
                                  <span
                                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                                    style={{
                                      backgroundColor: res
                                        ? 'var(--accent-soft)'
                                        : 'var(--bg-secondary)',
                                      color: res
                                        ? 'var(--accent)'
                                        : 'var(--text-secondary)',
                                    }}
                                  >
                                    {res ? t.admin.statusBooked : t.admin.statusOpen}
                                  </span>
                                </div>

                                {res ? (
                                  <div className="mt-2 space-y-1">
                                    <p
                                      className="text-sm font-medium"
                                      style={{ color: 'var(--text-primary)' }}
                                    >
                                      {res.first_name} {res.last_name}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
                                      <a
                                        href={`tel:${res.phone}`}
                                        className="tabular-nums inline-flex items-center gap-1 font-medium hover:underline"
                                        style={{ color: 'var(--accent)' }}
                                      >
                                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>{res.phone}</span>
                                      </a>
                                      <a
                                        href={normalizeWhatsAppUrl(res.phone)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-medium hover:underline"
                                        style={{ color: 'var(--success)' }}
                                      >
                                        <MessageCircle
                                          className="h-3.5 w-3.5"
                                          aria-hidden="true"
                                        />
                                        <span>{t.admin.whatsappClient}</span>
                                      </a>
                                    </div>
                                    {res.note ? (
                                      <p
                                        className="pt-1 text-xs leading-relaxed"
                                        style={{ color: 'var(--text-secondary)' }}
                                      >
                                        “{res.note}”
                                      </p>
                                    ) : null}
                                  </div>
                                ) : null}
                              </div>

                              <div className="flex shrink-0 flex-wrap items-center gap-2">
                                {res ? (
                                  <button
                                    type="button"
                                    onClick={() => setPendingAction({ type: 'free', slot })}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
                                    style={{
                                      backgroundColor: 'var(--bg-secondary)',
                                      color: 'var(--text-primary)',
                                      border: '1px solid var(--border)',
                                    }}
                                  >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    <span>{t.admin.freeSlot}</span>
                                  </button>
                                ) : null}

                                <button
                                  type="button"
                                  onClick={() => setPendingAction({ type: 'delete', slot })}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium"
                                  style={{
                                    backgroundColor: 'var(--danger-soft)',
                                    color: 'var(--danger)',
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>{t.admin.deleteSlot}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })
              )}
            </div>
          </div>
        )}
      </main>

      <AddTimeslotsSheet
        open={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        onSaved={() => void loadSlots()}
        existingDateKeys={existingDateKeys}
      />

      <ConfirmDialog
        open={pendingAction !== null}
        title={
          pendingAction?.type === 'free'
            ? t.admin.confirmFreeTitle
            : t.admin.confirmDeleteTitle
        }
        body={
          !pendingAction
            ? ''
            : pendingAction.type === 'free' && pendingAction.slot.reservation
              ? t.admin.confirmFreeBody(
                  `${pendingAction.slot.reservation.first_name} ${pendingAction.slot.reservation.last_name}`,
                  formatFullDateTime(
                    pendingAction.slot.start_time,
                    pendingAction.slot.end_time,
                    lang
                  )
                )
              : pendingAction.slot.reservation
                ? t.admin.confirmDeleteBookedBody(
                    `${pendingAction.slot.reservation.first_name} ${pendingAction.slot.reservation.last_name}`,
                    formatFullDateTime(
                      pendingAction.slot.start_time,
                      pendingAction.slot.end_time,
                      lang
                    )
                  )
                : t.admin.confirmDeleteOpenBody(
                    formatFullDateTime(
                      pendingAction.slot.start_time,
                      pendingAction.slot.end_time,
                      lang
                    )
                  )
        }
        confirmLabel={
          pendingAction?.type === 'free'
            ? t.admin.confirmFreeAction
            : t.admin.confirmDeleteAction
        }
        destructive={pendingAction?.type === 'delete'}
        busy={actionBusy}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => void handleConfirmAction()}
      />
    </div>
  );
}
