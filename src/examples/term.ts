import type { Facts, Status } from '../engine.ts'
import { termSources } from '../rules/term.ts'
import { example, type Example } from './types.ts'
const many = { termPrior: 'no', termCount: 'many' }
const months = { termPrior: 'no', termCount: 'two', termService: 'under' }
const year = { ...months, termService: 'year' }
const over = { ...months, termService: 'over' }
const expire = { termScene: 'end', ...many }
const ended = { letterStage: 'ended', ...many }
const issue = { termScene: 'end', termMode: 'rule' }
const dated = { ...expire, termMode: 'dates', termEnd: '2026-03-31' }
const required = { noticeRequired: 1, noticeDays: 30 }
const range = { ...required, termDeadline: '2026-03-01' }
const explain = { capKind: 'count' }
const want = { extendPlan: 'yes' }
const by = { renewFocus: 'apply', renewOffer: 'by' }
const positive = { ...by, renewGround: 'expect', renewRefusal: 'unjustified' }
function sample(rule: string, article: string) {
  return (id: string, title: string, f: Facts, status: Status, v: Facts = {}) =>
    example(
      rule,
      id,
      title,
      status === 'invalid'
        ? 'invalid'
        : status === 'missing'
          ? 'edge'
          : status === 'review'
            ? 'exception'
            : 'table',
      f,
      status,
      v,
      status === 'invalid' || status === 'missing' || status === 'review'
        ? undefined
        : {
            ...(rule === 'termrenew' ? termSources.circular : termSources.standard),
            note: article + 'の条件を確認するために設定した架空の事実です。',
          },
    )
}
const n = sample('termnotice', '告示第2条'),
  l = sample('termletter', '告示第2・3条'),
  c = sample('termcap', '告示第1条'),
  x = sample('termlong', '告示第4条'),
  r = sample('termrenew', '労働契約法第19条')
