import type { Session } from '@supabase/supabase-js';
import type {
  AdminTimeslot,
  BookTimeslotInput,
  BookingConfirmation,
  NewTimeslotInput,
  PublicTimeslot,
  Reservation,
} from '../types/booking';
import { isSupabaseConfigured, supabase } from './supabase';

export const isDemoMode = import.meta.env.DEV && !isSupabaseConfigured;

// ---------------------------------------------------------------------------
// Local DEV preview store (active ONLY when running locally without Supabase)
// ---------------------------------------------------------------------------

const DEMO_SLOTS_KEY = 'andrea-demo-slots-v1';
const DEMO_AUTH_KEY = 'andrea-demo-auth-v1';

interface DemoStoredSlot {
  id: string;
  start_time: string;
  end_time: string;
  reservation: Reservation | null;
}

function makeSlotIso(dayOffset: number, hour: number, minute: number): string {
  const now = new Date();
  const d = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + dayOffset,
    hour,
    minute,
    0,
    0
  );
  return d.toISOString();
}

function createInitialDemoData(): DemoStoredSlot[] {
  return [
    {
      id: 'demo-past-1',
      start_time: makeSlotIso(-2, 18, 0),
      end_time: makeSlotIso(-2, 18, 45),
      reservation: {
        id: 'demo-res-past-1',
        timeslot_id: 'demo-past-1',
        first_name: 'Lucas',
        last_name: 'Vermeer',
        phone: '0612345678',
        note: 'Mid fade en baard kort',
        created_at: makeSlotIso(-4, 14, 0),
      },
    },
    {
      id: 'demo-day1-1',
      start_time: makeSlotIso(1, 18, 0),
      end_time: makeSlotIso(1, 18, 45),
      reservation: {
        id: 'demo-res-1',
        timeslot_id: 'demo-day1-1',
        first_name: 'Daan',
        last_name: 'de Vries',
        phone: '0645891234',
        note: 'Graag bovenop iets langer laten',
        created_at: makeSlotIso(0, 10, 15),
      },
    },
    {
      id: 'demo-day1-2',
      start_time: makeSlotIso(1, 18, 45),
      end_time: makeSlotIso(1, 19, 30),
      reservation: null,
    },
    {
      id: 'demo-day1-3',
      start_time: makeSlotIso(1, 19, 30),
      end_time: makeSlotIso(1, 20, 15),
      reservation: null,
    },
    {
      id: 'demo-day2-1',
      start_time: makeSlotIso(2, 14, 0),
      end_time: makeSlotIso(2, 14, 45),
      reservation: {
        id: 'demo-res-2',
        timeslot_id: 'demo-day2-1',
        first_name: 'Milan',
        last_name: 'Bakker',
        phone: '0687654321',
        note: null,
        created_at: makeSlotIso(0, 12, 30),
      },
    },
    {
      id: 'demo-day2-2',
      start_time: makeSlotIso(2, 14, 45),
      end_time: makeSlotIso(2, 15, 30),
      reservation: null,
    },
    {
      id: 'demo-day2-3',
      start_time: makeSlotIso(2, 15, 30),
      end_time: makeSlotIso(2, 16, 15),
      reservation: {
        id: 'demo-res-3',
        timeslot_id: 'demo-day2-3',
        first_name: 'Sem',
        last_name: 'Jansen',
        phone: '0622334455',
        note: 'Kom samen met mijn broertje, graag iets extra tijd als dat kan',
        created_at: makeSlotIso(0, 13, 0),
      },
    },
    {
      id: 'demo-day4-1',
      start_time: makeSlotIso(4, 10, 0),
      end_time: makeSlotIso(4, 10, 45),
      reservation: null,
    },
    {
      id: 'demo-day4-2',
      start_time: makeSlotIso(4, 10, 45),
      end_time: makeSlotIso(4, 11, 30),
      reservation: null,
    },
  ];
}

function readDemoSlots(): DemoStoredSlot[] {
  try {
    const raw = localStorage.getItem(DEMO_SLOTS_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoStoredSlot[];
    }
  } catch {
    // Fall back to fresh seed
  }
  const initial = createInitialDemoData();
  writeDemoSlots(initial);
  return initial;
}

