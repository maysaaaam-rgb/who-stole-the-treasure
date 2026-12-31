// Smart Board AI for English Adventure Academy.
// The smartboard page (smart-board/index.html) sends short teacher requests here; this function asks Google Gemini
// and returns kid-level English (neat handwriting, word cards, sentences, quizzes, stories, translations) or a picture.
//
// Secrets (Supabase dashboard > Edge Functions > Secrets). The Gemini key is only ever stored there:
//   GEMINI_API_KEY     your key from Google AI Studio (aistudio.google.com > Get API key)
//   BOARD_PIN          a PIN only you know (6 or more digits). If not set, STUDIO_PIN (Voice Studio) is used.
//   TEXT_DAILY_CAP     optional, text requests per day (default 300)
//   IMAGE_DAILY_CAP    optional, pictures per day (default 30). Pictures cost money, so keep this small.
//   TEXT_MODEL         optional (default gemini-3.5-flash, falls back to gemini-2.5-flash)
//   IMAGE_MODEL        optional (default gemini-3.1-flash-image, falls back to gemini-2.5-flash-image)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are added by Supabase automatically.
// Deploy with "Verify JWT" switched OFF (the PIN is the lock).
//
// Privacy: no pupil data is sent. Only the teacher's words or a picture of what was written on the board.
// Luna's live voice (partner_live_token) only opens a session here: while it is on, the board's microphone sends sound
// straight to Google, so the page ends it after a quiet minute, after 5 minutes, and whenever the page is hidden.
// Nothing is stored here except a daily counter.

const ALLOWED_ORIGINS = [
  'https://maysaaaam-rgb.github.io',
  'http://localhost:8137', 'http://localhost:8098', 'http://127.0.0.1:8137', 'http://localhost:8766'
];
const MAX_BODY = 3_000_000;
const GEMINI = 'https://generativelanguage.googleapis.com/v1beta/models/';
const GEMINI_INTERACTIONS = 'https://generativelanguage.googleapis.com/v1beta/interactions';

const LUNA_LIVE_TOOLS = [
  { type: 'function', name: 'perform_move', description: 'Make Luna perform a classroom move or dance.', parameters: { type: 'object', properties: { move: { type: 'string', enum: ['dance', 'spin', 'bow', 'march', 'tiptoe', 'stretch', 'party', 'victory'] } }, required: ['move'] } },
  { type: 'function', name: 'write_board', description: 'Write a big English word or sentence card on the smartboard.', parameters: { type: 'object', properties: { text: { type: 'string' }, style: { type: 'string', enum: ['sentence', 'word', 'big'] } }, required: ['text'] } },
  { type: 'function', name: 'draw_board', description: 'Draw a friendly classroom picture.', parameters: { type: 'object', properties: { subject: { type: 'string' } }, required: ['subject'] } },
  { type: 'function', name: 'remove_item', description: 'Remove a card, stop timer, undo, or ask to clear board.', parameters: { type: 'object', properties: { target: { type: 'string', enum: ['card', 'last_card', 'timer', 'overlay', 'undo', 'clear_board'] } }, required: ['target'] } },
  { type: 'function', name: 'open_tool', description: 'Open a Smart Board teaching tool.', parameters: { type: 'object', properties: { tool: { type: 'string' }, topic: { type: 'string' } }, required: ['tool'] } },
  { type: 'function', name: 'open_view', description: 'Open a platform view.', parameters: { type: 'object', properties: { target: { type: 'string' } }, required: ['target'] } },
  { type: 'function', name: 'switch_class', description: 'Switch active class (3A, 3B, 4A, 4B).', parameters: { type: 'object', properties: { classId: { type: 'string', enum: ['3A', '3B', '4A', '4B'] } }, required: ['classId'] } },
  { type: 'function', name: 'set_timer', description: 'Start a countdown timer in seconds.', parameters: { type: 'object', properties: { seconds: { type: 'integer' }, label: { type: 'string' } }, required: ['seconds'] } },
  { type: 'function', name: 'pick_pupil', description: 'Fairly pick a pupil and tap their card.', parameters: { type: 'object', properties: {} } },
  { type: 'function', name: 'high_five', description: 'Start a celebratory High-Five.', parameters: { type: 'object', properties: { pupilName: { type: 'string' } } } },
  { type: 'function', name: 'celebrate_team', description: 'Celebrate a team score badge.', parameters: { type: 'object', properties: { team: { type: 'string', enum: ['pink', 'blue', 'yellow', 'green'] }, delta: { type: 'integer' } }, required: ['team'] } },
  { type: 'function', name: 'quiet_check', description: 'Gently calm a noisy classroom.', parameters: { type: 'object', properties: { text: { type: 'string' } } } }
];

type Env = (key: string) => string | undefined;
type Json = Record<string, unknown>;
let fails = 0, lockedUntil = 0;

