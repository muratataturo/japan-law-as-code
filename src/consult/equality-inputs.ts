import type { Facts, Rule } from '../engine.ts'
import { equalityIds } from '../router/equality.ts'
import { smallNumbers } from './numbers.ts'

function oneHit(s: string, rows: [string, RegExp][]) {
  const found = rows.filter(([, rx]) => rx.test(s))
  if (found.length === 1) return found[0][0]
}
function quantity(s: string, pattern: RegExp) {
  const hits = [...s.matchAll(pattern)]
  if (hits.length !== 1) return
  const hit = hits[0]
  const index = hit.index + hit[0].lastIndexOf(hit[1])
  if (
    /[.0-9,〇零一二三四五六七八九十百千万億±+−-]$/.test(s.slice(0, index)) ||
    /^(?:前後|ほど|足らず|か\d|や\d|と\d|程度|から\d|では|差|くらい|ごろ|少なく|増|減|足りな|不足|まで|以上|以下|未満|超|ずつ|後に|前に|の場合を除|の予定|のうち|の内|中\d|中の|中、|を超|経過|を過ぎ|程|または|又は|でした|だった|の頃)/.test(
      s.slice(hit.index + hit[0].length),
    )
  )
    return
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(hit[1])) return
  return Number(hit[1].replaceAll(',', ''))
}
export function equalityFacts(rule: Rule, s: string, facts: Facts) {
  if (
    !equalityIds.has(rule.id) ||
    /たとえば|例えば|想定|多分|おそらく|仮定|予定額|見込|の予定|友人|同僚が|以前|昨年|予定日から|産後の週数|変更前|前回|どちらか|それぞれの場合/.test(
      s,
    )
  )
    return
  s = s.replace(
    /[〇零一二三四五六七八九十百千万億\d]+(?:,[〇零一二三四五六七八九十百千万億\d]+)*(?=週|票|名)/g,
    (word) => smallNumbers(word),
  )
  if (rule.id === 'visitweeks') {
    const week = quantity(
      s,
      /(?:現在の妊娠週数(?:は|が|:)?|妊娠(?:第|して|してから|中で|中の|中、|して今)?|いま妊娠|(?<=妊娠(?:中|して)(?:です)?[。、]?)現在)(\d{1,2})週(?!間|目|ごと|おき)/g,
    )
    if (
      week !== undefined &&
      week <= 45 &&
      !/産後|出産後|出産まで|回に1|生後|多胎の例/.test(s) &&
      /(?:妊娠|妊婦)/.test(s)
    )
      facts.gestation = week
    if (
      /妊娠中.{0,19}(?:医師|医師と助産師|医師・助産師)(?:から|の)(?:別の|特別な|異なる)指示(?:は|が)?なし/.test(
        s,
      )
    )
      facts.visitAdvice = 'regular'
  }
  if (rule.id === 'strikevote') {
    if (
      /棄権|欠席|無効票|未投票|投票率|反対票|代理投票|やり直し|第[12]回|別の組合|株主総会|議会|投票前|投票(?:者|した人)の一部|(?:人|名)中(?:の|、)?\d+(?:人|名)(?:のみ|だけ|が参加|が投票)/.test(
        s,
      )
    )
      return
    const size = quantity(s, /(?:投票した全員の人数|投票者数?|投票人数)(?:は|が|:)?([\d,]+)(?:人|名)/g)
    const voters = quantity(
      s,
      /(?<![\d.,])([\d,]+)(?:人|名)(?:全員|が全員)(?:が|で)?(?:直接無記名で|直接無記名)?投票/g,
    )
    const yes = quantity(s, /(?:賛成した人数|賛成者数?|賛成票|賛成)(?:は|が|:)?([\d,]+)(?:人|名|票)/g)
    const agree = quantity(s, /(?<![\d.,])([\d,]+)(?:人|名|票)(?:が|の|は)?賛成/g)
    if (size === undefined || voters === undefined) {
      const n = size ?? voters
      if (n !== undefined && n >= 1 && n <= 10000000) facts.voteMembers = n
    }
    if (yes === undefined || agree === undefined) {
      const n = yes ?? agree
      if (n !== undefined && n <= 10000000) facts.voteYes = n
    }
  }
  if (rule.id === 'reportharm') {
    if (/性被害の相談では|ではない|ではなく|と無関係|無関係に|を除く|の場合以外/.test(s)) return
    const topic = oneHit(s, [
      ['power', /パワハラ|パワーハラスメント/],
      ['customer', /カスハラ|カスタマーハラスメント/],
      ['sexual', /セクハラ|セクシュアルハラスメント/],
      ['pregnancy', /マタハラ|マタニティハラスメント/],
    ])
    if (topic)
      facts.reportTopic = topic === 'sexual' && /就活|求職活動|採用面接|就職活動/.test(s) ? 'job' : topic
  }
  if (rule.id === 'sexbias' && !/ではない|ではなく|と無関係|無関係に|を除く|の場合以外/.test(s)) {
    const phase = oneHit(s, [
      ['hire', /募集|応募|採用/],
      ['place', /配置|昇進|降格|教育訓練|業務の配分/],
      ['type', /職種の変更|雇用形態の変更|正社員登用/],
      ['end', /契約(?:の)?更新|定年|解雇|退職勧奨/],
    ])
    if (phase && !/他の|別の|妊娠|ハラスメント|団交/.test(s)) facts.jobPhase = phase
  }
  if (
    rule.id === 'pregend' &&
    !/直前|の前|前の|産後休業|産前産後|いつ|以前|何年|出産予定日|職場復帰|解雇の無効期間/.test(s)
  ) {
    const stage = oneHit(s, [
      ['pregnant', /妊娠中(?:の|に|で|、|です|だが).{0,18}(?:解雇(?!予告|の予告)|クビ)|妊婦を解雇(?!予告)/],
      [
        'recent',
        /(?:出産後|産後)(?:1年未満|(?:[1-9]|10|11)(?:か|ヶ|カ|箇)月).{0,20}(?:解雇(?!予告|の予告)|クビ)/,
      ],
    ])
    if (stage) facts.maternityStage = stage
  }
}

