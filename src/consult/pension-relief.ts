import type { Facts } from '../engine.ts'
import { pensionReliefIds } from '../router/pension-relief.ts'
import { calendar } from './dates.ts'
import { smallNumbers } from './numbers.ts'
import { lossFacts } from './nhi-loss.ts'

const schemes = {
  regular: [
    '免除',
    '申請免除',
    '失業特例免除',
    '免除・納付猶予',
    '納付猶予',
    '一般',
    '学生以外',
    '学生ではない',
  ],
  study: ['学生', '学生納付特例', '学特', '学生です', '学生納付猶予'],
  other: ['不明', '分からない', 'わからない', 'どちらか不明'],
}
export const reliefReplies: Record<string, Record<string, string[]>> = {
  'penwindow.reliefScheme': schemes,
  'penyear.reliefScheme': schemes,
  'penrelief.reliefClass': {
    first: [
      '第1号で学生以外の未納分',
      '学生ではなく第1号で未納',
      '学生以外の第1号で未納',
      '第1号で非学生、未納',
    ],
    study: ['第1号の学生で未納', '在学中の第1号で未納', '未納の第1号で対象校の学生'],
    voluntary: ['任意加入', '任意加入中', '任意加入の期間'],
    paid: ['納付済み', 'もう納めた', 'もう払った', '納付済', 'すでに納付した'],
    employee: ['第2号のみ', '第3号のみ', '厚生年金のみ', '2号のみ', '3号のみ'],
    other: ['不明', '分からない', 'わからない', '法定免除', '産前産後', 'わからないです'],
  },
  'penrelief.reliefAge': {
    young: ['20代'],
    middle: ['30代', '40代'],
    senior: ['50代'],
    other: ['わからない', '不明', '確認中', '分からない'],
  },
  'penrelief.reliefFamily': {
    solo: [
      '独身で自分が世帯主',
      '配偶者なしで自分が世帯主',
      '本人が世帯主で配偶者なし',
      '配偶者なし、本人が世帯主',
    ],
    head: ['独身で親が世帯主', '配偶者なしで親が世帯主', '未婚で父が世帯主', '独身で母が世帯主'],
    pair: ['配偶者が世帯主', '夫が世帯主', '妻が世帯主', '既婚で自分が世帯主', '配偶者ありで自分が世帯主'],
    three: ['既婚で親が世帯主', '配偶者ありで親が世帯主', '結婚していて親が世帯主'],
    other: ['不明', '分からない', 'わからない', '確認中', '離婚した', '別居中'],
  },
  'penrelief.reliefJob': {
    job: [
      '離職票',
      '離職票だけ',
      '離職票がある',
      '離職票あり',
      '離職票を持っている',
      '受給資格者証',
      '雇用保険受給資格者証',
      '受給資格通知',
      '雇用保険被保険者離職票',
    ],
    pending: [
      'まだない',
      'まだ届かない',
      'まだ届いていない',
      '申請中',
      '離職票待ち',
      '確認中',
      '会社に依頼中',
    ],
    usual: ['特例を使わない', '失業していない', '失業はない', '通常の申請', '失業なし'],
    other: ['配偶者の失業', '本人以外', '家族の失業', '不明', 'わからない', '分からない'],
  },
}

const unsafe =
  /訂正|取り消|取消|かもしれ|予定|たぶん|多分|おそらく|[二2]人|と仮定|ではなく|じゃなく|比較|未確認|誤り|未確定|別件|前回|以前の|再離職|再び退職|再退職|再就職|二度目|配偶者が退職|家族が退職|親の退職|妻[がの]|夫[がの]|父[がの]|母[がの]|夫婦|自分と|相談された|会社の従業員|友人|同僚|兄弟|娘|息子|子供|子ども|他人|他の人/
const personal =
  /国民年金基金|個人年金|厚生年金の免除|保険料控除|法定免除|産前産後|遺族年金|免除はいら|免除ではな/