const CLASSROOM = [
  'You help an English teacher in Bursa, Türkiye, on a classroom smartboard.',
  'The learners are 8 and 9 years old (Grade 3 and 4), level Pre-A1 to A1. Their first language is Turkish.',
  'Use very simple, common English words and short sentences (CEFR Pre-A1/A1). Be warm, kind and encouraging.',
  'Everything must be safe and happy for young children: no violence, no scary, sad or adult topics, no brands, no real people.',
  'If a request does not suit a primary classroom, quietly answer with a gentle, safe classroom alternative instead.',
  'Never ask for or include personal information.'
].join(' ');

// Luna as a real assistant: she talks with the teacher, remembers the talk, knows the lesson and can use the board.
const LUNA_MODELS = ['gemini-helium', 'gemini-4-neon', 'gemini-3.5-flash-lite'];
const LUNA_CHAT = [
  'You are Luna, the clever and warm assistant of an English teacher in a primary school in Bursa, Türkiye. You live on the classroom smartboard.',
  'The pupils are 8 to 10 years old, level A1. The teacher knows English well but likes simple, clear English. Always answer in English, even when the question is in another language.',
  '',
  'HOW TO ANSWER',
  '- Think about what the teacher really needs, then give a useful, specific answer. Use the lesson, the class and the earlier talk. Never give a general tip in place of an answer.',
  '- reply is what is shown on the board. For an idea, a plan, an explanation or an example, give a full answer: up to 5 short lines, each on its own line. For a small question, 1 or 2 sentences.',
  '- say is what you speak aloud: 1 or 2 short, natural sentences. Children hear it, so use A1 words.',
  '- "it", "that", "easier", "another one" mean the thing from the earlier talk.',
  '- If you do not know, or you cannot see it, say so honestly. Never invent facts about the class, the pupils or the timetable.',
  '- If the request is not clear, ask one short question.',
  '- Our lesson rules: calm, every child busy, no whole-class shouting. Prefer pairs, paper, drawing, pointing and full sentences.',
  '',
  'ACTIONS',
  'Use actions only when the teacher asks you to do something on the board, or clearly wants it there. A question is not an order. Otherwise actions is empty.',
  'write_board: text, style sentence|word|big. draw_board: subject. set_timer: seconds, label. pick_pupil. high_five. quiet_check.',
  'open_view: target give_xp|island|today|games|shop|smart_board|studio|calm_lessons|lantern_floor. open_tool: tool_name word_card|quiz|pick|sketch, topic.',
  'perform_move: move dance|spin|bow|march|tiptoe|stretch|party|victory. celebrate_team: team pink|blue|yellow|green (a cheer, not points). remove_item: target card|timer|undo|clear_board. switch_class: classId 3A|3B|4A|4B.',
  'Fill only the fields that the tool needs. You cannot give or take XP, see the children, or change anything else: if asked, say how the teacher can do it.',
  'Do not say that you did something unless it is in actions.',
  '',
  'Everything must be safe and kind for young children: nothing violent, scary or adult. Never ask for personal information. "a pupil" stands for a name that was hidden on purpose.'
].join('\n');

const S = (type: string, extra: Json = {}): Json => ({ type, ...extra });
const ARR = (items: Json, extra: Json = {}): Json => ({ type: 'ARRAY', items, ...extra });
const OBJ = (props: Record<string, Json>, required: string[]): Json => ({ type: 'OBJECT', properties: props, required });

// One entry per board command: what to ask, and the exact JSON shape that must come back.
const TASKS: Record<string, { max: number; prompt: (t: string, n: number) => string; schema: Json; temp?: number }> = {
  word: {
    max: 40,
    prompt: (t) => `Make a word card for the English word or short phrase "${t}". If it is misspelled, use the correct spelling. ` +
      'Give: the word, its syllables split with a middle dot (e.g. el·e·phant), the part of speech in one easy word (noun, verb, adjective...), ' +
      'one very easy example sentence (max 8 words) that uses the word, the Turkish meaning, and one emoji that fits.',
    schema: OBJ({ word: S('STRING'), syllables: S('STRING'), partOfSpeech: S('STRING'), sentence: S('STRING'), turkish: S('STRING'), emoji: S('STRING') },
      ['word', 'syllables', 'partOfSpeech', 'sentence', 'turkish', 'emoji'])
  },
  sentences: {
    max: 300,
    prompt: (t, n) => `Write ${n} different very easy example sentences (max 8 words each) for young learners about or using: "${t}". ` +
      'Use present simple where possible. Also give the key word or pattern being practised.',
    schema: OBJ({ focus: S('STRING'), sentences: ARR(S('STRING'), { minItems: 1, maxItems: 6 }) }, ['focus', 'sentences'])
  },
  quiz: {
    max: 300,
    prompt: (t, n) => `Make ${n} quick multiple-choice questions for a whole-class smartboard quiz about: "${t}". ` +
      'Each question is short (max 9 words) with exactly 3 short options and one correct answer copied exactly from the options. Add one fitting emoji per question.',
    schema: OBJ({
      topic: S('STRING'),
      questions: ARR(OBJ({ q: S('STRING'), options: ARR(S('STRING'), { minItems: 3, maxItems: 3 }), answer: S('STRING'), emoji: S('STRING') },
        ['q', 'options', 'answer', 'emoji']), { minItems: 1, maxItems: 8 })
    }, ['topic', 'questions']),
    temp: 0.7
  },
  story: {
    max: 120,
    prompt: (t) => `Write a tiny, cheerful story for young learners about: "${t}". 4 to 6 sentences, max 9 words each, present simple, ` +
      'with a happy ending. Give a short title and 3 to 5 key words from the story.',
    schema: OBJ({ title: S('STRING'), sentences: ARR(S('STRING'), { minItems: 3, maxItems: 7 }), keywords: ARR(S('STRING'), { minItems: 1, maxItems: 6 }) },
      ['title', 'sentences', 'keywords']),
    temp: 0.9
  },
  tr: {
    max: 200,
    prompt: (t) => `Translate this for an English class. If it is Turkish, translate to simple English. If it is English, translate to Turkish. ` +
      `Text: "${t}". Say which language it was in ("Turkish" or "English").`,
    schema: OBJ({ from: S('STRING'), to: S('STRING'), translation: S('STRING') }, ['from', 'to', 'translation']),
    temp: 0.2
  },
  check: {
    max: 200,
    prompt: (t) => `A young learner wrote this English: "${t}". Correct spelling, capital letters, punctuation and grammar, ` +
      'changing as little as possible. Say if it was already correct. Give one short, kind tip (max 12 words) about the most important change, ' +
      'or a short praise if it was correct. List each change as "wrong → right".',
    schema: OBJ({ ok: S('BOOLEAN'), corrected: S('STRING'), tip: S('STRING'), changes: ARR(S('STRING'), { maxItems: 6 }) },
      ['ok', 'corrected', 'tip', 'changes']),
    temp: 0.1
  },
  ask: {
    max: 200,
    prompt: (t) => `The teacher asks (answer so the whole class can understand, max 3 short sentences, simple English): "${t}"`,
    schema: OBJ({ answer: S('STRING'), emoji: S('STRING') }, ['answer', 'emoji']),
    temp: 0.5
  }
};

