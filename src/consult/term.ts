import type { Facts, Rule } from '../engine.ts'
import { termIds } from '../rules/term.ts'
import { datedFacts, normalizeDates } from './dates.ts'
const unsure = ['わからない', '不明', '判断できない']
const count = {
  zero: ['まだ更新していない', '0回', '更新なし', '初回の契約'],
  one: ['1回', '一度', '一回', '1回更新'],
  two: ['2回', '二回', '2回更新'],
  many: ['3回', '3回以上', '三回', '3回更新', '何度も更新して3回以上'],
  unsure,
}
const service = {
  over: ['1年超', '1年を超えた', '1年1日', '1年半', '2年'],
  year: ['1年ちょうど', 'ちょうど1年', '満1年'],
  under: ['1年未満', '半年', '6か月', '11か月'],
  unsure,
}
const prior = {
  yes: ['最初から最後の契約', '更新なしと明示済み', 'あらかじめ不更新と明示'],
  no: ['明示なし', '明示されていない', '事前の明示なし'],
  unsure,
}
export const fixedReplies: Record<string, Record<string, string[]>> = {
  'termnotice.termScene': {
    end: ['会社による雇止め', '雇い止め', '契約満了で雇止め', '満了で更新拒否'],
    early: ['途中解雇', '期間途中の解雇', '契約の途中'],
    self: ['自分から断った', '自己都合', '本人が希望しない'],
    other: unsure,
  },
  'termnotice.termPrior': prior,
  'termnotice.termCount': count,
  'termnotice.termService': service,
  'termnotice.termMode': {
    rule: ['何日前', '対象だけ', '対象か', '何日前か知りたい'],
    days: ['日数', '日数で', '何日前だったか'],
    dates: ['日付で比較', '実際の日付', '日付を入力'],
    deadline: ['いつまで', '期限', '満了日から計算'],
  },
  'termletter.letterStage': {
    told: ['予告後', '予告された', '満了前に通知された'],
    ended: ['満了後', '雇止め後', 'もう契約は終わった'],
    pending: ['予告前', 'まだ通知がない'],
    early: ['解雇', '期間途中の解雇'],
    other: unsure,
  },
  'termletter.termPrior': prior,
  'termletter.termCount': count,
  'termletter.termService': service,
  'termletter.letterAsked': {
    yes: ['請求した', '請求済', '依頼済み'],
    no: ['まだ', '未請求', '請求前', 'これから'],
    unsure,
  },
  'termcap.capKind': {
    count: ['更新回数', '回数', '回数の上限'],
    span: ['通算期間', '合計の雇用期間', '通算契約期間'],
    single: ['1回の期間', '単発の長さ', '1回分'],
    other: unsure,
  },
  'termcap.capChange': {
    set: ['新設', '途中で新設', '後から設定'],
    lower: ['短縮', '引き下げ', '減らした'],
    same: ['変更なし', '撤廃', '延長', '維持'],
    initial: ['当初から', '最初の契約から'],
    other: unsure,
  },
  'termlong.extendPlan': { yes: ['更新する', '更新予定'], no: ['更新しない', '予定なし'], other: unsure },
  'termlong.termCount': count,
  'termlong.termService': service,
  'termrenew.renewFocus': {
    guide: ['概要', '原則', '一般論'],
    apply: ['個別の条件', '自分の場合', '満了時'],
    early: ['途中で解雇', '中途解雇'],
    other: unsure,
  },
  'termrenew.renewOffer': {
    by: ['満了前に申し込んだ', '満了日に更新を申し込んだ'],
    after: ['満了後遅滞なく申し込んだ'],
    planned: ['これから', 'まだ満了前'],
    unknown: unsure,
  },
  'termrenew.renewGround': {
    equal: ['解雇と実質同視', '1号に該当'],
    expect: ['合理的な期待あり', '2号に該当'],
    both: ['両方に該当'],
    neither: ['どちらにも該当しないと確認済み'],
    unknown: unsure,
  },
  'termrenew.renewRefusal': {
    unjustified: ['客観的に合理的な理由を欠き社会通念上も相当でない'],
    outside: ['拒絶の要件を満たさないと確認済み'],
    unknown: unsure,
  },
}

// Only explicit descriptions of this relationship. An assumption about the
// employer's refusal or a reasonable expectation must never come from the router.
const unrelated =
  /別の(?:人|会社|契約)|同僚|前職|別件|他社|[AB甲乙]社|二人|2人|夫(?:は|が)|妻(?:は|が)|公務員|自治体職員|会計年度任用|国家公務|市役所|役場|派遣(?:先|契約)|業務委託|賃貸|外国の|船員|家事使用人|本人が断|自分から(?:更新しない|辞め)/
