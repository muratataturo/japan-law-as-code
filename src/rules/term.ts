import {
  choice,
  conditionalRule,
  date,
  integer,
  invalid,
  review,
  result,
  type Facts,
  type StepFn,
} from '../engine.ts'
import { dayAfter, civilRange } from './dates.ts'
export const termSources = {
  standard: {
    title: '厚生労働省告示第357号「有期労働契約の締結、更新、雇止め等に関する基準」',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=73aa5469&dataType=0&pageNo=1',
  },
  note: {
    title: '厚生労働省「有期労働契約の締結、更新、雇止め等に関する基準について」2頁',
    url: 'https://www.mhlw.go.jp/content/001249464.pdf#page=2',
  },
  cases: {
    title: '厚生労働省「有期契約・雇止め」裁判例',
    url: 'https://www.check-roudou.mhlw.go.jp/hanrei/taisyoku/yatoidome.html',
  },
  contrast: {
    title: '厚生労働省「日本通運（横浜地裁川崎支部判決）事件」24〜26頁',
    url: 'https://www.mhlw.go.jp/content/11201250/000885746.pdf#page=24',
  },
  circular: {
    title: '厚生労働省「労働契約法の施行について」法第19条',
    url: 'https://www.mhlw.go.jp/web/t_doc?dataId=00tc3845&dataType=1&pageNo=1',
  },
  qanda: {
    title: '厚生労働省「有期雇用労働者の雇止めの事前予告」',
    url: 'https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/kaiko/q10.html',
  },
  rules: { title: '厚生労働省　労働条件明示のルール変更', url: 'https://muki.mhlw.go.jp/rule.html' },
}
const basis = 'labor.14.2',
  direction = 'labor.14.3',
  renewal = 'contract.19.1',
  early = 'contract.17.1',
  indefinite = 'contract.18.1',
  conditions = 'workrules.5.1',
  info = 'labor.15.1'
const area = '労働'
const reading = [termSources.standard, termSources.note]
const ordinary =
  '2024年4月以降の民間の有期労働契約が対象です。公務員、船員、同居の親族だけの事業、家事使用人、業務委託や派遣先との派遣契約などは別に確認します。'
