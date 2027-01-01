import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';

function mind(extra = {}) {
  const box = () => { const s = {}; return { getItem: (k) => (k in s ? s[k] : null), setItem: (k, v) => { s[k] = String(v); }, removeItem: (k) => { delete s[k]; } }; };
  const window = { sessionStorage: box(), localStorage: box(), location: { pathname: '/calm-lessons/index.html' },
    schoolStore: { state: { students: [{ firstName: 'Testina', lastName: 'Örnek' }] } }, ...extra };
  vm.runInNewContext(fs.readFileSync('js/luna-mind.js', 'utf8'), { window });
  return window.EAALunaMind;
}
const plain = (x) => JSON.parse(JSON.stringify(x));

test('Luna remembers the talk, keeps only the last turns, and never stores a pupil name', () => {
  const m = mind();
  for (let i = 0; i < 14; i++) m.remember(i % 2 ? 'luna' : 'teacher', 'line ' + i);
  m.remember('teacher', 'Help Testina Örnek with this');
  const h = plain(m.history());
  assert.equal(h.length, 10);
  assert.equal(h.at(-1).text, 'Help a pupil with this');
});

test('Luna knows the day, the class and the lesson on the screen', () => {
  const m = mind({ LESSON: { title: 'It Keeps Changing', names: { 1: 'The Bear and I' }, scenes: { a: { text: 'A giant bear came.' } } } });
  const d = new Date(), day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  m.setDay(day, ['10:35 3B The Bear and I']);
  const k = m.knowledge({ activeClass: '3B' });
  for (const s of ['10:35 3B The Bear and I', 'Grade 3', 'It Keeps Changing', 'A giant bear came.']) assert.ok(k.includes(s), s);
  m.setDay('2020-01-01', ['old']);
  assert.ok(!m.knowledge({}).includes('old'));
});

test('Real questions go to the AI, quick orders stay instant', () => {
  const m = mind();
  for (const s of ['Why did the ice break?', 'give me an activity for pairs', 'make it easier', 'can you explain because', 'Luna, what lesson is next', 'put this on the board please?']) assert.equal(m.isTalk(s), true, s);
  for (const s of ['set 5 minutes', 'write I love whales! and set 5 minutes', "who hasn't had a turn?", 'pick someone', 'we are too loud', 'can you start 2 minutes', 'what did we do last time?', 'read the board', '5 minutes left', 'dance']) assert.equal(m.isTalk(s), false, s);
});

test('Server luna_chat sends the talk in turns and returns checked-shape actions; old partner_ask still works', async () => {
  const js = stripTypeScriptTypes(fs.readFileSync('supabase/functions/smartboard-ai/index.ts', 'utf8'), { mode: 'strip' });
  const { handle } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  const env = (k) => ({ BOARD_PIN: '123456', GEMINI_API_KEY: 'x', SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_ROLE_KEY: 'x' })[k];
  const sent = [];
  const f = async (u, o) => { if (String(u).startsWith('https://db.test')) return new Response('[]'); sent.push({ u: String(u), b: JSON.parse(o.body) }); return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"reply":"ok","say":"ok","speakLine":"ok","actions":[]}' }] } }] })); };
  const ask = (b) => handle(new Request('https://x.test', { method: 'POST', headers: { 'x-board-pin': '123456' }, body: JSON.stringify(b) }), env, f);
  const r = await ask({ task: 'luna_chat', text: 'make it easier', know: 'Lessons today: A\nGrade 3', history: [{ who: 'luna', text: 'lost' }, { who: 'teacher', text: 'a sentence' }, { who: 'luna', text: 'The bear is big.' }] });
  assert.equal(r.status, 200);
  assert.ok(sent[0].u.includes('gemini-helium'));
  assert.deepEqual(sent[0].b.contents.map((c) => c.role + ':' + c.parts[0].text), ['user:a sentence', 'model:The bear is big.', 'user:make it easier']);
  assert.ok(sent[0].b.systemInstruction.parts[0].text.includes('Lessons today: A\nGrade 3'));
  assert.equal((await ask({ task: 'partner_ask', text: 'What is ice?' })).status, 200);
  assert.ok(!sent[1].b.systemInstruction.parts[0].text.includes('You are Luna, the clever'));
  assert.equal((await ask({ task: 'luna_chat', text: '' })).status, 400);
});