const uncertain =
  /ではなく|でなく|(?:じゃ|では)ない|あるいは|もしくは|または|又は|かもしれ|前後|くらい|ぐらい|たぶん|おそらく|確かで|か不明|分からず|ごろ|(?<!契)約\d|とは言っていな|とは限らな|と仮定|は例です|あくまで例|ですかね|のつもり|(?:なく|後で)なった|撤回|取り消/
function previous(q: string, f: Facts, prior: boolean) {
  if (prior) {
    const explicit =
      /(?:初めから|あらかじめ|事前に|もともと|当初から).{0,14}(?:更新しない|不更新|更新なし|最終契約).{0,6}明示(?:済|された|あり|されていた)(?!がな)/
    const none =
      /(?:更新しない|不更新|更新なし)(?:旨|こと|と|の|という){0,3}(?:事前の|あらかじめの)?明示(?:は|が)?(?:なし|無[しい]|なかった|ない)(?!と)|(?:不更新|更新しない).{0,5}明示されていなかった/
    if (none.test(q) && !explicit.test(q)) f.termPrior = 'no'
    if (explicit.test(q) && !none.test(q)) {
      f.termPrior = 'yes'
      return
    }
  }
  const matches = [
    ...q.matchAll(
      /(?:更新(?:回数)?(?:は|を|が|:)?([0-9一二三四五六七八九十]+)回(?:以上)?(?!目|未満|以下|まで|予定|が上限|に制限|に短縮|でき)|(?<![.\d第約/〜~\-])([0-9一二三四五六七八九十]+)回(?:以上)?(?:契約を?)?更新(?:済み?|した|して|し|後|。|、|で|$|と|の有期|を終え))/g,
    ),
  ]
  if (
    !/上限|最大|予定の回数|何回|回(?:から|か|や|と)\d|(?:\d|[一二三])回(?:の)?(?:予定|更新(?:予定|でき|できます|する予定|のつもり|の上限|まで))|\d+回目|\d[~〜\-・.]\d/.test(
      q,
    ) &&
    matches.length === 1
  ) {
    const m = matches[0],
      raw = m[1] ?? m[2]
    const n = /^\d+$/.test(raw) ? Number(raw) : '〇一二三四五六七八九十'.indexOf(raw)
    if ((n >= 3 || !/以上/.test(m[0])) && n >= 0 && n < 1000)
      f.termCount = n === 0 ? 'zero' : n === 1 ? 'one' : n === 2 ? 'two' : 'many'
  }
  if (/初回(?:の)?(?:有期)?契約|まだ更新していない|最初の契約で未更新/.test(q) && !matches.length)
    f.termCount = 'zero'
  if (prior && f.termCount === 'many') return
  const spans = [
    ...q.matchAll(
      /(?:同じ会社で|継続勤務|勤続(?:期間)?|継続して)(?:は|が|:)?(\d{1,2}年(?:を超え|超|ちょうど|未満|半|\d{1,2}(?:か|ヶ|カ)月|\d{1,3}日)?|\d{1,3}(?:か|ヶ|カ)月|半年)(?![\d未超以半~〜.年月]|(?:か|ヶ|カ)月|目|近く|弱|程度|足らず|前)/g,
    ),
  ]
  if (
    spans.length !== 1 ||
    /通算|空白|中断|退職して|年を超え(?:ない|ず)|来年|予定.{0,5}年|(?:年|月)(?:の)?予定|(?:年|月)(?:から|や|と|か)(?:[0-9一二三四五六七八九]|半年)|勤続.{0,15}年[やかと]\d/.test(
      q,
    )
  )
    return
  const raw = spans[0][1]
  if (raw === '半年' || (raw.endsWith('年未満') && raw === '1年未満')) f.termService = 'under'
  else if (raw.includes('年')) {
    const y = parseInt(raw)
    if (
      (y === 1 && /超|半|[1-9](?:か|ヶ|カ)月|年[1-9]\d{0,2}日/.test(raw)) ||
      (y > 1 && !raw.includes('未満'))
    )
      f.termService = 'over'
    else if (/^1年(?:ちょうど)?$/.test(raw)) f.termService = 'year'
  } else if (parseInt(raw) > 0)
    f.termService = parseInt(raw) === 12 ? 'year' : parseInt(raw) > 12 ? 'over' : 'under'
}