export const termNotes = {
  threshold:
    '更新が3回以上、または雇入れから継続して1年を超える場合が対象です。今回の契約を更新しないことがあらかじめ明示された場合は除きます。',
  date: '使用者は、満了日の少なくとも30日前までに予告する必要があります。解雇予告手当の計算とは別です。',
  review: '更新しない旨の事前の明示、更新回数、雇入れからの継続勤務を契約書や通知で確かめてください。',
  boundary: '予告の対象か、予告日が間に合ったかだけで、雇止めの有効性や更新の有無は決まりません。',
  objection:
    '更新を希望する場合は速やかにその意思を伝え、日時、契約書、会社の説明、異議を示した記録を残してください。',
  evidence:
    '理由は単に契約期間が満了したというだけでは足りません。証明書を求めた日付と内容を記録しておきましょう。',
  keep: '反復更新と契約の実態、更新を期待した事情、会社が断る理由などの法的評価が必要です。更新回数だけでは決まりません。',
  conversion: '有期契約の更新と無期転換は別です。通算5年を超えた時点で自動的に無期になるわけではありません。',
}
const termScene = choice(
  '契約が終了する場面',
  {
    end: '民間の有期契約を会社が満了時に更新しない',
    early: '期間の途中で会社から打ち切られる',
    self: '自分から更新を希望しない',
    other: 'そのほか・契約の種類が不明',
  },
  ordinary,
)
const termPrior = choice(
  '今回の契約を更新しないという事前の明示',
  {
    no: 'あらかじめ明示されていなかった',
    yes: 'あらかじめ明示されていた',
    unsure: '判断できない',
  },
  '今回初めて雇止めを告げられたことと、もともと更新しないと明示されていたことは分けてください。',
)
const termCount = choice(
  '同じ使用者との更新回数',
  {
    zero: '未更新（最初の契約）',
    one: '1回',
    two: '2回',
    many: '3回以上',
    unsure: '分からない',
  },
  '最初の契約は数えません。3回目の契約なら、更新は2回です。',
)
const termService = choice(
  '今回の満了までの継続勤務',
  {
    over: '1年を超える',
    year: '1年ちょうど',
    under: '1年未満',
    unsure: '分からない',
  },
  '同じ使用者に雇われた日から、今回の契約満了時点までの継続した期間です。空白期間の扱いが分からない場合は「分からない」を選んでください。',
)
const thresholdFields = { termPrior, termCount, termService }
type TermBase = { termPrior?: string; termCount?: string; termService?: string }
type BaseKey = keyof typeof thresholdFields
const baseKeys = Object.keys(thresholdFields) as BaseKey[]
function checkThreshold(f: TermBase) {
  if (f.termPrior === 'yes') return 'excluded'
  const positive = f.termCount === 'many' || f.termService === 'over'
  const short =
    !!f.termCount &&
    f.termCount !== 'unsure' &&
    f.termCount !== 'many' &&
    (f.termService === 'year' || f.termService === 'under')
  if (short) return 'excluded'
  if (!f.termPrior || (!positive && (!f.termCount || !f.termService))) return 'missing'
  if (positive && f.termPrior === 'no') return 'in'
  return 'review'
}
function hiddenBase(f: TermBase): BaseKey[] {
  if (f.termPrior === 'yes') return ['termCount', 'termService']
  if (f.termCount === 'many') return ['termService']
  if (!f.termPrior && checkThreshold(f) === 'excluded') return ['termPrior']
  if (f.termService === 'over' && !f.termCount) return ['termCount']
  return []
}
function threshold(f: TermBase, step: StepFn) {
  const state = checkThreshold(f)
  step('告示第2条の対象', termNotes.threshold, basis, direction)
  if (state === 'in') {
    step(
      '該当する条件',
      f.termCount === 'many'
        ? '3回以上更新し、あらかじめ不更新の明示がない場合です。'
        : '継続勤務が1年を超え、あらかじめ不更新の明示がない場合です。',
      basis,
    )
    return
  }
  if (state === 'excluded') {
    const note =
      f.termPrior === 'yes'
        ? '更新しない旨があらかじめ明示された契約です。'
        : '更新は3回未満で、継続勤務も1年以下です。'
    step('告示の対象外', note, basis)
    return result('unmet', '告示第2条の予告対象には含まれません', note + termNotes.boundary, {
      noticeRequired: 0,
    })
  }
  return review(termNotes.review)
}
function different(step: StepFn, scene?: string) {
  const detail =
    scene === 'early'
      ? '期間の途中の解雇には、やむを得ない事由が必要です。解雇の予告などを別に確認します。'
      : scene === 'self'
        ? '本人から更新を希望しない場合と、使用者が更新を拒む場合では取扱いが異なります。'
        : '契約の種類、契約相手、勤務先と終了の経緯を確認してください。'
  step(
    '雇止めとは異なる場合',
    detail,
    early,
    'labor.20.1',
    basis,
    'labor.116.1',
    'labor.116.2',
    'contract.20.1',
    'contract.21.1',
    'contract.21.2',
  )
  return review(detail)
}
function stale(f: Facts, hidden: string[]) {
  const k = hidden.find((key) => f[key] !== undefined)
  if (k) return invalid('条件変更で不要になった回答を取り除いてください。', k)
}
const noticeFields = {
  termScene,
  ...thresholdFields,
  termMode: choice(
    '予告の日数の確認方法',
    {
      rule: '対象と必要な日数を確認',
      deadline: '満了日から予告の期限を計算',
      dates: '満了日と予告日を比較',
      days: '何日前だったかで確認',
    },
    '告示第2条の「少なくとも30日前」を暦日で比べます。予告が実際に伝わった日を使います。',
  ),
  termEnd: date('今回の有期労働契約の満了日', '今回の契約の最終日です。'),
  termTold: date(
    '雇止めの予告が届いた日',
    '会社が発送した日とは限りません。実際に予告があった日で比べます。',
  ),
  termLead: integer(
    '満了日の何日前に伝わったか',
    '日前',
    0,
    3660,
    '満了日当日は0日です。日付で確認する方法もあります。',
  ),
}
type NoticeKey = keyof typeof noticeFields
const timing: NoticeKey[] = ['termMode', 'termEnd', 'termTold', 'termLead']
export function noticeUnused(f: TermBase & { termScene?: string; termMode?: string }): NoticeKey[] {
  if (f.termScene && f.termScene !== 'end') return [...baseKeys, ...timing]
  const skip: NoticeKey[] = hiddenBase(f)
  if (checkThreshold(f) === 'excluded' || checkThreshold(f) === 'review') return [...skip, ...timing]
  if (!f.termMode) return skip
  if (f.termMode !== 'dates') skip.push('termTold')
  if (f.termMode !== 'deadline' && f.termMode !== 'dates') skip.push('termEnd')
  if (f.termMode !== 'days') skip.push('termLead')
  return skip
}
const termNotice = conditionalRule({
  id: 'termnotice',
  area,
  primary: basis,
  name: '雇止めの予告と30日前の期限',
  question: '契約社員を雇止めする場合は何日前までに予告が必要？',
  scope: ordinary + '厚生労働省告示第357号第2条の予告の対象と暦日の目安です。' + termNotes.boundary,
  reading: [...reading, termSources.qanda],
  fields: noticeFields,
  inactive: noticeUnused,
  inputRefs: () => [basis, direction, early, renewal],
  run(f, step) {
    const err = stale(f, noticeUnused(f))
    if (err) return err
    if (f.termScene !== 'end') return different(step, f.termScene)
    const out = threshold(f, step)
    if (out) return out
    step('予告の時期', termNotes.date, basis)
    const values: Facts = { noticeRequired: 1, noticeDays: 30 }
    if (f.termMode === 'rule')
      return result('met', '満了日の少なくとも30日前までに予告が必要です', termNotes.boundary, values)
    let days = f.termLead
    if (f.termEnd) {
      if (
        !civilRange(f.termEnd) ||
        f.termEnd < '2024-05-01' ||
        (f.termTold && (!civilRange(f.termTold) || f.termTold < '2024-04-01'))
      ) {
        const note =
          '満了日は2024年5月1日から2200年末、予告日は2024年4月1日以降の範囲で、基準日の規定が続くものとして比べます。範囲外はその時点の基準を確認してください。'
        step('日付の範囲', note, basis)
        return review(note)
      }
      const deadline = dayAfter(f.termEnd, -30)
      values.termDeadline = deadline
      step(
        '満了日から数える',
        f.termEnd + 'の30日前は' + deadline + 'です。土日祝日を含む暦日で計算した目安です。',
        basis,
      )
      if (f.termMode === 'deadline')
        return result('calculated', deadline + 'までが予告の目安です', termNotes.boundary, values)
      if (f.termTold) {
        days = (Date.parse(f.termEnd) - Date.parse(f.termTold)) / 86400000
        if (days < 0) {
          const note =
            '満了後の連絡です。予告日かどうか、更新の意思や勤務が続いているかも個別に確認してください。'
          step('満了後の連絡', note, basis, renewal)
          return review(note)
        }
      }
    }
    if (days === undefined) return review('予告日と満了日の関係を確認してください。')
    const enough = days >= 30
    step(
      '30日前との比較',
      (f.termTold ? f.termTold + 'に予告。' : '') +
        '満了日の' +
        days +
        '日前で、' +
        (enough ? '少なくとも30日前です。' : '30日前に届きません。'),
      basis,
    )
    return result(
      enough ? 'met' : 'unmet',
      enough ? '予告は30日前の基準を満たします' : '予告は30日前の基準に届きません',
      termNotes.boundary + '不足日数を解雇予告手当の額に換算しません。',
      { ...values, actualLead: days, daysShort: Math.max(0, 30 - days) },
    )
  },
})
const proofFields = {
  letterStage: choice(
    '雇止めの理由を知りたい時点',
    {
      told: '会社から満了での雇止めの予告を受けた',
      ended: 'すでに満了して更新されなかった',
      pending: 'まだ予告や雇止めがない',
      early: '契約の途中で解雇された',
      other: 'そのほか・状況が分からない',
    },
    ordinary,
  ),
  ...thresholdFields,
  letterAsked: choice(
    '雇止めの理由を書いた証明書の請求',
    { yes: '請求済み', no: 'これから請求したい', unsure: '請求できているか不明' },
    '退職証明書や離職票とは分けて確認します。',
  ),
}
type ProofKey = keyof typeof proofFields
export function proofUnused(f: TermBase & { letterStage?: string }): ProofKey[] {
  if (f.letterStage && f.letterStage !== 'told' && f.letterStage !== 'ended')
    return [...baseKeys, 'letterAsked']
  const skip: ProofKey[] = hiddenBase(f)
  if (['excluded', 'review'].includes(checkThreshold(f))) skip.push('letterAsked')
  return skip
}
const termLetter = conditionalRule({
  id: 'termletter',
  area,
  primary: basis,
  name: '雇止めの理由証明書',
  question: '有期契約を雇止めされた。満了後に理由の証明書を請求したら、いつもらえる？',
  scope:
    ordinary +
    '厚生労働省告示第357号第3条について、予告後・不更新後の理由証明を扱います。離職票、退職証明書、解雇理由証明書は別です。',
  reading: [...reading, termSources.qanda],
  fields: proofFields,
  inactive: proofUnused,
  inputRefs: () => [basis, direction, 'labor.22.1', 'labor.22.2'],
  run(f, step) {
    const err = stale(f, proofUnused(f))
    if (err) return err
    if (f.letterStage === 'pending') {
      const note =
        '予告を受けた後または実際に不更新となった後の理由証明を扱います。個別の状況と会社の意向を確認してください。'
      step('請求の時期', note, basis)
      return review(note)
    }
    if (f.letterStage === 'early') {
      const note = '期間途中の解雇は別です。解雇理由や退職時の証明について確認してください。'
      step('解雇の証明と区別', note, early, 'labor.22.1', 'labor.22.2')
      return review(note)
    }
    if (f.letterStage === 'other') return different(step)
    const out = threshold(f, step)
    if (out?.status === 'unmet')
      return result(
        'unmet',
        '告示第3条の理由証明の対象に含まれません',
        'この告示に限った判定です。退職時の証明や雇止めの有効性は別に確認してください。',
        { letterScope: 0 },
      )
    if (out) return out
    const after = f.letterStage === 'ended'
    step(
      after ? '告示第3条第2項' : '告示第3条第1項',
      (after ? '更新されなかった後' : '予告を受けた後') +
        'に理由証明書を求める場合です。請求があると使用者は遅滞なく交付する必要があります。',
      basis,
    )
    step('証明する内容', termNotes.evidence + '退職時の一般の証明とは区別します。', basis, 'labor.22.1')
    if (f.letterAsked === 'unsure')
      return review('雇止めの理由について証明書の交付を請求したかを確認してください。')
    const requested = f.letterAsked === 'yes'
    return result(
      'met',
      requested ? '使用者は遅滞なく交付する必要があります' : '雇止めの理由証明書を請求できます',
      termNotes.evidence + '一律の日数は定められていません。',
      { letterScope: 1, requested: +requested, articlePart: after ? 2 : 1 },
    )
  },
})

