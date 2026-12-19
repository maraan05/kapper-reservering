import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

interface ReservationRecord {
  id: string;
  timeslot_id: string;
  first_name: string;
  last_name: string;
  phone: string;
  note: string | null;
  created_at: string;
}

interface WebhookPayload {
  type: 'INSERT' | 'UPDATE' | 'DELETE';
  table: string;
  schema: string;
  record: ReservationRecord | null;
  old_record: ReservationRecord | null;
}

interface PushoverResponse {
  status?: number;
  request?: string;
  errors?: string[];
}

function timingSafeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

function getAdminSecretKey(): string {
  const rawSecretKeys = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (rawSecretKeys) {
    try {
      const parsed = JSON.parse(rawSecretKeys) as Record<string, string>;
      if (parsed.default) return parsed.default;
    } catch {
      // Fall through to legacy key
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

function isAuthorized(req: Request): boolean {
  const configuredSecret = Deno.env.get('WEBHOOK_SECRET');
  if (configuredSecret) {
    const incoming = req.headers.get('x-webhook-secret') ?? '';
    return incoming.length > 0 && timingSafeEqual(incoming, configuredSecret);
  }

  const adminKey = getAdminSecretKey();
  if (!adminKey) return false;

  const apiKey = req.headers.get('apikey') ?? '';
  if (apiKey && timingSafeEqual(apiKey, adminKey)) return true;

  const authHeader = req.headers.get('authorization') ?? '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  return bearer.length > 0 && timingSafeEqual(bearer, adminKey);
}

function formatSlotAmsterdam(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const datePart = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(start);
  const startTime = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam',
    hour: '2-digit',
    minute: '2-digit',
  }).format(start);
  const endTime = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam',
    hour: '2-digit',
    minute: '2-digit',
  }).format(end);
  return `${datePart}, ${startTime} - ${endTime}`;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAuthorized(req)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let payload: WebhookPayload;
  try {
    payload = (await req.json()) as WebhookPayload;
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (payload.type !== 'INSERT' || payload.table !== 'reservations' || !payload.record) {
    return new Response(JSON.stringify({ skipped: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const pushoverToken = Deno.env.get('PUSHOVER_APP_TOKEN')?.trim();
  const pushoverUser = Deno.env.get('PUSHOVER_USER_KEY')?.trim();
  if (!pushoverToken || !pushoverUser) {
    console.warn(
      'PUSHOVER_APP_TOKEN or PUSHOVER_USER_KEY secret is not configured; skipping push notification.'
    );
    return new Response(
      JSON.stringify({ ok: true, skipped: 'Pushover secrets not configured' }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  const record = payload.record;
  let slotLabel = 'Nieuwe afspraak';

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const adminKey = getAdminSecretKey();
  if (supabaseUrl && adminKey) {
    const supabase = createClient(supabaseUrl, adminKey);
    const { data: slot } = await supabase
      .from('timeslots')
      .select('start_time, end_time')
      .eq('id', record.timeslot_id)
      .single();

    if (slot?.start_time && slot?.end_time) {
      slotLabel = formatSlotAmsterdam(slot.start_time, slot.end_time);
    }
  }

  const lines = [
    `${record.first_name} ${record.last_name}`,
    `Tel: ${record.phone}`,
  ];
  if (record.note && record.note.trim().length > 0) {
    lines.push(`Opmerking: ${record.note.trim()}`);
  }

  const body = new URLSearchParams({
    token: pushoverToken,
    user: pushoverUser,
    title: `Nieuwe afspraak: ${slotLabel}`.slice(0, 250),
    message: lines.join('\n').slice(0, 1024),
    // Normal priority (0) delivers with sound & banner while still respecting Pushover Quiet Hours
    priority: '0',
  });

  const adminUrl = Deno.env.get('APP_ADMIN_URL')?.trim();
  if (adminUrl) {
    body.set('url', adminUrl.slice(0, 512));
    body.set('url_title', "Open Andrea's Agenda");
  }

  const createdMs = Date.parse(record.created_at);
  if (!Number.isNaN(createdMs)) {
    body.set('timestamp', String(Math.floor(createdMs / 1000)));
  }

  let pushoverRes: Response;
  try {
    pushoverRes = await fetch('https://api.pushover.net/1/messages.json', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
      signal: AbortSignal.timeout(4500),
    });
  } catch (err) {
    console.error('Pushover request failed:', err instanceof Error ? err.message : String(err));
    return new Response(JSON.stringify({ error: 'Pushover request failed' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let resJson: PushoverResponse | null = null;
  try {
    resJson = (await pushoverRes.json()) as PushoverResponse;
  } catch {
    // Non-JSON response handled below
  }

  if (!pushoverRes.ok || resJson?.status !== 1) {
    console.error(
      'Pushover delivery failed:',
      pushoverRes.status,
      resJson ? JSON.stringify(resJson) : 'non-JSON response'
    );
    return new Response(JSON.stringify({ error: 'Pushover delivery failed' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  console.info('Pushover notification delivered:', resJson.request ?? 'ok');
  return new Response(JSON.stringify({ ok: true, request: resJson.request }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
