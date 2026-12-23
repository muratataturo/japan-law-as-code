import { quantityWords } from './numbers.ts'
import type { Facts } from '../engine.ts'
import { wardenIds } from '../router/warden.ts'

const pending = ['未確認', '確認中', '判断できない']
const bar = {
  clear: ['該当なし', '該当しない', 'どれにも該当しない'],
  hit: ['該当', '該当あり', '該当する'],
  check: pending,
}
const prior = {
  clear: ['対象なし', '対象の命令なし', '2年経過', '2年以上経過'],
  recent: ['2年未満', 'まだ2年未満'],
  check: pending,
}
const yes = { yes: ['はい', 'あり', 'ある'], no: ['いいえ', 'ない', 'なし'], check: pending }
export const wardenReplies: Record<string, Record<string, string[]>> = {
  'wardencard.training': {
    finished: ['修了', '修了済み', '講習修了', '講習を修了しました'],
    certified: ['認定を受けた', '認定済み', '認定書あり'],
    neither: ['受講中', '両方なし', 'どちらもない'],
    check: pending,
  },
  'wardencard.bar': bar,
  'wardencard.prior': { ...prior, clear: [...prior.clear, '命令なし', '返納命令なし'] },
  'wardencareer.route': {
    control: ['取締り', '交通取締り', '取締り事務', '取締事務'],
    supervise: ['監督', '管理', '管理監督', '確認事務の監督'],
    similar: ['同等', '同等の経歴', 'その他'],
  },
  'wardendoc.paper': {
    card: ['資格証', '資格者証', '駐車監視員資格者証'],
    completion: ['修了証', '修了証明書', '講習修了証明書'],
    recognition: ['認定書'],
    check: ['別の書類', 'どれか不明'],
  },
  'wardendoc.event': {
    loss: ['紛失', '遺失', '盗難', '亡失', '滅失', 'なくした', 'なくしました', '盗まれた', '落とした'],
    change: ['氏名変更', '改姓', '記載変更', '名前の変更', '記載事項の変更'],
    same: ['記載に変更なし', '記載事項は変わらない'],
    check: ['破損', '汚損', '複数', '確認中'],
  },
  'wardenwork.qualified': yes,
  'wardenwork.appointed': { ...yes, yes: ['はい', '選任済み'], no: ['いいえ', '未選任'] },
  'wardenwork.display': {
    uniform: ['制服', '制服着用'],
    other: ['他の方法で表示', 'ほかの方法で表示', '制服以外で表示'],
    no: ['表示なし', '両方なし'],
    check: pending,
  },
  'wardenwork.badge': { ...yes, yes: ['はい', '着用', '着用中'], no: ['いいえ', '未着用'] },
  'wardenwork.carry': { ...yes, yes: ['はい', '携帯中', '持っている'], no: ['いいえ', '不携帯', '忘れた'] },
  'wardencorp.entity': { ...yes, yes: ['はい', '法人'], no: ['いいえ', '個人', '個人事業主'] },
  'wardencorp.previous': { ...prior, clear: [...prior.clear, '取消しなし', '取り消しなし'] },
  'wardencorp.executives': bar,
  'wardencorp.equipment': yes,
  'wardencorp.team': {
    yes: ['駐車監視員', '選任された駐車監視員'],
    no: ['それ以外', '資格なし'],
    check: pending,
  },
  'wardencorp.office': yes,
  'wardencourse.info': { ...yes, yes: ['はい', '記載済み'], no: ['いいえ', '未記入'] },
  'wardencourse.image': {
    valid: ['条件どおり', 'すべて満たす', '条件を満たす'],
    no: ['写真なし', '条件を満たさない'],
    check: pending,
  },
}
function single(q: string, patterns: Record<string, RegExp>) {
  const keys = Object.entries(patterns).filter(([, p]) => p.test(q))
  return keys.length === 1 ? keys[0][0] : undefined
}
function number(q: string, shape: RegExp, max: number) {
  const digits = [...q.matchAll(shape)]
  if (
    digits.length !== 1 ||
    /以上|以下|未満|超え|超の|境目|ちょっと|約\d|ほぼ|くらい|ぐらい|前後|から\d|[,，.・~〜～\-−+]\d|または|又は|あるいは|かもしれ|かどうか|不明|来年|以前|年前|過去|将来|未定|予定|なら|だったら|[歳才年]?(?:じゃ|では)(?:な|ありま)/.test(
      q,
    )
  )
    return
  const n = Number(digits[0][1])
  return n <= max ? n : undefined
}
export function wardenFacts(id: string, text: string): Facts | undefined {
  if (!wardenIds.has(id)) return
  const f: Facts = {}
  const q = quantityWords(text.normalize('NFKC').replace(/\s/g, '').replace(/才/g, '歳'))
  if (
    !q ||
    /しない|していな|してません|していません|してない|たくない|しておらず|ありません|はず|と仮定|誤って|違う人|人違い|別人|父|母|他人|知人|家族|両親|同僚|夫が|妻が|友人|子ども|子供/.test(
      q,
    )
  )
    return f
  if (id === 'wardendoc') {
    const paper = single(q, {
      card: /資格者?証|身分証/,
      completion: /修了証(?:明書)?|講習を終えた証明書/,
      recognition: /認定書/,
    })
    if (paper) f.paper = paper
    if (!/運転免許|免許証|車検証|納付書|パスポート|現金|財布|別の書類/.test(q)) {
      const event = single(q, {
        loss: /亡失|滅失|紛失|盗難|遺失|落とし|落した|盗まれ|(?:な|無)くし|なくなっ|焼失/,
        change: /(?:記載(?:事項|内容)|氏名|名字|名前|姓)(?:を|の|が|に|も|は)?(?:変更|変え|変わ|かわっ)|改姓/,
        check: /破損|汚損|汚れ|壊れ|割れ|折れ/,
      })
      if (
        event &&
        !/紛失してな|なくしてな|見つか|なくさな|盗まれてな|変更なし|変わってな|記載に変更はな|変更がな/.test(
          q,
        ) &&
        !(event === 'loss' && /住所|本籍|記載変更|変更と/.test(q))
      )
        f.event = event
    }
  }
  if (id === 'wardencard') {
    if (
      !/受講時|子供|子ども|社員|役員|家族|同僚|採用|母|父|友人|夫|妻|保護者|去年|当時|年[金収]|税金|他人|[歳才](?:から|まで|にな|でな|代|より|差|の時|を過)|すぎ|過ぎ|何[歳才]/.test(
        q,
      )
    ) {
      const age = number(q, /(?<![\d.一二三四五六七八九十百千〇零])([1-9]\d{0,2}|0)[歳才]/g, 125)
      if (age !== undefined) f.age = age
    }
    const training = single(q, {
      finished: /(?:資格者)?講習(?:の課程)?(?:を|は)?修了(?:済|した|しました|し、)|修了証明書を取得済/,
      certified: /公安委員会(?:から|の)?認定(?:を受けた|済み)|認定書(?:を取得済|を持って)/,
      neither: /講習も認定もなし|修了も認定もない/,
    })
    if (
      training &&
      !/まだ|予定|なら|場合|たら|[?？].*修了|取れたら|ていない|できていない|してな|したら|したい|すれば|できたら/.test(
        q,
      )
    )
      f.training = training
    // Never infer disqualifications or their absence from a person's description.
  }
  if (id === 'wardencareer') {
    const route = single(q, {
      control:
        /交通(?:違反|関係法令(?:違反)?)の?取(?:り)?締まり?(?:事務|歴|経験|を)?|取締り?事務|取締り?(?:経験|歴)|交通(?:違反の?)?取締り?/,
      supervise: /確認事務.{0,8}(?:管理(?:的|職|を|歴|監督)?|監督)|管理的又は監督的/,
      similar: /同等の経歴/,
    })
    if (/取(?:り)?締|取締/.test(q) && /管理|監督/.test(q)) return f
    if (route) f.route = route
    if (
      route &&
      route !== 'similar' &&
      !/資格者?証の返納|経過|か月|ヶ月|カ月|箇月|年度|令和|昭和|平成|年目|勤務先|年後|勤続|足せ|合算|[0-9]年(?:でなく|ではなく|の要件|以上|必要|が下限)|他の経歴|[歳才]|何年|[0-9]年[0-9]/.test(
        q,
      )
    ) {
      const years = number(q, /(?<![\d.一二三四五六七八九十百千〇零])([1-9]\d{0,2}|0)年/g, 100)
      if (years !== undefined && /取締|取り締ま|確認事務/.test(q)) f.fullYears = years
    }
  }
  if (
    id === 'wardenwork' &&
    !/なら|仮に|したら|場合|でもよいか|有無|必要なもの|条件なし|しなくて|なしでな|なしというのは|忘れる|忘れず|忘れたら|忘れない|選任されているか|未選任か/.test(
      q,
    )
  ) {
    if (/未選任|選任されていな|選任はまだ|選任なし/.test(q)) f.appointed = 'no'
    if (/記章なし|バッジなし|記章を忘れ/.test(q)) f.badge = 'no'
    if (/資格者?証の?不携帯|資格者?証を忘れ/.test(q)) f.carry = 'no'
    if (/制服を着用中|制服着用済み/.test(q)) f.display = 'uniform'
  }
  return f
}
