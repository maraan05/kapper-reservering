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

  const ntfyTopic = Deno.env.get('NTFY_TOPIC')?.trim();
  if (!ntfyTopic) {
    console.warn('NTFY_TOPIC secret is not configured; skipping push notification.');
    return new Response(JSON.stringify({ ok: true, skipped: 'NTFY_TOPIC not set' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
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

  const headers: Record<string, string> = {
    Title: `Nieuwe afspraak: ${slotLabel}`,
    Priority: 'high',
    Tags: 'scissors',
  };

  const adminUrl = Deno.env.get('APP_ADMIN_URL')?.trim();
  if (adminUrl) {
    headers.Click = adminUrl;
  }

  const ntfyToken = Deno.env.get('NTFY_TOKEN')?.trim();
  if (ntfyToken) {
    headers.Authorization = `Bearer ${ntfyToken}`;
  }

  const ntfyRes = await fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic)}`, {
    method: 'POST',
    headers,
    body: lines.join('\n'),
  });

  if (!ntfyRes.ok) {
    const errorText = await ntfyRes.text();
    console.error('ntfy delivery failed:', ntfyRes.status, errorText);
    return new Response(JSON.stringify({ error: 'ntfy delivery failed' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