const yesNo = {
  yes: ['はい', '当てはまる', 'あてはまる'],
  no: ['いいえ', '当てはまらない', 'あてはまらない'],
}
const shortKind = {
  short: ['短時間労働者', '短時間労働者です'],
  fixed: ['有期雇用', '有期雇用労働者'],
  both: ['両方', 'どちらも', '短時間かつ有期'],
  other: ['どちらでもない', '適用除外'],
}
export const equalityReplies: Record<string, Record<string, string[]>> = {
  'visitweeks.visitAdvice': {
    regular: ['妊娠中で別の指示なし', '妊娠中で特別な指示なし'],
    directed: ['別の指示あり', '医師から別の指示あり', '助産師の指示あり'],
    after: ['出産後1年以内', '産後1年以内'],
  },
  'pregend.maternityStage': {
    pregnant: ['妊娠中'],
    recent: ['産後1年未満', '出産後1年未満'],
    later: ['出産後1年以上', '産後1年以上'],
  },
  'pregend.otherProof': {
    absent: ['証明なし', '証明はない'],
    claim: ['別の理由を述べただけ'],
    proved: ['証明済み', '証明された'],
  },
  'sexbias.jobPhase': {
    hire: ['募集', '採用'],
    place: ['配置', '昇進', '降格', '教育訓練'],
    type: ['職種変更', '雇用形態の変更'],
    end: ['定年', '解雇', '契約更新', '退職勧奨'],
  },
  'sexbias.jobGround': {
    direct: ['例外のない直接差別'],
    indirect: ['身長制限', '間接差別の可能性'],
    positive: ['ポジティブアクションの可能性'],
  },
  'powercheck.powerRelation': yesNo,
  'powercheck.powerRange': yesNo,
  'powercheck.powerImpact': yesNo,
  'customercheck.clientRelation': yesNo,
  'customercheck.clientRange': yesNo,
  'customercheck.clientImpact': yesNo,
  'reportharm.reportTopic': {
    power: ['パワハラ'],
    customer: ['カスハラ'],
    sexual: ['職場のセクハラ'],
    job: ['就活セクハラ'],
    pregnancy: ['マタハラ'],
  },
  'reportharm.reportAction': {
    report: ['従業員が会社に相談'],
    witness: ['社員が調査で事実を述べた'],
    applicant: ['求職者本人の相談'],
  },
  'reportharm.reportConsequence': {
    because: ['相談が理由で降格', '事実の説明を理由に解雇'],
    timing: ['時期が近いだけ', '理由は不明'],
  },
  'equalpart.shortKind': shortKind,
  'explainpart.shortKind': shortKind,
  'equalpart.sameDuties': {
    same: ['どちらも同じ', '業務も責任も同じ'],
    different: ['業務が違う', '責任が違う'],
  },
  'equalpart.sameRange': {
    same: ['変更範囲も同じ', '今後も同じ見込み'],
    different: ['異動範囲が違う', '配転の範囲が違う'],
  },
  'explainpart.explainWhen': {
    hire: ['雇入れ時', '雇い入れ時'],
    request: ['本人が理由を聞いた', '説明を求めた'],
    harm: ['説明請求が理由の不利益'],
  },
  'unionharm.unionActivity': {
    member: ['組合員', '組合に加入'],
    organize: ['組合の結成を試みた'],
    lawful: ['正当な組合活動'],
    petition: ['労働委員会への救済申立て'],
  },
  'unionharm.unionHarm': {
    because: ['それが理由の不利益取扱い'],
    timing: ['時期が近いだけ'],
    other: ['別の理由'],
  },
  'bargain.bargainingParty': { representative: ['雇用する労働者の代表者'], individual: ['個人として面談'] },
  'bargain.bargainingReason': {
    without: ['正当な理由なく拒否'],
    with: ['正当な理由があると確認済み'],
    disputed: ['正当性に争いがある', '日程調整中'],
  },
  'strikevote.voteMethod': {
    members: ['組合員全員の直接無記名投票'],
    delegates: ['直接無記名で選ばれた代議員全員の直接無記名投票'],
    stricter: ['特別多数決', '規約で3分の2'],
    other: ['挙手', '記名投票', '無効票あり'],
  },
}
