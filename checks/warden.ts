import type { Facts, Scalar } from '../src/engine.ts'
import type { Probe, Suite } from './scenarios.ts'

// Every blank is separate from a choice marked "unknown". Do not call the rules here.
function product(fields: Record<string, Scalar[]>, emit: (data: Facts) => void) {
  const keys = Object.entries(fields)
  function add(i: number, data: Facts) {
    if (i === keys.length) {
      emit(data)
      return
    }
    const [key, options] = keys[i]
    add(i + 1, data)
    for (const option of options) add(i + 1, { ...data, [key]: option })
  }
  add(0, {})
}
const required = ['yes', 'no', 'check'],
  bar = ['clear', 'hit', 'check'],
  previous = ['clear', 'recent', 'check']
function eligibility(p: Probe, f: Facts, length: number, failed: boolean, cycle = false) {
  if (failed) p(f, 'unmet', { covers: 0 })
  else if (Object.keys(f).length < length) p(f, 'missing')
  else if (Object.values(f).includes('check')) p(f, 'review')
  else p(f, 'met', cycle ? { covers: 1, cycle: 3 } : { covers: 1 })
}
export const wardenSuites: Suite[] = [
  {
    rule: 'wardencard',
    method: '0〜125歳、資格の経路、欠格、返納日からの期間。未記入と明示した未確認を全組合せで分離',
    generate(p) {
      product(
        {
          age: Array.from({ length: 126 }, (_, i) => i),
          training: ['finished', 'certified', 'neither', 'check'],
          bar,
          prior: previous,
        },
        (f) => {
          if (Number(f.age) <= 17 || ['neither', 'recent', 'hit'].some((x) => Object.values(f).includes(x)))
            p(f, 'unmet', { covers: 0 })
          else if (Object.values(f).includes('check')) p(f, 'review')
          else if (Object.keys(f).length !== 4) p(f, 'missing')
          else p(f, 'met', { covers: 1 })
        },
      )
    },
  },
  {
    rule: 'wardencareer',
    method: '0〜100年、経歴の区別と同等性審査、入力の欠落。満年数の下限を独立の表と比較',
    generate(p) {
      product(
        { route: ['control', 'supervise', 'similar'], fullYears: Array.from({ length: 101 }, (_, i) => i) },
        (f) => {
          if (f.route === 'similar') return p(f, 'review')
          if (Object.keys(f).length < 2) return p(f, 'missing')
          const n = Number(f.fullYears)
          if (f.route === 'control') p(f, n <= 2 ? 'unmet' : 'met', { threshold: 3 })
          else p(f, n <= 4 ? 'unmet' : 'met', { threshold: 5 })
        },
      )
    },
  },
  {
    rule: 'wardendoc',
    method: '3書類と判別不能、亡失・記載変更・変更なし・その他の対応表。資格者証以外には写真数を移さない',
    generate(p) {
      product(
        { paper: ['card', 'completion', 'recognition', 'check'], event: ['loss', 'change', 'same', 'check'] },
        (f) => {
          if (!f.paper || !f.event) return p(f, 'missing')
          switch (f.paper + '-' + f.event) {
            case 'card-loss':
              return p(f, 'met', { reissue: 1, rewrite: 0, photos: 2 })
            case 'card-change':
              return p(f, 'met', { reissue: 0, rewrite: 1, photos: 2 })
            case 'card-same':
              return p(f, 'unmet', { reissue: 0, rewrite: 0 })
            case 'completion-loss':
            case 'recognition-loss':
              return p(f, 'met', { reissue: 1, rewrite: 0 })
            default:
              p(f, 'review')
          }
        },
      )
    },
  },
  {
    rule: 'wardenwork',
    method: '交付・選任・表示方法・記章・携帯の全組合せ。どれか1つの明示的不適合と未入力の優先順位',
    generate(p) {
      product(
        {
          qualified: required,
          appointed: required,
          display: ['uniform', 'other', 'no', 'check'],
          badge: required,
          carry: required,
        },
        (f) => eligibility(p, f, 5, Object.values(f).includes('no')),
      )
    },
  },
  {
    rule: 'wardencorp',
    method: '法人格・取消し・役員・機材・人員・事務所。各条件の独立性と3年更新を全組合せで比較',
    generate(p) {
      product(
        {
          entity: required,
          previous,
          executives: bar,
          equipment: required,
          team: required,
          office: required,
        },
        (f) =>
          eligibility(
            p,
            f,
            6,
            ['no', 'recent', 'hit'].some((s) => Object.values(f).includes(s)),
            true,
          ),
      )
    },
  },
  {
    rule: 'wardencourse',
    method: '申込書の記載と写真それぞれの適合・不足・未確認・未記入の直積',
    generate(p) {
      product({ info: required, image: ['valid', 'no', 'check'] }, (f) =>
        eligibility(p, f, 2, Object.values(f).includes('no')),
      )
    },
  },
]