export const termExamples: Example[] = [
  n(
    'start',
    'この試算で扱う最初の満了日に30日前の予告',
    { ...dated, termEnd: '2024-05-01', termTold: '2024-04-01' },
    'met',
    { ...required, termDeadline: '2024-04-01', actualLead: 30, daysShort: 0 },
  ),
  n(
    'before',
    '試算対象の開始日より前の予告',
    { ...dated, termEnd: '2024-05-02', termTold: '2024-03-31' },
    'review',
  ),
  n('three', '3回更新。何日前に予告が必要か', { ...issue, ...many }, 'met', required),
  n('one-year', '更新2回、継続勤務はちょうど1年', { termScene: 'end', ...year }, 'unmet', {
    noticeRequired: 0,
  }),
  n('two', '3回目の契約。更新は2回、勤務は1年未満', { termScene: 'end', ...months }, 'unmet', {
    noticeRequired: 0,
  }),
  n('over', '更新2回、1年を1日超える', { ...issue, ...over }, 'met', required),
  n('first', '初回の契約だけで1年超', { ...issue, ...over, termCount: 'zero' }, 'met', required),
  n(
    'service',
    '更新回数は未入力。1年超で確認できる',
    { ...issue, termPrior: 'no', termService: 'over' },
    'met',
    required,
  ),
  n('excluded', '今回が最後の契約とあらかじめ明示', { termScene: 'end', termPrior: 'yes' }, 'unmet', {
    noticeRequired: 0,
  }),
  n(
    'march',
    '3月31日が満了日。いつまでに予告するか',
    { ...expire, termMode: 'deadline', termEnd: '2026-03-31' },
    'calculated',
    range,
  ),
  n(
    'leap',
    'うるう年の3月30日に満了',
    { ...expire, termMode: 'deadline', termEnd: '2028-03-30' },
    'calculated',
    { ...required, termDeadline: '2028-02-29' },
  ),
  n('thirty', '3月31日満了で3月1日に予告', { ...dated, termTold: '2026-03-01' }, 'met', {
    ...range,
    actualLead: 30,
    daysShort: 0,
  }),
  n('late', '3月31日満了で3月2日に予告', { ...dated, termTold: '2026-03-02' }, 'unmet', {
    ...range,
    actualLead: 29,
    daysShort: 1,
  }),
  n(
    'newyear',
    '年をまたいで31日前の予告',
    { ...dated, termEnd: '2026-01-01', termTold: '2025-12-01' },
    'met',
    { ...required, termDeadline: '2025-12-02', actualLead: 31, daysShort: 0 },
  ),
  n('same', '満了の当日に予告', { ...expire, termMode: 'days', termLead: 0 }, 'unmet', {
    ...required,
    actualLead: 0,
    daysShort: 30,
  }),
  n('four-weeks', '満了の4週間前に予告', { ...expire, termMode: 'days', termLead: 28 }, 'unmet', {
    ...required,
    actualLead: 28,
    daysShort: 2,
  }),
  n('after', '満了の翌日に連絡された', { ...dated, termTold: '2026-04-01' }, 'review'),
  n('early', '契約途中で打ち切られた', { termScene: 'early' }, 'review'),
  n('self', '自分から契約を更新しない', { termScene: 'self' }, 'review'),
  n('unclear', 'あらかじめ明示があったか不明', { ...expire, termPrior: 'unsure' }, 'review'),
  n(
    'history',
    '更新回数と勤続期間を確認できない',
    { termScene: 'end', termPrior: 'no', termCount: 'unsure', termService: 'unsure' },
    'review',
  ),
  n('missing', '契約がどう終了するか未回答', {}, 'missing'),
  n('missing-end', '満了日と予告日が未入力', { ...expire, termMode: 'dates' }, 'missing'),
  n('impossible', '存在しない日付の予告', { ...dated, termTold: '2026-02-29' }, 'invalid'),
  n('negative', '予告がマイナス1日前', { ...expire, termMode: 'days', termLead: -1 }, 'invalid'),
  n('stale', '本人の希望に変更後も回数が残る', { termScene: 'self', termCount: 'many' }, 'invalid'),
  l(
    'told',
    '予告後、満了する前に理由証明書を請求',
    { ...ended, letterStage: 'told', letterAsked: 'yes' },
    'met',
    { letterScope: 1, requested: 1, articlePart: 1 },
  ),
  l('ended', '雇止め後に理由の証明書を請求', { ...ended, letterAsked: 'yes' }, 'met', {
    letterScope: 1,
    requested: 1,
    articlePart: 2,
  }),
  l('plan', '更新2回、1年超。これから理由を聞く', { ...ended, ...over, letterAsked: 'no' }, 'met', {
    letterScope: 1,
    requested: 0,
    articlePart: 2,
  }),
  l('prior', '最終契約とあらかじめ明示された', { letterStage: 'ended', termPrior: 'yes' }, 'unmet', {
    letterScope: 0,
  }),
  l('short', '更新2回、ちょうど1年。満了で終了', { ...ended, ...year }, 'unmet', { letterScope: 0 }),
  l('early', '期間中の解雇について理由を知りたい', { letterStage: 'early' }, 'review'),
  l('pending', 'まだ雇止めの予告がない', { letterStage: 'pending' }, 'review'),
  l('doubt', '口頭で請求が伝わったか不明', { ...ended, letterAsked: 'unsure' }, 'review'),
  l('which', '理由証明を求めたかは未回答', ended, 'missing'),
  l('bad', '請求の回答が不正', { ...ended, letterAsked: 2 }, 'invalid'),
  l('stale', '予告前に変更後も請求の有無が残る', { letterStage: 'pending', letterAsked: 'no' }, 'invalid'),
  c('set', '契約後に更新回数の上限を新設', { ...explain, capChange: 'set' }, 'met', { capReason: 1 }),
  c('lower', '通算契約期間の上限を短縮', { capKind: 'span', capChange: 'lower' }, 'met', { capReason: 1 }),
  c('first', '初契約時から更新回数の上限がある', { ...explain, capChange: 'initial' }, 'unmet', {
    capReason: 0,
  }),
  c('raise', '通算期間の上限を延長', { capKind: 'span', capChange: 'same' }, 'unmet', { capReason: 0 }),
  c('change', '上限を設けた時期が不明', { ...explain, capChange: 'other' }, 'review'),
  c('single', '次の契約だけ1年から半年に短縮', { capKind: 'single' }, 'review'),
  c('blank', '何の上限か未入力', {}, 'missing'),
  c('bad', '上限の種類が不正', { capKind: 'age' }, 'invalid'),
  c('stale', '1回の契約に変更後も上限変更が残る', { capKind: 'single', capChange: 'lower' }, 'invalid'),
  x('once', '1回更新し、勤続1年を超えて次も更新', { ...want, termCount: 'one', termService: 'over' }, 'met', {
    longer: 1,
  }),
  x('three', '更新3回、勤続1年を超えて次も更新', { ...want, termCount: 'many', termService: 'over' }, 'met', {
    longer: 1,
  }),
  x('first', '今回が最初の更新', { ...want, termCount: 'zero' }, 'unmet', { longer: 0 }),
  x('year', '更新3回、勤続はちょうど1年', { ...want, termCount: 'many', termService: 'year' }, 'unmet', {
    longer: 0,
  }),
  x('none', '今回は更新しない', { extendPlan: 'no' }, 'unmet', { longer: 0 }),
  x('doubt', '更新の見通しが立たない', { extendPlan: 'other' }, 'review'),
  x('unsure', '更新回数が分からない', { ...want, termCount: 'unsure', termService: 'over' }, 'review'),
  x('more', '勤続期間は未入力', { ...want, termCount: 'two' }, 'missing'),
  x('bad', '更新回数が不正', { ...want, termCount: -1 }, 'invalid'),
  x('stale', '更新しないのに勤続期間が残る', { extendPlan: 'no', termService: 'year' }, 'invalid'),
  example(
    'termrenew',
    'hakuhodo',
    '博報堂事件で認められた更新への期待',
    'case',
    positive,
    'met',
    { renewDeemed: 1 },
    {
      ...termSources.cases,
      title: '福岡地裁 2020年3月17日・博報堂事件（厚生労働省）',
      note: '29回の更新、満了前の書面での継続希望。第19条2号の合理的な期待と拒絶の評価は判決要旨を入力に採用。回数から判決を予測する検査ではありません。',
    },
  ),
  example(
    'termrenew',
    'express-limit',
    '日本通運事件をもとに第2号に届かない条件を確認',
    'case',
    { ...by, renewGround: 'neither' },
    'unmet',
    { renewDeemed: 0 },
    {
      ...termSources.contrast,
      title: '横浜地裁川崎支部 2021年3月30日・日本通運事件（厚生労働省）',
      note: '契約当初からの上限、更新4回。第19条2号の合理的期待が否定された点を使用。満了までの申込みと第1号にも当たらないことは検査用に仮定。判決全体の再現ではありません。',
    },
  ),
  r('guide', '更新回数だけで雇止めできるか', { renewFocus: 'guide' }, 'calculated', { renewOutline: 1 }),
  r('equal', '解雇と実質同視、拒絶の要件も確認済み', { ...positive, renewGround: 'equal' }, 'met', {
    renewDeemed: 1,
  }),
  r(
    'after',
    '満了後遅滞なく申込み、両方に該当',
    { ...positive, renewGround: 'both', renewOffer: 'after' },
    'met',
    { renewDeemed: 1 },
  ),
  r('reason', '拒絶への要件に当たらないと確認済み', { ...positive, renewRefusal: 'outside' }, 'unmet', {
    renewDeemed: 0,
  }),
  r('expect', '更新を期待した事情の法的評価が未確定', { ...by, renewGround: 'unknown' }, 'review'),
  r('refusal', '雇止めの理由が分からない', { ...positive, renewRefusal: 'unknown' }, 'review'),
  r('planned', 'これから継続を申し出る', { ...by, renewOffer: 'planned' }, 'review'),
  r('unclear', '異議が申込みに当たるか不明', { ...by, renewOffer: 'unknown' }, 'review'),
  r('early', '期間中の解雇を相談したい', { renewFocus: 'early' }, 'review'),
  r('missing', '申込みの時期は未回答', { renewFocus: 'apply' }, 'missing'),
  r('bad', '申込みの種類が不正', { ...by, renewOffer: 'automatic' }, 'invalid'),
  r(
    'stale',
    '未定なのに会社の評価が残る',
    { ...by, renewOffer: 'planned', renewRefusal: 'outside' },
    'invalid',
  ),
]