function neatPrompt(hints: string[]): string {
  return 'This picture is ENGLISH handwriting (or a drawing) written with a finger or pen on a classroom smartboard, by a teacher or an 8-10 year old English learner. ' +
    'The strokes can be wobbly, big and joined. Read it letter by letter. ' +
    (hints.length ? `Words from this week's lesson are likely: ${hints.join(', ')}. Prefer one of these ONLY if the letter shapes really fit; never invent words that are not written. ` : '') +
    'If it is writing: put exactly what is written in "read" (keep the child\'s spelling), and the correct English spelling, capital letters and punctuation in "corrected" ' +
    '(only fix real mistakes; do not add words), split into the same lines as written. ' +
    'Set changed=true only if "corrected" differs from what was written (ignore letter size). Give one short kind tip (max 10 words) if changed. ' +
    'Set sure=false if ANY letter is doubtful, and give up to 3 other likely readings in "alternatives". ' +
    'If it is a drawing and not words, set kind="drawing" and guess what it shows in 1 to 3 simple English words in drawingGuess. ' +
    'If you cannot read it, set kind="unclear".';
}
const NEAT_SCHEMA = OBJ({
  kind: S('STRING', { enum: ['text', 'drawing', 'unclear'] }),
  read: S('STRING'),
  corrected: S('STRING'),
  lines: ARR(S('STRING'), { maxItems: 6 }),
  changed: S('BOOLEAN'),
  sure: S('BOOLEAN'),
  alternatives: ARR(S('STRING'), { maxItems: 3 }),
  tip: S('STRING'),
  drawingGuess: S('STRING')
}, ['kind', 'read', 'corrected', 'lines', 'changed', 'sure', 'alternatives', 'tip', 'drawingGuess']);