function inferNotice(rule: Rule, q: string, today: string, f: Facts) {
  if (/(?:期間|契約)(?:の)?途中|満了前に解雇|中途解雇/.test(q)) {
    f.termScene = 'early'
    return
  }
  if (/自分から断った|自己都合で更新しない/.test(q)) {
    f.termScene = 'self'
    return
  }
  if (/雇い?止め|やといどめ|雇い?どめ|会社が.{0,8}(?:契約を)?更新しない|会社から.{0,9}更新拒否/.test(q))
    f.termScene = 'end'
  previous(q, f, true)
  const skip = rule.inactive?.(f) ?? []
  if (skip.includes('termMode')) return
  const dates = /発送|送った|送付|郵送|投函|消印|出した|発信|届いてない|受け取っていな/.test(q)
    ? {}
    : datedFacts(rule, q, today)
  const lead = q.match(
    /(?:満了日の何日前に伝わったかは|満了(?:日)?の|予告(?:は|が)|通知(?:は|が))?(?<![\d.,/~〜+\-])([0-9]{1,4})日前(?:です|でした|[、。?!]|$|に(?:会社から)?(?:雇い?止め(?:(?:の|を))?)?(?:予告|通知|通告|告げ|言わ|された)|の(?:予告|通知)|だった)/,
  )
  if (
    lead &&
    Object.keys(dates).length === 0 &&
    (q.match(/\d+日前/g) ?? []).length === 1 &&
    !/\d+日前(?:に)?(?:予告|通知)(?:しな|は必要|する必要|すべき|が必要|する義務|する予定|が義務)|以上|以内|法律上|義務|原則|\d+日前(?:の|に)予告がない|\d+(?:年\d+月|月|[-/])\d+/.test(
      q,
    )
  ) {
    f.termMode = 'days'
    f.termLead = Number(lead[1])
  } else if (Object.keys(dates).length) {
    Object.assign(f, dates)
    f.termMode =
      dates.termTold || /比較|間に合|遅い|通知した|予告された|予告した/.test(q) ? 'dates' : 'deadline'
  } else if (/予告の?期限|いつまで|満了日から|予告日を計算/.test(q)) f.termMode = 'deadline'
  else if (/何日前|予告の?対象|予告(?:は|が)?必要/.test(q) && !/日付|通知された|予告された/.test(q))
    f.termMode = 'rule'
}
export function fixedFacts(rule: Rule, text: string, today: string): Facts | undefined {
  if (!termIds.has(rule.id)) return
  const q = normalizeDates(text.normalize('NFKC').replace(/\s/g, ''))
  const f: Facts = {}
  if (
    !q ||
    unrelated.test(q) ||
    uncertain.test(q) ||
    (/[^\d]日前.*\d+日前/.test(q) && !q.startsWith('満了日の何日前に伝わったか'))
  )
    return f
  if (rule.id === 'termnotice') inferNotice(rule, q, today, f)
  if (rule.id === 'termletter') {
    if (/中途解雇|契約途中で解雇/.test(q)) return { letterStage: 'early' }
    if (/まだ(?:予告|通知)(?:されていない|がない)/.test(q)) return { letterStage: 'pending' }
    if (/雇い?止め後|雇い?止めされた|満了(?:日)?(?:の)?後|更新されなかった|既に満了/.test(q))
      f.letterStage = 'ended'
    else if (/(?:予告|通知)(?:を)?(?:受け|された|後)|満了前に.{0,6}(?:告げられ|通知)/.test(q))
      f.letterStage = 'told'
    previous(q, f, true)
    if (!rule.inactive?.(f)?.includes('letterAsked')) {
      if (/(?:証明書|理由書)(?:の交付)?(?:を|も)?請求(?:した(?!い)|しまし|済)/.test(q)) f.letterAsked = 'yes'
      else if (/(?:証明書|理由書)を?(?:これから)?請求したい|まだ請求していない/.test(q)) f.letterAsked = 'no'
    }
  }
  if (rule.id === 'termcap') {
    const a = /更新回数|回数の上限/.test(q),
      b = /通算(?:契約|雇用)?期間/.test(q)
    if (a !== b) f.capKind = a ? 'count' : 'span'
    const changes = [
      ['set', /新設|初めて設け|後から設定/],
      ['lower', /短縮|引き下げ|減らし/],
      ['initial', /当初から|最初の契約から/],
      ['same', /延長|変えず|撤廃/],
    ] as const
    const match = changes.filter(([, re]) => re.test(q))
    if (match.length === 1 && !/しない|しなかった|せず|引き下げない|しなく/.test(q)) f.capChange = match[0][0]
  }
  if (rule.id === 'termlong') {
    if (/次も更新|今回(?:も|は)更新する|次の更新が決ま/.test(q)) f.extendPlan = 'yes'
    else if (/今回(?:は)?更新しない/.test(q)) return { extendPlan: 'no' }
    previous(q, f, false)
  }
  if (rule.id === 'termrenew') {
    if (
      /法理とは|原則|仕組み|要件|条件を知|みなし承諾の条件/.test(q) &&
      !/自分|私|申し込んだ|断られ|雇い?止めされた/.test(q)
    )
      f.renewFocus = 'guide'
    else if (/満了(?:日)?(?:まで|の前|前)に更新を申し?込(?:んだ|みました)/.test(q)) {
      f.renewFocus = 'apply'
      f.renewOffer = 'by'
    }
  }
  for (const k of rule.inactive?.(f) ?? []) delete f[k]
  return f
}