function writeDemoSlots(slots: DemoStoredSlot[]): void {
  try {
    localStorage.setItem(DEMO_SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // Ignore storage errors
  }
}

function requireSupabase() {
  if (!supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED');
  }
  return supabase;
}

// ---------------------------------------------------------------------------
// Public API (Customer Booking)
// ---------------------------------------------------------------------------

export async function getPublicTimeslots(): Promise<PublicTimeslot[]> {
  if (isDemoMode) {
    const now = Date.now();
    return readDemoSlots()
      .filter((s) => new Date(s.start_time).getTime() >= now)
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
      .map((s) => ({
        id: s.id,
        start_time: s.start_time,
        end_time: s.end_time,
        is_available: s.reservation === null,
      }));
  }

  const client = requireSupabase();
  const { data, error } = await client.rpc('get_public_timeslots');
  if (error) throw new Error(error.message);
  return (data ?? []) as PublicTimeslot[];
}

export async function bookTimeslot(input: BookTimeslotInput): Promise<BookingConfirmation> {
  if (isDemoMode) {
    const slots = readDemoSlots();
    const slot = slots.find((s) => s.id === input.timeslotId);
    if (!slot) throw new Error('SLOT_NOT_FOUND');
    if (new Date(slot.start_time).getTime() <= Date.now()) {
      throw new Error('SLOT_IN_PAST');
    }
    if (slot.reservation) {
      throw new Error('SLOT_ALREADY_BOOKED');
    }

    const resId = `demo-res-${Date.now()}`;
    slot.reservation = {
      id: resId,
      timeslot_id: slot.id,
      first_name: input.firstName.trim(),
      last_name: input.lastName.trim(),
      phone: input.phone.trim(),
      note: input.note?.trim() ? input.note.trim() : null,
      created_at: new Date().toISOString(),
    };
    writeDemoSlots(slots);

    return {
      reservationId: resId,
      timeslotId: slot.id,
      startTime: slot.start_time,
      endTime: slot.end_time,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
    };
  }

  const client = requireSupabase();
  const { data, error } = await client.rpc('book_timeslot', {
    p_timeslot_id: input.timeslotId,
    p_first_name: input.firstName.trim(),
    p_last_name: input.lastName.trim(),
    p_phone: input.phone.trim(),
    p_note: input.note?.trim() ? input.note.trim() : null,
  });

  if (error) {
    throw new Error(error.message);
  }

  const result = data as {
    reservation_id: string;
    timeslot_id: string;
    start_time: string;
    end_time: string;
  };

  return {
    reservationId: result.reservation_id,
    timeslotId: result.timeslot_id,
    startTime: result.start_time,
    endTime: result.end_time,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
  };
}

// ---------------------------------------------------------------------------
// Barber Auth API
// ---------------------------------------------------------------------------

export async function getBarberSession(): Promise<{ email: string } | null> {
  if (isDemoMode) {
    try {
      const email = localStorage.getItem(DEMO_AUTH_KEY);
      return email ? { email } : null;
    } catch {
      return null;
    }
  }

  const client = requireSupabase();
  const { data } = await client.auth.getSession();
  const session: Session | null = data.session;
  return session?.user?.email ? { email: session.user.email } : null;
}

export function onBarberAuthChange(
  callback: (user: { email: string } | null) => void
): () => void {
  if (isDemoMode || !supabase) {
    return () => {};
  }

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user?.email ? { email: session.user.email } : null);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInBarber(
  email: string,
  password: string
): Promise<{ email: string }> {
  if (isDemoMode) {
    if (!email.trim() || !password.trim()) {
      throw new Error('INVALID_CREDENTIALS');
    }
    try {
      localStorage.setItem(DEMO_AUTH_KEY, email.trim());
    } catch {
      // Ignore storage errors
    }
    return { email: email.trim() };
  }

  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user?.email) {
    throw new Error('INVALID_CREDENTIALS');
  }
  return { email: data.user.email };
}

export async function signOutBarber(): Promise<void> {
  if (isDemoMode) {
    try {
      localStorage.removeItem(DEMO_AUTH_KEY);
    } catch {
      // Ignore storage errors
    }
    return;
  }

  const client = requireSupabase();
  await client.auth.signOut();
}

// ---------------------------------------------------------------------------
// Barber Dashboard API (Authenticated)
// ---------------------------------------------------------------------------

export async function getAdminTimeslots(): Promise<AdminTimeslot[]> {
  if (isDemoMode) {
    return readDemoSlots().sort(
      (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    );
  }

  const client = requireSupabase();
  const { data, error } = await client
    .from('timeslots')
    .select(
      'id, start_time, end_time, reservations(id, timeslot_id, first_name, last_name, phone, note, created_at)'
    )
    .order('start_time', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => {
    const rawRes = row.reservations as Reservation | Reservation[] | null;
    const reservation = Array.isArray(rawRes) ? (rawRes[0] ?? null) : rawRes;
    return {
      id: row.id as string,
      start_time: row.start_time as string,
      end_time: row.end_time as string,
      reservation,
    };
  });
}

export async function addTimeslots(newSlots: NewTimeslotInput[]): Promise<void> {
  if (newSlots.length === 0) return;

  if (isDemoMode) {
    const existing = readDemoSlots();
    for (const candidate of newSlots) {
      const cStart = new Date(candidate.start_time).getTime();
      const cEnd = new Date(candidate.end_time).getTime();
      const overlaps = existing.some((ex) => {
        const eStart = new Date(ex.start_time).getTime();
        const eEnd = new Date(ex.end_time).getTime();
        return cStart < eEnd && cEnd > eStart;
      });
      if (overlaps) {
        throw new Error('OVERLAP_ERROR');
      }
    }
    const created: DemoStoredSlot[] = newSlots.map((s, idx) => ({
      id: `demo-slot-${Date.now()}-${idx}`,
      start_time: s.start_time,
      end_time: s.end_time,
      reservation: null,
    }));
    writeDemoSlots([...existing, ...created]);
    return;
  }

  const client = requireSupabase();
  const { error } = await client.from('timeslots').insert(newSlots);
  if (error) {
    if (error.code === '23P01' || error.message.includes('timeslots_no_overlap')) {
      throw new Error('OVERLAP_ERROR');
    }
    throw new Error(error.message);
  }
}

export async function freeTimeslot(reservationId: string): Promise<void> {
  if (isDemoMode) {
    const slots = readDemoSlots().map((s) =>
      s.reservation?.id === reservationId ? { ...s, reservation: null } : s
    );
    writeDemoSlots(slots);
    return;
  }

  const client = requireSupabase();
  const { error } = await client.from('reservations').delete().eq('id', reservationId);
  if (error) throw new Error(error.message);
}

export async function deleteTimeslot(timeslotId: string): Promise<void> {
  if (isDemoMode) {
    const slots = readDemoSlots().filter((s) => s.id !== timeslotId);
    writeDemoSlots(slots);
    return;
  }

  const client = requireSupabase();
  const { error } = await client.from('timeslots').delete().eq('id', timeslotId);
  if (error) throw new Error(error.message);
}
