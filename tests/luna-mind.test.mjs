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
