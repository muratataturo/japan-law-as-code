import { single, complex, outside, challenge } from '../checks/questions.ts'
import { route, model } from '../src/router/index.ts'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const classified = single.map(({ question, id }) => {
  const { matches, state } = route(question)
  return { question, id, state, top: matches[0]?.id ?? null, found: matches.some((m) => m.id === id) }
})
const rejected = outside.filter((q) => route(q).state === 'outside')
const multi = complex.filter(([q, ids]) => {
  const r = route(q)
  return r.state === 'ambiguous' && ids.every((id) => r.matches.some((m) => m.id === id))
})
const evaluate = (contextual: boolean) =>
  challenge.map(([question, id]) => {
    const r = route(question, contextual)
    const top = r.matches[0]?.id ?? null
    return { question, id, top, state: r.state }
  })
const stress = evaluate(true),
  initial = evaluate(false)
const report = {
  model,
  baseline: {
    model: 'ja-char-tfidf-v1',
    inScope: initial.filter((x) => x.id).length,
    first: initial.filter((x) => x.id && x.id === x.top).length,
    outside: initial.filter((x) => !x.id).length,
    rejected: initial.filter((x) => !x.id && !x.top).length,
  },
  source: '開発者が用意した合成質問。未知の利用者に対する精度を保証しません。',
  single: {
    total: single.length,
    first: classified.filter((x) => x.top === x.id).length,
    any: classified.filter((x) => x.found).length,
    abstained: classified.filter((x) => x.state !== 'candidate').length,
  },
  outside: { total: outside.length, rejected: rejected.length },
  multiple: { total: complex.length, clarified: multi.length },
  challenge: {
    inScope: stress.filter((x) => x.id).length,
    first: stress.filter((x) => x.id && x.top === x.id).length,
    outside: stress.filter((x) => !x.id).length,
    rejected: stress.filter((x) => !x.id && !x.top).length,
  },
  errors: {
    challenge: stress.filter((x) => x.id !== x.top),
    first: classified.filter((x) => x.id !== x.top),
    outside: outside.filter((q) => !rejected.includes(q)),
    multiple: complex.filter((x) => !multi.includes(x)),
  },
}
const text = JSON.stringify(report, null, 2) + '\n'
console.log(text)
if (process.argv.includes('--update')) writeFileSync('checks/classifier.json', text)
else assert.equal(text, readFileSync('checks/classifier.json', 'utf8'))