const capFields = {
  capKind: choice(
    'どの上限ですか',
    {
      count: '契約を更新できる回数',
      span: '有期労働契約の通算期間',
      single: '1回の契約の長さ',
      other: 'そのほか・不明',
    },
    ordinary,
  ),
  capChange: choice(
    '上限を決めた時期と変更内容',
    {
      set: '契約後、変更・更新時に初めて設ける',
      lower: '契約後、変更・更新時に引き下げる',
      same: 'そのまま、延長または撤廃',
      initial: '初めての契約締結時に決める',
      other: '時期や変更内容が不明',
    },
    '上限の明示と、上限を初めて設けたり短くしたりする理由の説明を区別します。',
  ),
}
export function capUnused(f: { capKind?: string }): 'capChange'[] {
  return f.capKind === 'single' || f.capKind === 'other' ? ['capChange'] : []
}
const termCap = conditionalRule({
  id: 'termcap',
  area,
  primary: basis,
  name: '更新上限を新設・短縮する理由の説明',
  question: '契約社員の更新回数に後から上限を設けるとき、理由を説明する義務は？',
  scope:
    ordinary +
    '告示第357号第1条について、更新の上限を新設・引下げする理由の事前説明を確認します。変更の効力や不利益変更の可否は判断しません。',
  reading: [...reading, termSources.rules],
  fields: capFields,
  inactive: capUnused,
  inputRefs: () => [basis, info, conditions],
  run(f, step) {
    const err = stale(f, capUnused(f))
    if (err) return err
    if (f.capKind === 'other' || f.capKind === 'single') {
      const note =
        f.capKind === 'single'
          ? '1回の契約期間の上限には別の定めと例外があります。更新回数や通算期間の上限とは区別します。'
          : '契約書の上限が、更新回数・通算期間のどちらについてのものか確認してください。'
      step('上限の意味', note, 'labor.14.1', basis)
      return review(note)
    }
    step(
      '更新条件の明示',
      '満了後に更新する場合がある有期契約を締結するときは、更新の基準を明示します。通算契約期間や更新回数に上限を定めていれば、その上限も含みます。',
      info,
      conditions,
    )
    const note =
      '契約締結後の変更・更新の際、上限を新設または引き下げる場合は、あらかじめその理由を労働者に説明する必要があります。'
    step('告示第1条の事前説明', note, basis, direction)
    if (f.capChange === 'other')
      return review('最初の契約からあった上限か、後で追加・短縮されたかを確認してください。')
    const required = f.capChange === 'set' || f.capChange === 'lower'
    return result(
      required ? 'met' : 'unmet',
      required ? '変更前に理由の説明が必要です' : '新設・短縮の事前説明の対象外です',
      (required ? note : '初回の契約や、上限を新設も短縮もしない場合です。更新基準の明示は別に確認します。') +
        'これだけで上限の有効性は決まりません。',
      { capReason: +required },
    )
  },
})
const extendFields = {
  extendPlan: choice(
    '会社が有期契約を更新しようとしていますか',
    { yes: '更新の予定がある', no: '今回は更新しない', other: '未定・そのほか' },
    ordinary,
  ),
  termCount,
  termService: choice(
    'これまでの継続勤務',
    { over: '1年を超える', year: '1年ちょうど', under: '1年未満', unsure: '分からない' },
    'まだ始まっていない次の契約の期間は足しません。',
  ),
}
export function extendUnused(f: {
  extendPlan?: string
  termCount?: string
}): ('termCount' | 'termService')[] {
  if (f.extendPlan && f.extendPlan !== 'yes') return ['termCount', 'termService']
  return f.termCount === 'zero' ? ['termService'] : []
}
const termLong = conditionalRule({
  id: 'termlong',
  area,
  primary: basis,
  name: '更新する契約期間を長くする配慮',
  question: '有期契約を更新するときは、次の契約をできるだけ長くする努力義務がある？',
  scope:
    ordinary +
    '厚生労働省告示第357号第4条の努力義務の対象だけを確認します。希望する期間で契約できる保証はありません。',
  reading,
  fields: extendFields,
  inactive: extendUnused,
  inputRefs: () => [basis, direction, 'contract.17.2'],
  run(f, step) {
    const err = stale(f, extendUnused(f))
    if (err) return err
    const limit = '更新の確約や特定の契約期間の保証ではありません。'
    step(
      '告示第4条の条件',
      '更新を予定している場合で、すでに1回以上更新し、かつ継続勤務が1年を超えているかを確認します。',
      basis,
      direction,
    )
    if (f.extendPlan === 'other') return review('今回更新する予定かを確認してください。')
    step(
      '短い契約の反復への配慮',
      '使用者には、雇用の目的に照らし必要以上に短い期間で繰り返し更新しないよう配慮する義務もあります。',
      'contract.17.2',
    )
    if (
      f.extendPlan === 'no' ||
      f.termCount === 'zero' ||
      f.termService === 'year' ||
      f.termService === 'under'
    )
      return result(
        'unmet',
        '告示第4条の努力義務の対象外です',
        '更新予定、すでに行った更新、継続勤務期間のどれかの条件に届きません。' + limit,
        { longer: 0 },
      )
    if (f.termCount === 'unsure' || f.termService === 'unsure')
      return review('すでに更新した回数と同じ使用者での継続勤務が1年を超えたかを確認してください。')
    return result(
      'met',
      '契約期間をできる限り長くする努力義務があります',
      '契約の実態や本人の希望に応じて判断します。' + limit,
      { longer: 1 },
    )
  },
})