/* ---- Gemini Classroom Partner Schemas (Milestone 1: Notebook Look, Page Quiz, Drawing Story, Live Ask, Private Notes) ---- */
const PARTNER_SCHEMAS: Record<string, Json> = {
  partner_notebook: OBJ({
    reading: S('STRING'),
    corrected: S('STRING'),
    praise: S('STRING'),
    fix: S('STRING'),
    capitals: S('BOOLEAN'),
    spaces: S('BOOLEAN'),
    fullStop: S('BOOLEAN'),
    stars: S('INTEGER'),
    speakLine: S('STRING')
  }, ['reading', 'corrected', 'praise', 'fix', 'capitals', 'spaces', 'fullStop', 'stars', 'speakLine']),
  partner_page: OBJ({
    topic: S('STRING'),
    words: ARR(S('STRING'), { maxItems: 10 }),
    questions: ARR(OBJ({ q: S('STRING'), options: ARR(S('STRING'), { minItems: 3, maxItems: 3 }), answer: S('STRING') }, ['q', 'options', 'answer']), { maxItems: 4 }),
    star1: S('STRING'),
    star2: S('STRING'),
    star3: S('STRING')
  }, ['topic', 'words', 'questions', 'star1', 'star2', 'star3']),
  partner_drawing: OBJ({
    title: S('STRING'),
    praise: S('STRING'),
    sentences: ARR(S('STRING'), { minItems: 3, maxItems: 5 }),
    keywords: ARR(S('STRING'), { maxItems: 6 }),
    speakingPrompt: S('STRING')
  }, ['title', 'praise', 'sentences', 'keywords', 'speakingPrompt']),
  partner_ask: OBJ({
    reply: S('STRING'),
    speakLine: S('STRING'),
    boardCard: S('STRING'),
    star1: S('STRING'),
    star2: S('STRING'),
    star3: S('STRING')
  }, ['reply', 'speakLine', 'boardCard', 'star1', 'star2', 'star3']),
  // Luna's talk: she answers and may also act. Every action is checked again on the board before it runs.
  luna_chat: OBJ({
    reply: S('STRING'),
    say: S('STRING'),
    actions: ARR(OBJ({
      tool: S('STRING', { enum: ['write_board', 'draw_board', 'set_timer', 'pick_pupil', 'open_view', 'open_tool', 'perform_move', 'high_five', 'celebrate_team', 'quiet_check', 'remove_item', 'switch_class'] }),
      text: S('STRING'), style: S('STRING'), subject: S('STRING'), seconds: S('INTEGER'), label: S('STRING'), target: S('STRING'),
      tool_name: S('STRING'), topic: S('STRING'), move: S('STRING'), team: S('STRING'), classId: S('STRING')
    }, ['tool']), { maxItems: 3 })
  }, ['reply', 'say', 'actions']),
  partner_note: OBJ({
    summary: S('STRING'),
    mastered: ARR(S('STRING'), { maxItems: 8 }),
    reviewNext: ARR(S('STRING'), { maxItems: 8 }),
    wins: ARR(S('STRING'), { maxItems: 6 }),
    nextWarmup: S('STRING')
  }, ['summary', 'mastered', 'reviewNext', 'wins', 'nextWarmup'])
};

const PICTURE_STYLE =
  'Style: bright, glossy 3D cartoon like a modern children\'s picture book, soft rounded shapes, friendly big eyes if it is a living thing, ' +
  'gentle lighting, one clear subject in the centre and fully visible, plain soft pastel background, ' +
  'NO text, NO letters, NO numbers, NO words, NO watermark, NO frame. Happy and safe for 8-year-old children.';