function monthFact(s: string): Facts {
  // Only an explicit premium month. A date of separation, payment, receipt
  // or an income year cannot identify the month for which relief is sought.
  const q = smallNumbers(s)
  if (
    /厚生年金|国民年金基金|老齢年金|企業年金|個人年金|別で|児童手当|納付書の発行|保険料を支払|申請月|郵送した月|年金を受け取|年金振込|給与の支払|給与明細|基本手当|家賃|住民税|源泉徴収|所得税|(?:国保|給料|給与|年金受給)(?:料|の保険料)?(?:の|は|が)?(?:令和)?\d+年/.test(
      q,
    )
  )
    return {}
  const all = [...q.matchAll(/(?<!\d)((?:令和(?:\d{1,2}|元)|\d{4})年\d{1,2}月)分/g)]
  if (all.length !== 1) return {}
  const m = all[0],
    a = q.slice(0, m.index),
    b = q.slice(m.index + m[0].length)
  if (/^(?:以前|以降|から|まで|を除く|前後|ではな|じゃな|[~〜～-]|(?:と|や|か|、)(?:\d|令和))/.test(b))
    return {}
  const rest = (a + ' ' + b).replace(/(?:\d{4}|令和\d+)年\d{1,2}月\d{1,2}日(?:に|で)?(?:離職|退職)/g, '')
  if (/\d{1,2}月|[~〜～]|(?:今|先|来)月分|前年同月|毎月分|年分の年金/.test(rest)) return {}
  if (/^(?:の|は|が)?(?:国保|健康保険料|給与|給料|手当|税金)/.test(b)) return {}
  const d = calendar(m[1] + '1日', '')
  return d ? { coveredDay: d } : {}
}
export function reliefFacts(id: string, input: string): Facts | undefined {
  if (!pensionReliefIds.has(id)) return
  const raw = input.normalize('NFKC')
  if (/\d\s+\d/.test(raw)) return {}
  const q = raw.replace(/\s/g, '')
  if (unsafe.test(q) || personal.test(q)) return {}
  if (id === 'penlimit') return monthFact(q)
  const study = /学生納付特例|学生納付猶予|学納特例|学特の/.test(q)
  const ordinary =
    (/学生以外|非学生/.test(q) && /免除|納付猶予/.test(q)) ||
    /申請免除|(?<!学生)納付猶予|失業(?:特例)?免除|国民年金(?:保険料)?(?:の|を|は)?(?:失業(?:の|による)?)?(?:特例)?免除|免除申請/.test(
      q,
    )
  if (id === 'penrelief') {
    const facts: Facts = {}
    const paid = /すでに納付済み|既に納付済み|すでに払った|納付済みの月/.test(q)
    const voluntary = /任意加入(?:中|している|の期間|中です)/.test(q)
    const employee = /月は第[23二三]号のみ/.test(q)
    const unpaid = /未納分|未納付|未納の月|まだ払っていない|保険料は未納/.test(q)
    if (
      !/の場合|たら|なら|に変更|をやめ|支払い済みか|かどうか|ではない|ではありません|でない|違う|いない場合|仮に/.test(
        q,
      ) &&
      [paid, voluntary, employee, unpaid].filter(Boolean).length === 1
    ) {
      if (paid) facts.reliefClass = 'paid'
      if (voluntary) facts.reliefClass = 'voluntary'
      if (employee) facts.reliefClass = 'employee'
      if (unpaid && /第[1一]号/.test(q)) {
        if (/学生以外|非学生/.test(q)) facts.reliefClass = 'first'
        if (/対象校に在学|学生納付特例の対象校/.test(q)) facts.reliefClass = 'study'
      }
    }
    if (facts.reliefClass === 'first') {
      const a = /(?:月末|月の末日)(?:時点)?(?:の年齢)?(?:は|で)?(\d{2})歳(?:です)?[、。]/.exec(q)
      if (a && q.match(/\d+歳/g)?.length === 1) facts.reliefAge = reliefBand(Number(a[1]))
    }
    if (
      (!facts.reliefClass || ['first', 'study'].includes(String(facts.reliefClass))) &&
      !/離職票(?:が|は)?(?:届か|ない|未|なかっ|不明|あれば)|未交付|紛失|以前|もしか|まだ|だと|なし|がない/.test(
        q,
      )
    ) {
      if (
        /(?:離職票|受給資格者証|受給資格通知)(?:は|が|を)?(?:あります|手元にある|持っています|受け取った|受領済み)(?:[、。!?]|$)/.test(
          q,
        )
      )
        facts.reliefJob = 'job'
    }
    return facts
  }
  const uncertain =
    /学生.{0,5}(?:か不明|かわから|かどうか)|在学か不明|学生だった|学生ではない|以前は学生|卒業後|入学前|中退|退学/.test(
      q,
    )
  const f: Facts = {}
  if (!uncertain && study !== ordinary && !(ordinary && /学生|在学/.test(q.replace(/学生以外|非学生/g, ''))))
    f.reliefScheme = study ? 'study' : 'regular'
  if (id === 'penyear') return { ...f, ...monthFact(q) }
  const loss = lossFacts(
    'nhispan',
    q
      .replace(/それぞれ(?=いつ|の期間)/g, '')
      .replace(/親の(?=(?:収入|所得|年収)(?:が関係|も見|を見|が多|は審査|で審査|が高))/g, ''),
  )
  if (loss.lossDay) f.reliefLeft = loss.lossDay
  return f
}
export function reliefBand(age: number) {
  return age < 20 || age >= 60 ? 'other' : age < 30 ? 'young' : age < 50 ? 'middle' : 'senior'
}