const renewFields = {
  renewFocus: choice(
    '何を確認しますか',
    {
      guide: '雇止めと更新の原則を確認する',
      apply: '満了時の雇止めを前提に要件を確認する',
      early: '期間途中の解雇',
      other: '例外がある・契約が不明',
    },
    ordinary + '法的な評価が済んでいない項目は「分からない」を選んでください。',
  ),
  renewOffer: choice(
    '働き続けたい意思を伝えた時期',
    {
      by: '満了日までに更新を申し込んだ',
      after: '満了後遅滞なく次の契約を申し込んだと確認済み',
      planned: '満了前で、これから伝える',
      unknown: '伝えていない・申込みや時期が分からない',
    },
    '決まった書式の有無だけで判断しません。会社への異議など、更新したい意思を伝えた事実も確認してください。',
  ),
  renewGround: choice(
    'これまでの契約や更新期待についての法的評価',
    {
      equal: '反復更新され、不更新が無期契約の解雇と同視できる',
      expect: '満了時に更新を期待する合理的な理由がある',
      both: '両方に該当する',
      neither: 'どちらにも当たらないと確認済み',
      unknown: 'まだ評価できない・分からない',
    },
    '契約の回数や更新の上限だけで決まりません。実態、上司の説明、更新手続などの個別評価が必要です。',
  ),
  renewRefusal: choice(
    '使用者による拒絶への法的評価',
    {
      unjustified: '客観的に合理的な理由を欠き、社会通念上も相当と認められない',
      outside: '上の要件を満たさないと確認済み',
      unknown: '会社の事情が不明・まだ評価できない',
    },
    '会社が理由を述べたことだけでは決まりません。評価が未確定なら個別確認に進んでください。',
  ),
}
type RenewKey = keyof typeof renewFields
export function renewUnused(f: {
  renewFocus?: string
  renewOffer?: string
  renewGround?: string
}): RenewKey[] {
  if (f.renewFocus && f.renewFocus !== 'apply') return ['renewOffer', 'renewGround', 'renewRefusal']
  if (f.renewOffer === 'planned' || f.renewOffer === 'unknown') return ['renewGround', 'renewRefusal']
  if (f.renewGround === 'neither' || f.renewGround === 'unknown') return ['renewRefusal']
  return []
}
const termRenew = conditionalRule({
  id: 'termrenew',
  area,
  primary: renewal,
  name: '雇止めと更新申込みの扱い',
  question: '会社に契約を更新しないと言われた。更新を期待した理由があれば雇止めは無効になる？',
  scope:
    ordinary +
    '労働契約法19条の要件を整理します。法的評価が確定したと仮定した条件付きの結果で、個別の雇止めの有効性や無期転換を決めません。',
  reading: [termSources.circular, termSources.cases, termSources.contrast, termSources.qanda],
  fields: renewFields,
  inactive: renewUnused,
  inputRefs: () => [renewal, early, indefinite],
  run(f, step) {
    const err = stale(f, renewUnused(f))
    if (err) return err
    if (f.renewFocus === 'early' || f.renewFocus === 'other') return different(step, f.renewFocus)
    step(
      '申込み',
      '満了日までの更新の申込み、または満了後遅滞のない新たな有期契約の申込みが必要です。書面の有無だけで決めません。',
      renewal,
    )
    const conditions =
      '反復更新されて実質的に無期契約の解雇と同視できる場合か、満了時に更新を期待する合理的な理由がある場合です。'
    const effect =
      '拒絶に客観的に合理的な理由がなく社会通念上相当とも認められないときは、従前と同じ労働条件で申込みを承諾したものとみなされます。'
    step('第19条の2つの入口', conditions, renewal)
    step('拒絶の評価と効果', effect, renewal)
    step('無期転換との区別', termNotes.conversion, renewal, indefinite)
    if (f.renewFocus === 'guide')
      return result(
        'calculated',
        '更新回数だけで雇止めの可否は決まりません',
        termNotes.objection + termNotes.conversion,
        { renewOutline: 1 },
      )
    if (f.renewOffer === 'planned' || f.renewOffer === 'unknown')
      return review(termNotes.objection + '満了後の「遅滞なく」に固定の日数を当てはめません。')
    if (f.renewGround === 'unknown' || f.renewRefusal === 'unknown')
      return review(termNotes.keep + termNotes.objection)
    const caution =
      '入力した評価を前提にした第19条についての整理です。ほかの保護や個別の結論は別に確認してください。'
    if (f.renewGround === 'neither' || f.renewRefusal === 'outside')
      return result('unmet', '第19条のみなし承諾の条件に届きません', caution, { renewDeemed: 0 })
    return result(
      'met',
      '入力した前提では、従前と同じ労働条件でみなし承諾となります',
      caution + termNotes.conversion,
      { renewDeemed: 1 },
    )
  },
})
export const termRules = [termNotice, termLetter, termCap, termLong, termRenew]
export const termIds = new Set(termRules.map((r) => r.id))