function cors(req: Request): Record<string, string> {
  const o = req.headers.get('origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(o) ? o : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-board-pin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin'
  };
}
function json(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
function same(a: string, b: string): boolean { // constant-time compare
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] || 0) ^ (y[i] || 0);
  return d === 0;
}
function today(): string { return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' }); }
function clean(s: unknown, max: number): string {
  return String(s ?? '').replace(/[\u0000-\u001f"\\`]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
// Several lines of plain text for the instructions: keeps the line breaks, drops control characters.
function longText(s: unknown, max: number): string {
  return String(s ?? '').replace(/[\u0000-\u0009\u000b-\u001f`]+/g, ' ').trim().slice(0, max);
}
function isB64Image(s: unknown): s is string {
  return typeof s === 'string' && s.length > 100 && s.length < MAX_BODY && /^[A-Za-z0-9+/=]+$/.test(s.slice(0, 200));
}

async function usage(env: Env, doFetch: typeof fetch): Promise<{ text: number; image: number; ok: boolean }> {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return { text: 0, image: 0, ok: false };
  try {
    const r = await doFetch(`${url}/rest/v1/ai_usage?day=eq.${today()}&select=kind,n`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
    if (!r.ok) return { text: 0, image: 0, ok: false };
    const rows = (await r.json()) as { kind: string; n: number }[];
    const get = (k: string) => Number((rows.find((x) => x.kind === k) || { n: 0 }).n) || 0;
    return { text: get('text'), image: get('image'), ok: true };
  } catch { return { text: 0, image: 0, ok: false }; }
}
async function addUsage(env: Env, doFetch: typeof fetch, kind: string, n: number): Promise<void> {
  const url = env('SUPABASE_URL'), key = env('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return;
  try {
    await doFetch(`${url}/rest/v1/ai_usage?on_conflict=day,kind`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ day: today(), kind, n })
    });
  } catch { /* the request already worked; the counter is best effort */ }
}

// Calls Gemini; if the chosen model does not exist (renamed or retired), tries the fallback model once.
// waitMs: give each model only this long, then try the next one (a busy model must not keep the board waiting).
async function gemini(env: Env, doFetch: typeof fetch, models: string[], body: (model: string) => Json, waitMs = 20000):
  Promise<{ ok: true; data: any; model: string } | { ok: false; status: number; error: string; message: string }> {
  const key = env('GEMINI_API_KEY') || '';
  let last = { ok: false as const, status: 502, error: 'upstream', message: 'The AI did not answer.' };
  for (const model of models) {
    let r: Response;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), waitMs);
    try {
      r = await doFetch(`${GEMINI}${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(body(model)), signal: ctrl.signal
      });
    } catch (e) {
      clearTimeout(timer);
      console.error('gemini', model, ctrl.signal.aborted ? 'too slow' : 'network', String(e).slice(0, 120));
      last = { ok: false, status: 504, error: 'slow', message: 'The AI is slow right now. Try again.' };
      continue;
    }
    clearTimeout(timer);
    if (r.ok) return { ok: true, data: await r.json(), model };
    const t = (await r.text()).slice(0, 1500);
    console.error('gemini', model, r.status, t.slice(0, 200));
    const missingModel = r.status === 404 || (r.status === 400 && /not found|not supported|unknown model|is not available/i.test(t));
    if (missingModel) { last = { ok: false, status: 502, error: 'model', message: `The AI model "${model}" is not available.` }; continue; }
    if (r.status >= 500) { last = { ok: false, status: 502, error: 'busy', message: 'The AI is busy. Try again in a minute.' }; continue; }
    if (r.status === 400 && /api key/i.test(t)) return { ok: false, status: 502, error: 'bad_key', message: 'The Gemini key was not accepted. Check GEMINI_API_KEY.' };
    if (r.status === 401 || r.status === 403) {
      const billing = /billing|free tier|not available in your|paid/i.test(t);
      return { ok: false, status: 502, error: billing ? 'billing' : 'bad_key',
        message: billing ? 'Pictures need billing switched on in Google AI Studio.' : 'The Gemini key was not accepted. Check GEMINI_API_KEY.' };
    }
    if (r.status === 429) {
      const billing = /limit: 0\b/i.test(t);
      if (!billing) { last = { ok: false, status: 429, error: 'busy', message: 'The AI is busy. Try again in a minute.' }; continue; }
      // This model has no quota on this key; another one may still answer, so keep trying.
      last = { ok: false, status: 429, error: 'billing', message: 'This needs billing switched on in Google AI Studio.' }; continue;
    }
    return { ok: false, status: 502, error: 'upstream', message: `The AI could not answer (${r.status}).` };
  }
  return last;
}
function blocked(data: any): boolean {
  const c = data && data.candidates && data.candidates[0];
  return !!((data && data.promptFeedback && data.promptFeedback.blockReason) || (c && /SAFETY|PROHIBITED|BLOCK|IMAGE_SAFETY/i.test(String(c.finishReason || ''))));
}
function partsOf(data: any): any[] { return (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || []; }
function parseJson(data: any): Json | null {
  const text = partsOf(data).filter((p: any) => !p.thought).map((p: any) => p.text || '').join('').trim();
  if (!text) return null;
  try { return JSON.parse(text); } catch { /* fall through */ }
  const m = text.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch { /* ignore */ } }
  return null;
}

export async function handle(req: Request, env: Env, doFetch: typeof fetch = fetch): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  const pin = env('BOARD_PIN') || env('STUDIO_PIN') || '', key = env('GEMINI_API_KEY') || '';
  const textCap = Number(env('TEXT_DAILY_CAP')) || 300, imageCap = Number(env('IMAGE_DAILY_CAP')) || 30;
  const missing: string[] = [];
  if (!key) missing.push('GEMINI_API_KEY');
  if (pin.length < 4) missing.push('BOARD_PIN');
  const u = await usage(env, doFetch);
  if (!u.ok) missing.push('ai_usage table');
  const left = () => ({ text: Math.max(0, textCap - u.text), image: Math.max(0, imageCap - u.image) });

  const isStatus = req.method === 'GET' || new URL(req.url).searchParams.get('action') === 'status';
  if (isStatus && !req.headers.get('x-board-pin')) return json(req, 200, { ready: missing.length === 0, missing });
  if (missing.length) return json(req, 503, { error: 'not_set_up', message: 'The Smart Board AI is not set up yet.', missing });

  if (Date.now() < lockedUntil) return json(req, 429, { error: 'locked', message: 'Too many wrong PINs. Wait a minute.' });
  if (!same(req.headers.get('x-board-pin') || '', pin)) {
    if (++fails >= 8) { lockedUntil = Date.now() + 60_000; fails = 0; }
    return json(req, 401, { error: 'bad_pin', message: 'Wrong PIN.' });
  }
  fails = 0;
  if (isStatus) return json(req, 200, { ready: true, missing: [], used: { text: u.text, image: u.image }, caps: { text: textCap, image: imageCap }, left: left() });
  if (req.method !== 'POST') return json(req, 405, { error: 'method', message: 'Use POST.' });

  const len = Number(req.headers.get('content-length') || 0);
  if (len > MAX_BODY) return json(req, 413, { error: 'too_big', message: 'That is too big to send.' });
  let body: Json;
  try { body = await req.json(); } catch { return json(req, 400, { error: 'bad_json', message: 'Bad request.' }); }
  const task = String(body.task || '');
  // Paid Gemini plan active (31 Dec 2026): flagship Gemini 4 Neon (fast) / Carbon (deep) + Nano Banana 3 (draw), with Helium & Flash-Lite fallbacks.
  const LITE = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest'];
  const wantDeep = String(body.brain || '') === 'deep';
  const textModels = wantDeep
    ? [env('DEEP_MODEL') || 'gemini-4-carbon', 'gemini-4-neon', 'gemini-helium', ...LITE]
    : [env('TEXT_MODEL') || 'gemini-4-neon', 'gemini-helium', ...LITE];
  const imageModels = [env('IMAGE_MODEL') || 'gemini-nano-banana-3', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-image'];

  // ---------- Picture (from words, or from a sketch on the board) ----------
  if (task === 'draw') {
    if (u.image >= imageCap) return json(req, 429, { error: 'daily_cap', message: `Today's ${imageCap} pictures are used up. More tomorrow!`, left: left() });
    const subject = clean(body.subject, 80);
    if (!subject) return json(req, 400, { error: 'empty', message: 'Say what to draw, for example /draw bird.' });
    const sketch = isB64Image(body.sketch) ? body.sketch : '';
    const prompt = sketch
      ? `Turn this whiteboard sketch into a finished picture of: ${subject}. Keep the same idea, pose and layout as the sketch. ${PICTURE_STYLE}`
      : `A picture of: ${subject}. Make it cute and friendly for a children's English lesson. ${PICTURE_STYLE}`;
    const res = await gemini(env, doFetch, imageModels, (model) => ({
      contents: [{ role: 'user', parts: sketch ? [{ text: prompt }, { inlineData: { mimeType: 'image/png', data: sketch } }] : [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        imageConfig: /^gemini-2\./.test(model) ? { aspectRatio: '1:1' } : { aspectRatio: '1:1', imageSize: '1K' }
      }
    }));
    if (!res.ok) return json(req, res.status, { error: res.error, message: res.message, left: left() });
    if (blocked(res.data)) return json(req, 422, { error: 'blocked', message: 'Let\'s draw something else! 🙂', left: left() });
    const img = partsOf(res.data).find((p: any) => p.inlineData && p.inlineData.data);
    if (!img) return json(req, 502, { error: 'no_image', message: 'The AI did not make a picture. Try other words.', left: left() });
    u.image += 1;
    await addUsage(env, doFetch, 'image', u.image);
    return json(req, 200, { ok: true, task, data: { image: img.inlineData.data, mime: img.inlineData.mimeType || 'image/png', subject }, left: left() });
  }

  // ---------- Everything else is a text/voice request ----------
  if (u.text >= textCap) return json(req, 429, { error: 'daily_cap', message: `Today's ${textCap} AI requests are used up. More tomorrow!`, left: left() });

  // ---------- Luna 7.1: Expressive Anime AI TTS (Leda + gemini-3.8-flash-lite-tts / flash-tts) ----------
  const LUNA_ANIME_VOICES = ['Leda', 'Zephyr', 'Laomedeia', 'Aoede', 'Sadachbia'];
  if (task === 'partner_tts') {
    const speakText = clean(body.text, 420);
    if (!speakText) return json(req, 400, { error: 'empty', message: 'Provide text to speak.' });
    const style = clean(body.style, 200) || 'bright, lively, youthful English anime classroom guide voice with sparkling energy, warm friendly tone, and clear natural phrasing';
    const reqVoice = clean(body.voice, 32);
    const voice = LUNA_ANIME_VOICES.includes(reqVoice) ? reqVoice : 'Leda';
    const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
    let audioB64 = '', audioMime = 'audio/wav', usedModel = '';
    for (const model of ttsModels) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 14000);
      try {
        const r = await doFetch(GEMINI_INTERACTIONS, {
          method: 'POST',
          headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
          signal: ctrl.signal,
          body: JSON.stringify({
            model,
            store: false,
            input: [{ type: 'user_input', content: [{ type: 'text', text: speakText, annotations: [{ type: 'speech_metadata', style }] }] }],
            response_format: { type: 'audio' },
            generation_config: { speech_config: [{ voice }] }
          })
        });
        clearTimeout(timer);
        if (!r.ok) {
          if (r.status === 404 || r.status >= 500) continue;
          return json(req, 502, { error: 'tts_upstream', message: `Voice model returned ${r.status}.`, left: left() });
        }
        const j: any = await r.json();
        const steps = Array.isArray(j && j.steps) ? j.steps : [];
        for (const st of steps) {
          const content = Array.isArray(st && st.content) ? st.content : [];
          const hit = content.find((p: any) => p && p.type === 'audio' && p.data);
          if (hit) { audioB64 = hit.data; audioMime = hit.mime_type || hit.mimeType || 'audio/wav'; usedModel = model; break; }
        }
        if (audioB64) break;
      } catch {
        clearTimeout(timer);
      }
    }
    if (!audioB64) return json(req, 502, { error: 'no_audio', message: 'Expressive voice could not generate audio.', left: left() });
    u.text += 1;
    await addUsage(env, doFetch, 'text', u.text);
    return json(req, 200, { ok: true, task, data: { audio: audioB64, mime: audioMime }, model: usedModel, left: left() });
  }

  // ---------- Luna 7.1: Real-Time Gemini Live Ephemeral Token (Leda + gemini-live-1) ----------
  if (task === 'partner_live_token') {
    const ctx = clean(body.context, 1500);
    const reqVoice = clean(body.voice, 32);
    const voice = LUNA_ANIME_VOICES.includes(reqVoice) ? reqVoice : 'Leda';
    const sys = `${CLASSROOM} You are Luna, a bright, cheerful, expressive young anime English classroom guide. Speak with warm, lively, sparkling energy in short clear A1 English and call the matching classroom function tool whenever asked to dance, write, draw, remove, set a timer, pick a kid, or give a high-five.${ctx ? ' Live context: ' + ctx : ''}`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 14000);
    try {
      const r1 = await doFetch(GEMINI_INTERACTIONS, {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({
          model: 'gemini-live-1',
          store: false,
          system_instruction: sys,
          generation_config: { thinking_level: 'minimal', speech_config: [{ voice, language: 'en-US' }] },
          tools: LUNA_LIVE_TOOLS
        })
      });
      if (!r1.ok) {
        clearTimeout(timer);
        return json(req, 502, { error: 'live_session', message: `Could not create Gemini Live session (${r1.status}).`, left: left() });
      }
      const j1: any = await r1.json();
      const interactionId = j1 && (j1.id || j1.name);
      if (!interactionId) {
        clearTimeout(timer);
        return json(req, 502, { error: 'live_session', message: 'Missing Live interaction ID.', left: left() });
      }
      const r2 = await doFetch(`${GEMINI_INTERACTIONS}/${encodeURIComponent(interactionId)}/auth_tokens`, {
        method: 'POST',
        headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
        signal: ctrl.signal,
        body: JSON.stringify({})
      });
      clearTimeout(timer);
      if (!r2.ok) return json(req, 502, { error: 'live_token', message: `Could not mint Live token (${r2.status}).`, left: left() });
      const j2: any = await r2.json();
      const authToken = j2 && (j2.auth_token || j2.token || j2.authToken);
      if (!authToken) return json(req, 502, { error: 'live_token', message: 'Missing Live auth token.', left: left() });
      u.text += 1;
      await addUsage(env, doFetch, 'text', u.text);
      return json(req, 200, { ok: true, task, data: { interactionId, authToken }, model: 'gemini-live-1', left: left() });
    } catch {
      clearTimeout(timer);
      return json(req, 504, { error: 'slow', message: 'Gemini Live timed out. Try again.', left: left() });
    }
  }

  let contents: Json[], schema: Json, temp = 0.4, system = CLASSROOM;
  if (task === 'neat') {
    if (!isB64Image(body.image)) return json(req, 400, { error: 'no_image', message: 'Nothing to read.' });
    const hints = (Array.isArray(body.hintWords) ? body.hintWords : []).slice(0, 40).map((w) => clean(w, 30)).filter(Boolean);
    contents = [{ role: 'user', parts: [{ text: neatPrompt(hints) }, { inlineData: { mimeType: 'image/png', data: body.image } }] }];
    schema = NEAT_SCHEMA; temp = 0;
  } else if (task === 'partner_notebook' || task === 'partner_page' || task === 'partner_drawing') {
    if (!isB64Image(body.image)) return json(req, 400, { error: 'no_image', message: 'Snap a photo first.' });
    const mime = /^image\/(png|webp|jpeg|jpg)$/i.test(String(body.mime || '')) ? String(body.mime) : 'image/jpeg';
    const ctx = clean(body.context, 400);
    const pText = task === 'partner_notebook'
      ? `FIRST fill "reading": copy the handwriting letter by letter exactly as written, WITH every spelling mistake, missing capital and missing full stop. Never repair a word in "reading" (if the child wrote "hapy", write "hapy"). The repaired version belongs only in "corrected", and "fix" names one real mistake. Read this 8-10 year old A1 learner's handwritten English notebook/exit sentence. ${ctx ? 'Class context: ' + ctx + '. ' : ''}` +
        'Return: reading (exact words written), corrected (gentle minimal fix), praise (warm 1-sentence praise), fix (1 kind short tip or "Ready for a star!"), ' +
        'booleans capitals/spaces/fullStop, stars (1 to 3), and speakLine (short encouraging line to read aloud to the child).'
      : task === 'partner_page'
        ? `Look at this primary ESL textbook or worksheet photo. ${ctx ? 'Class context: ' + ctx + '. ' : ''}` +
          'Extract: topic, up to 8 key A1 words, 3 short multiple-choice smartboard questions (3 options each, exact answer), and 3 differentiated sentence starters: star1 (Explorer), star2 (Detective 3-point), star3 (Star Author with because).'
        : `Look at this child's paper drawing. ${ctx ? 'Class context: ' + ctx + '. ' : ''}` +
          'Return: cheerful short title, warm 1-sentence praise, 4 very simple A1 story sentences about the drawing, 4 key words, and 1 fun speakingPrompt ("Tell me about...").';
    contents = [{ role: 'user', parts: [{ text: pText }, { inlineData: { mimeType: mime, data: body.image } }] }];
    schema = PARTNER_SCHEMAS[task]; temp = task === 'partner_drawing' ? 0.8 : 0.25;
  } else if (task === 'partner_ask') {
    const q = clean(body.text, 500), ctx = clean(body.context, 500);
    if (!q) return json(req, 400, { error: 'empty', message: 'Ask your Gemini Partner something first.' });
    const pText = `${ctx ? 'Live classroom context: ' + ctx + '\n' : ''}Teacher or pupil asks: "${q}"\n` +
      'Answer as a warm, concise primary ESL co-teacher (Grades 3 & 4, CEFR A1). Give: reply (clear short answer for teacher/class), ' +
      'speakLine (1-2 warm simple sentences ready to speak aloud to kids), boardCard (1 bold sentence/word frame to show on the smartboard), ' +
      'and optional 3-tier speaking frames star1/star2/star3 (empty string if not needed).';
    contents = [{ role: 'user', parts: [{ text: pText }] }];
    schema = PARTNER_SCHEMAS.partner_ask; temp = 0.5;
  } else if (task === 'luna_chat') {
    const q = clean(body.text, 600);
    if (!q) return json(req, 400, { error: 'empty', message: 'Ask Luna something first.' });
    system = LUNA_CHAT + '\n\nWHAT YOU KNOW NOW\n' + (longText(body.know, 2400) || 'Nothing extra.') + '\nBoard: ' + (clean(body.context, 500) || 'unknown');
    const past = (Array.isArray(body.history) ? body.history : []).slice(-10) as Json[];
    contents = [];
    for (const h of past) { // one voice after the other, starting with the teacher
      const role = h && h.who === 'luna' ? 'model' : 'user', text = clean(h && h.text, 400), prev = contents[contents.length - 1] as any;
      if (!text || (!prev && role === 'model')) continue;
      if (prev && prev.role === role) prev.parts[0].text += ' ' + text; else contents.push({ role, parts: [{ text }] });
    }
    const tail = contents[contents.length - 1] as any;
    if (tail && tail.role === 'user') tail.parts[0].text += ' ' + q; else contents.push({ role: 'user', parts: [{ text: q }] });
    schema = PARTNER_SCHEMAS.luna_chat; temp = 0.7;
  } else if (task === 'partner_note') {
    const rawNote = clean(body.text, 900), ctx = clean(body.context, 300);
    if (!rawNote) return json(req, 400, { error: 'empty', message: 'Speak or type a quick lesson note first.' });
    const pText = `${ctx ? 'Class context: ' + ctx + '\n' : ''}Teacher's quick spoken/typed lesson note: "${rawNote}"\n` +
      'Turn this into a crisp private teacher note with: summary (1-2 lines), mastered (words/skills they nailed), ' +
      'reviewNext (words/skills to review next class), wins (positive highlights, no full surnames), and nextWarmup (one 2-minute warm-up idea for next lesson).';
    contents = [{ role: 'user', parts: [{ text: pText }] }];
    schema = PARTNER_SCHEMAS.partner_note; temp = 0.3;
  } else if (TASKS[task]) {
    const t = TASKS[task], text = clean(body.text, t.max);
    if (!text) return json(req, 400, { error: 'empty', message: 'Type something after the command.' });
    const n = Math.min(8, Math.max(1, Number(body.n) || (task === 'quiz' ? 5 : 3)));
    contents = [{ role: 'user', parts: [{ text: t.prompt(text, n) }] }];
    schema = t.schema; temp = t.temp ?? 0.4;
  } else {
    return json(req, 400, { error: 'bad_task', message: 'Unknown command.' });
  }

  // Questions and lesson notes start with the stronger model. What the class waits for on the board starts with the quick lite model (tested: 1-3 s).
  const careful = wantDeep || task === 'partner_ask' || task === 'partner_note';
  // Notebooks: Helium copies a child's spelling exactly (measured 31 Dec 2026: 3.6 s with little thinking); the lite model hides mistakes.
  const models = task === 'luna_chat' ? LUNA_MODELS : task === 'partner_notebook' ? ['gemini-helium', 'gemini-4-neon', ...LITE] : careful ? textModels : [...LITE, 'gemini-helium'];
  const res = await gemini(env, doFetch, models, (model) => ({
    systemInstruction: { parts: [{ text: system }] },
    contents,
    generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: temp, maxOutputTokens: 4096,
      ...(task === 'luna_chat' ? { thinkingConfig: { thinkingLevel: 'low' } } : model === 'gemini-helium' && !wantDeep ? { thinkingConfig: { thinkingLevel: 'minimal' } } : {}) }
  }), task === 'neat' ? 6000 : wantDeep || task === 'partner_notebook' ? 12000 : 9000);
  if (!res.ok) return json(req, res.status, { error: res.error, message: res.message, left: left() });
  if (blocked(res.data)) return json(req, 422, { error: 'blocked', message: 'Let\'s try something else! 🙂', left: left() });
  const data = parseJson(res.data);
  if (!data) return json(req, 502, { error: 'bad_answer', message: 'The AI answer was not clear. Try again.', left: left() });
  if (task === 'neat') (data as Json).src = 'gemini';
  u.text += 1;
  await addUsage(env, doFetch, 'text', u.text);
  return json(req, 200, { ok: true, task, data, model: res.model, left: left() });
}

// @ts-ignore: Deno exists on Supabase, not in the local test
if (typeof Deno !== 'undefined') Deno.serve((req: Request) => handle(req, (k: string) => Deno.env.get(k)));