/* ---- Milestone 3 (#3): Unified Luna Tool Contract & Turn Router ---- */
test('Luna contract: SAFE_TOOLS, LIVE_TOOL_NAMES, normalizeActions, readNotesWhisper, and routeTurn', () => {
  const lsData = {
    eaa_partner_notes_v1: JSON.stringify({
      '3B': [{ summary: 'Testina Örnek mastered barter and trade.', reviewNext: ['harvest', 'feast'] }]
    })
  };
  const ls = {
    getItem: (k) => (k in lsData ? lsData[k] : null),
    setItem: (k, v) => { lsData[k] = String(v); },
    removeItem: (k) => { delete lsData[k]; }
  };
  const m = mind({ localStorage: ls });

  assert.equal(m.SAFE_TOOLS.length, 21);
  assert.ok(m.SAFE_TOOLS.includes('comeback_boost'));
  assert.equal(m.LIVE_TOOL_NAMES.length, 12);
  assert.equal(m.isSafeTool('comeback_boost'), true);
  assert.equal(m.isSafeTool('eval_js'), false);

  const normalized = plain(m.normalizeActions([
    { tool: 'open_tool', args: { tool: 'quiz', topic: 'Egypt' } },
    { tool: 'open_tool', tool_name: 'word_card', topic: 'cat' },
    { tool: 'remove_item', args: { target: 'clear_board' } },
    { tool: 'comeback_boost', args: { team: 'blue' } },
    { tool: 'eval_js', args: { code: 'alert(1)' } }
  ]));
  assert.equal(normalized.length, 4);
  assert.deepEqual(normalized[0], { tool: 'open_tool', args: { tool_name: 'quiz', topic: 'Egypt' } });
  assert.deepEqual(normalized[1], { tool: 'open_tool', args: { tool_name: 'word_card', topic: 'cat' } });
  assert.equal(normalized[2].args.needsConfirm, true);
  assert.equal(normalized[3].tool, 'comeback_boost');

  const whisper = m.readNotesWhisper('3B');
  assert.ok(whisper);
  assert.ok(!whisper.summary.includes('Testina'), 'notes whisper must redact pupil names');
  assert.ok(whisper.summary.includes('a pupil'));
  assert.deepEqual(plain(whisper.reviewNext), ['harvest', 'feast']);

  assert.deepEqual(plain(m.routeTurn('   ')), { kind: 'empty', text: '' });
  assert.deepEqual(plain(m.routeTurn('Why did the ice break?')), { kind: 'talk', text: 'Why did the ice break?' });
  assert.deepEqual(plain(m.routeTurn('set 5 minutes')), { kind: 'local', text: 'set 5 minutes' });
});

test('Luna cross-file tool contract stays aligned across mind, brain, live voice, and partner-buddy', () => {
  const m = mind();
  const brainCtx = { window: { localStorage: { getItem: () => null, setItem() {}, removeItem() {} } } };
  vm.runInNewContext(fs.readFileSync('js/luna-classroom-brain.js', 'utf8'), brainCtx);
  const liveCtx = { window: { localStorage: { getItem: () => null, setItem() {} } } };
  vm.runInNewContext(fs.readFileSync('js/luna-live-voice.js', 'utf8'), liveCtx);
  const buddySrc = fs.readFileSync('js/partner-buddy.js', 'utf8');

  for (const t of brainCtx.window.EAALunaBrain.SAFE_ACTION_TOOLS) {
    assert.ok(m.isSafeTool(t), `EAALunaBrain tool ${t} missing from EAALunaMind.SAFE_TOOLS`);
    assert.ok(buddySrc.includes(`'${t}'`), `EAALunaBrain tool ${t} missing in partner-buddy.js`);
  }
  for (const t of liveCtx.window.EAALunaLiveVoice.LIVE_ALLOWED_TOOLS) {
    assert.ok(m.LIVE_TOOL_NAMES.includes(t), `Live tool ${t} missing from EAALunaMind.LIVE_TOOL_NAMES`);
  }
});
