/* ============================================================
   state.mjs — the shared copy of the board.

   GET  /.netlify/functions/state?board=s1   read one student's board (open)
   POST /.netlify/functions/state?board=s1   merge a change in (needs a PIN)
   POST { op: 'auth' }                       check a PIN without writing

   GATE edition: every student has a board of their own, stored under
   its own key. Which PIN opens which board:
     BURN_PIN_S1, BURN_PIN_S2, …   that student's own PIN, if set
     BURN_PIN                      every board without its own PIN
     COACH_PIN                     every board, always (for the mentor)
   With nothing set at all, the PIN is 1234.

   This is a v2 Netlify Function (export default, standard Request and
   Response). v2 is the runtime where Netlify Blobs configures itself,
   which the older exports.handler style did not reliably do.

   Storage is Netlify Blobs: no database, no setup. The PIN lives in the
   BURN_PIN environment variable so it never reaches a browser.
   ============================================================ */
import { getStore } from '@netlify/blobs';
import Merge from '../../js/merge.js';

/* A board key from the address. Anything odd is refused rather than
   used to name a blob. */
function boardKey(req) {
  let b = null;
  try { b = new URL(req.url).searchParams.get('board'); } catch (e) {}
  b = String(b || 'default').toLowerCase();
  return /^[a-z0-9-]{1,24}$/.test(b) ? b : null;
}

function pinsFor(board) {
  const own = process.env['BURN_PIN_' + board.toUpperCase().replace(/-/g, '_')];
  const shared = process.env.BURN_PIN;
  const coach = process.env.COACH_PIN;
  const list = [];
  if (own) list.push({ pin: String(own), role: 'student' });
  else list.push({ pin: String(shared || '1234'), role: 'student' });
  if (coach) list.push({ pin: String(coach), role: 'coach' });
  return list;
}

const headers = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, X-Burn-Pin',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

const reply = (code, body) => new Response(JSON.stringify(body), { status: code, headers });

/* Constant-time-ish compare, so a wrong PIN does not leak its length
   through response timing. */
function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
/* Returns the role the PIN unlocks on this board, or null. */
function pinRole(board, given) {
  const a = String(given || '');
  let role = null;
  pinsFor(board).forEach(p => { if (same(a, p.pin) && !role) role = p.role; });
  return role;
}

/* Normally Netlify hands the function everything Blobs needs. If that
   has not happened, fall back to explicit credentials from environment
   variables before giving up — and if we do give up, say precisely why
   rather than hiding it behind a generic message. */
function openStore() {
  const opts = { name: 'gate-runner', consistency: 'strong' };
  try {
    return getStore(opts);
  } catch (autoErr) {
    const siteID = process.env.BLOBS_SITE_ID || process.env.SITE_ID;
    const token = process.env.BLOBS_TOKEN || process.env.NETLIFY_API_TOKEN;
    if (siteID && token) {
      return getStore({ ...opts, siteID, token });
    }
    const e = new Error(
      'Netlify Blobs is not configured for this deploy. ' +
      (siteID ? '' : 'No site ID was available. ') +
      'Redeploy from Git or the CLI so the function runs on the v2 runtime; ' +
      'if it still fails, set BLOBS_SITE_ID and BLOBS_TOKEN environment variables. ' +
      'Underlying error: ' + autoErr.message
    );
    e.detail = autoErr.message;
    throw e;
  }
}

export default async function (req) {
  /* 204 must carry a null body — the Response constructor throws on an
     empty string, which would break every CORS preflight. */
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });

  const board = boardKey(req);
  if (!board) return reply(400, { error: 'That board name is not allowed — use lowercase letters, digits and dashes.' });
  const KEY = 'board-' + board;

  let store;
  try {
    store = openStore();
  } catch (e) {
    return reply(503, { error: e.message });
  }

  /* ---------- read ---------- */
  if (req.method === 'GET') {
    try {
      const doc = await store.get(KEY, { type: 'json' });
      return reply(200, { doc: doc || null, rev: doc ? doc.rev || 0 : 0, board });
    } catch (e) {
      return reply(500, { error: 'Could not read the shared board: ' + e.message });
    }
  }

  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });

  let body;
  try { body = await req.json(); }
  catch (e) { return reply(400, { error: 'That request body was not JSON.' }); }

  const given = req.headers.get('x-burn-pin') || body.pin;

  const role = pinRole(board, given);

  if (body.op === 'auth') {
    return role
      ? reply(200, { ok: true, role })
      : reply(401, { ok: false, error: 'Wrong PIN.' });
  }

  if (!role) {
    return reply(401, { error: 'Editing needs the PIN. Ask whoever set this site up.' });
  }
  if (!body.doc || !Array.isArray(body.doc.chapters)) {
    return reply(400, { error: 'No chapters in that payload.' });
  }

  /* ---------- merge and write ----------
     Read, merge, write. Strong consistency plus the field-level
     timestamps in merge.js mean a simultaneous write from someone else
     is absorbed rather than overwritten. */
  try {
    const current = await store.get(KEY, { type: 'json' });
    const merged = Merge.merge(current, body.doc);
    merged.rev = ((current && current.rev) || 0) + 1;
    merged.updatedAt = new Date().toISOString();
    await store.setJSON(KEY, merged);
    return reply(200, { doc: merged, rev: merged.rev, board });
  } catch (e) {
    return reply(500, { error: 'Could not save to the shared board: ' + e.message });
  }
}
