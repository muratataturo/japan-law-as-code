import { needsPicture } from '../consult/missing-details.ts'
import type { mobilityGuides } from '../consult/mobility-guides.ts'
import type { Clarification } from '../consult/clarify.ts'
type Id = keyof typeof mobilityGuides

const unknownE = /電動(?:式)?(?:自転車|チャリ)|電動の自転車|電動ママチャリ|電動サイクル/
const assisted =
  /電動アシスト(?:式)?(?:付き?の?)?(?:自転車|車|サイクル|ママチャリ)?|アシスト(?:付[きの]?)?自転車|駆動補助機付(?:き)?自転車|人力を補助する自転車/
const motored =
  /ペダル(?:付[きの]?|が付いている|のある|付きの)(?:電動)?(?:バイク|原付|原動機付自転車)|モペッ?[トド]|フル電動(?:自転車|バイク)|ペダル式電動バイク/
const powered =
  /モーターだけ(?:で|でも)|スロットルだけ|ペダルを(?:こがず|漕がず)|アクセルだけ|こがなくても|漕がなくても|自走(?:も|が)?(?:可能|できる)/
const small =
  /特定小型(?:原動機付(?:き)?自転車|原付|電動キックボード)|特例特定小型|特定小型(?:の|に該当|です|である)/
const kick = /電動(?:式)?(?:キックボード|キックスケーター|キックスクーター)|[Ee]キックボード/
const regular =
  /一般原(?:付|動機付(?:き)?自転車)|原動機付(?:き)?自転車|(?:^|[,、。!?])原付(?:は|で|の|も|って|免許)/
const motor = /原動機付|原付|電動バイク|フル電動|モペッ?[トド]|特定小型|キックボード|キックスケーター/
const notThis =
  /不正改造の方法|ナンバー.{0,10}(?:紛失|なくし|失くし|盗ま|盗難|再発行|再交付)|買い[たま]|アニメ|映画|ゲーム|イラスト|罰金|反則金|違反点数|行政処分|罰則|リミッターの外し|購入費|補助金|値段|価格|販売価格|おすすめ|商品比較|中古相場|買取|修理|寿命|電池交換|料金|安く|レンタル料|貸出場所|利用規約|原付免許の更新|免許証の更新|免許の再交付|免許証の紛失|免許証をなく|教習所|免許.{0,8}どこで|免許取得費|免許の費用|試験場|試験の予約|表示灯を交換|部品交換|交換方法|取り付け方|取り付け費|任意保険|保険料|軽自動車税|減免|還付|引っ越|住所変更|事故|過失|賠償|示談|けが人|盗難|盗まれ|故障|置き場|駐輪|駐車|撤去|乗り捨て|返却|英語|翻訳|署名|アンケート|統計|件数|歴史|海外|国外|外国|米国|韓国|ドイツ|中国で|台湾|イギリス|フランス|平成|改正前|旧法|以前の法律|昨年|当時|将来|来年|(?:19\d\d|20[01]\d|202[0-57-9]|令和[元1-7一二三四五六七])年/
const age =
  /免許(?!証の|センター|試験|更新|の更新|を返納|取消|を紛失)|無免|何(?:歳|才)|年齢|成人|未成年|中学生|高校生|子ども(?:でも|は|が)|[0-9一二三四五六七八九十]+(?:歳|才)|16未満|貸して|貸せる|貸しても|提供して/
const helmet = /ヘルメット|ノーヘル|ヘルメットなし/
const passenger = /[二2]人乗り|[二2]人で乗|同乗|子どもを乗|子供を乗|ふたり乗り/
const turn = /右折|右に曲が|小回り|2段階の右|二段階の右/
const lane = /車道(?!路)|路側帯|左側(?:端)?通行|右側通行|逆走|どこを(?:走|通)|どの部分を/
const pathway =
  /(?<!横断)歩道(?!橋)|歩行者専用の道|時速6(?:キロ|km)|6km\/h|歩道モード|特例特定小型|最高速度表示灯.{0,8}点滅/
// Questions about a load's size and weight are not a vehicle-class test.
function cargoOnly(q: string) {
  return (
    /荷物|積載物|積載量|積荷|積み荷|荷台|積載装置/.test(q) &&
    !/最高速度|車両区分|車種|出力|右折|免許|時速|通行|歩道|ヘルメット|特定小型|キックボード|モペッド|電動アシスト|ペダル|ライト/.test(
      q,
    )
  )
}
const specs =
  /基準|車両区分|車種|区別|該当|違い|構造|定義|分類|見分け|速度|時速|最高速|何キロ|出力|サイズ|寸法|大きさ|長さ|車幅|何センチ|幅は|AT機構|[0-9]+W|[0-9]+cm|最高速度表示灯|性能等確認|型式|条件.{0,8}特定|特定小型.{0,10}(?:とは|って何|の条件|の要件)/
const assistRule =
  /アシスト自転車の(?:比率|上限|補助の割合)|アシスト(?:の|力|する)?(?:比|率|上限|力|割合|限度)|補助(?:の|力)?(?:比|率|の割合|の上限)|[0-9](?:km|キロ).{0,14}(?:補助|アシスト)|[0-9]倍|上限|人力|人の力|何倍|適合|違法|正規品|認定|TSマーク|市販|国内販売|販売(?:中|され)|ネット通販|安全基準|スロットル|自走|どこまで|どんな条件/
const roadUse =
  /公道|自転車扱い|自転車として|自転車と同じ|交通ルール|法的|道交法|道路交通法|乗っていい|乗ってもいい|運転でき|乗れる|乗れます/
const equipment =
  /自賠責|ナンバー|番号標|標識の交付|保安基準|登録(?:が|は|を|し)|公道(?:で|を)(?:走|運転|通行)/
const pedalUse =
  /こぐ|漕ぐ|ペダル(?:だけ|のみ|を|で|走行|しか)|モーターを|電源|電池切れ|バッテリー|電源オフ|人力|惰性|運転に|運転と|運転です|アクセル|走行して/
const comparison = /違い|区別|見分け|比較|比べ|どっち|どう違|何が違/
const disqualified =
  /特定小型.{0,11}(?:ではない|じゃない|に当たらない|に該当しない|の基準外|の基準に合わない)/
const unsure = /区分は未確認|車両区分は不明|車種が不明|車種が分から|わかりません|判別できない/
function matchAny(q: string, ...goals: RegExp[]) {
  return goals.some((x) => x.test(q))
}
function isPedal(q: string) {
  return (
    motored.test(q) ||
    ((unknownE.test(q) || /自転車|電動バイク/.test(q)) &&
      powered.test(q) &&
      !/走れない|走らない|できない|動かない|だけではない|転がす|押し歩き/.test(q))
  )
}
function kind(q: string) {
  if (/^一般原付です。/.test(q)) return 'moped'
  if (disqualified.test(q)) return 'notSmall'
  if (small.test(q)) return 'small'
  if (kick.test(q)) return 'kick'
  if (isPedal(q)) return 'pedal'
  if (
    assisted.test(q) ||
    (unknownE.test(q) && /アシスト比率|補助力|補助比率|アシストする|アシストの上限/.test(q))
  )
    return 'assist'
  if (unknownE.test(q)) return 'electric'
  if (/一般原(?:付|動機付(?:き)?自転車)|(?:50cc|50立方|50CC)の?原付|原付免許|原付一種/.test(q)) return 'moped'
  if (regular.test(q) && !/原付二種|2種|二種|125cc|125CC/.test(q)) return 'unspecified'
}
export function separateMotor(q: string) {
  const mode = kind(q)
  if (mode === 'assist' && !motor.test(q)) return false
  if (!mode && !motor.test(q)) return false
  // A second explicit bicycle question must not lose its own topic.
  return !q
    .split(/[。!?;]+/)
    .some((part) => !motor.test(part) && !unknownE.test(part) && !isPedal(part) && /自転車|チャリ/.test(part))
}

export function mobilityClarify(q: string, text: string): Clarification | undefined {
  if (cargoOnly(q)) return
  if (
    /^(?:一般原付|特定小型原付|ペダル付き電動バイク|基準に合う電動アシスト自転車)です。/.test(q) ||
    notThis.test(q) ||
    unsure.test(q) ||
    /図[0-9]|写真|環状交差点|右折禁止|標識の意味|事故|罰金|反則金|罰則/.test(q)
  )
    return
  const mode = kind(q)
  if (!matchAny(q, age, helmet, pathway, roadUse, passenger, equipment, lane, turn, specs, assistRule)) return
  if (mode === 'electric' && matchAny(q, age, helmet, pathway, roadUse, assistRule, specs, equipment)) {
    return {
      subject: 'road',
      prompt: '電動自転車の種類は？',
      detail: 'こがずに走れるか、補助の強さが基準に合うかで扱いが変わります。',
      options: [
        {
          label: '電動アシスト自転車',
          hint: '補助基準への適合を確認済み',
          question: '基準に合う電動アシスト自転車です。' + text,
        },
        {
          label: 'モーターだけでも走れる',
          hint: 'ペダルをこがずに自走できる',
          question: 'ペダル付き電動バイクです。' + text,
        },
        {
          label: '区分がわからない',
          hint: '車体や資料での確認方法を見る',
          question: '車両区分は不明です。' + text,
        },
      ],
    }
  }
  if (
    ((mode === 'kick' && matchAny(q, age, helmet, pathway, roadUse, passenger, equipment, lane, turn)) ||
      (mode === 'unspecified' && matchAny(q, age, helmet, pathway, turn, roadUse, equipment))) &&
    (!specs.test(q) || (/歩道(?!橋)/.test(q) && !/区分|型式|定格|出力|大きさ|寸法|車両の基準|に該当/.test(q)))
  ) {
    return {
      subject: 'road',
      prompt: mode === 'kick' ? '電動キックボードの区分は？' : 'どの種類の原付ですか？',
      detail: '外観や走る速さだけでは決まりません。型式や車体表示を確認してください。',
      options: [
        {
          label: '特定小型原付',
          hint: '特定小型原動機付自転車',
          question: '特定小型原付です。' + text,
        },
        { label: '一般原付', hint: '一般原動機付自転車', question: '一般原付です。' + text },
        {
          label: '区分がわからない',
          hint: '基準と確認先を先に見る',
          question: '車両区分は不明です。' + text,
        },
      ],
    }
  }
}

// Compare named classes together only for a definition question. Questions
// about operating a particular vehicle still go through its own conditions.
export function definingBicycles(q: string) {
  if (
    notThis.test(q) ||
    /普通自転車の(?:要件|条件|定義|基準)|自転車道|自転車専用|自転車通行|免許|年齢|[歳才]|ナンバー|保険|ヘルメット|通行帯|公道|歩道|走行|アシスト比|右折|何キロ|重量|幅|寸法|乗れる|乗って|取[り]?締|身分証|反則金|運転者講習/.test(
      q,
    )
  )
    return false
  return (
    /(?:^|[、。!?「『(のはとで】])(?:道路交通法上の|法令上の|いわゆる)?自転車[」』]?(?:の定義|の範囲|とは(?:何|どんな|どの)|に(?:含[まむ]|当たる|あたる|該当する)(?:もの|車))/.test(
      q,
    ) ||
    (/(?:車いす|車イス|車椅子|一輪車|三輪車|四輪車|ハンド.?クランク|電動アシスト|電動キックボード|キックボード)/.test(
      q,
    ) &&
      /(?:も|は|が|と|て|、)(?:道路交通法上(?:の)?|道交法上(?:の)?)?自転車(?:[にと](?:含[まむ]|入[りる]|当た|あた|該当|分類|みな|見な)|な(?:の|ん)|ですか|扱い|でしょうか|の一種)/.test(
        q,
      ))
  )
}
export function mobilityAnswers(q: string) {
  const output = new Set<Id>()
  if (cargoOnly(q)) return output
  const add = (id: Id) => output.add(id)
  if (
    notThis.test(q) ||
    /事故|違反点数|反則金額|罰金額|違反金|修理代|ヘルメット(?:の|を)(?:価格|購入|買|選び|修理|交換|選ぶ|なく)|ナンバーの色|盗られ|貸出の予約/.test(
      q,
    )
  )
    return output
  if (definingBicycles(q)) {
    if (assisted.test(q) || unknownE.test(q)) add('electric-check')
    if (kick.test(q)) add('kick-check')
    if (isPedal(q)) add('pedal-drive')
    return output
  }
  // Obtaining or replacing a licence is a procedure, not a request to
  // decide whether a particular vehicle can be ridden without one.
  if (
    /(?:一般)?原(?:付|動機付自転車)(?:の)?(?:運転)?免許/.test(q) &&
    /取得|取り?たい|とりたい|取り方|とり方|取るには|試験|再交付|更新|なくした|失効|申請|必要書類|手続/.test(
      q,
    ) &&
    !/何歳|何才|年齢|運転でき|乗れる|無免許|免許は必要|公道を|ヘルメット|二人乗り|歩道|右折/.test(q)
  )
    return output
  const mode = kind(q)
  if (!mode) return output
  const rider = matchAny(q, age, helmet, pathway, passenger, roadUse, equipment, lane, turn)
  const named = specs.test(q.replace(/^基準に合う電動アシスト自転車です。/, ''))
  if (mode === 'electric') {
    if (unsure.test(q) && (rider || named || assistRule.test(q))) add('electric-check')
    return output
  }
  if (mode === 'assist' || (mode === 'pedal' && assisted.test(q) && comparison.test(q))) {
    if (named || assistRule.test(q) || powered.test(q)) add('assist-rate')
    if (age.test(q) || (roadUse.test(q) && !helmet.test(q)) || equipment.test(q)) add('assist-license')
  }
  if (mode === 'pedal') {
    if (age.test(q) || named || pedalUse.test(q) || comparison.test(q) || roadUse.test(q)) add('pedal-drive')
    if (matchAny(q, helmet, pathway, equipment, lane) && !/別件/.test(q)) add('pedal-road')
    if (assisted.test(q) || (unknownE.test(q) && comparison.test(q))) add('electric-check')
  }
  if (mode === 'unspecified') {
    if (passenger.test(q) && !matchAny(q, age, helmet, pathway, turn, roadUse, equipment))
      add('small-passenger')
    else if ((unsure.test(q) && rider) || named) add('small-type')
    return output
  }
  if (mode === 'kick') {
    if (named || (unsure.test(q) && rider)) {
      add('kick-check')
      add('small-type')
    }
    return output
  }
  if (mode === 'notSmall' && rider) add('kick-check')
  const compareTypes =
    mode === 'small' &&
    /一般原(?:付|動機付)/.test(q) &&
    /違い|比べ|と一般|と特定|や一般|や特定|それぞれ|両方/.test(q)
  if ((mode === 'moped' || compareTypes) && rider) {
    if (equipment.test(q) || lane.test(q)) add('general-moped')
    if (turn.test(q) && !/信号の色|右折禁止|環状交差点/.test(q)) add('general-turn')
    if (age.test(q) || helmet.test(q) || pathway.test(q) || roadUse.test(q)) add('general-moped')
    if (passenger.test(q)) add('small-passenger')
  }
  if (mode === 'small') {
    if (
      named &&
      (!compareTypes || !/右折|ヘルメット|免許|歩道/.test(q)) &&
      (!pathway.test(q) ||
        /出力|大きさ|長さ|車幅|型式|分類|最高速度(?!表示灯)|区分|寸法|特定小型原付とは|20(?:km|キロ)/.test(q))
    )
      add('small-type')
    if (age.test(q)) add('small-age')
    if (/普通自転車(?:か|です|なの)|自転車(?:扱い|の一種)/.test(q)) add('small-type')
    if (lane.test(q) && !turn.test(q)) add('small-road')
    if (turn.test(q) && !/右折禁止|環状交差点/.test(q)) add('small-turn')
    if (pathway.test(q)) add('small-path')
    if (helmet.test(q)) add('small-helmet')
    if (passenger.test(q)) add('small-passenger')
    if (equipment.test(q)) add('small-prepare')
    if (!output.size && roadUse.test(q)) {
      add('small-age')
      add('small-prepare')
    }
  }
  return output
}

export const mobilityIds = new Set([
  'assistlimit',
  'assistcheck',
  'smallage',
  'smallwalk',
  'smallmotor',
  'pedaluse',
])

// A guide can describe several possible vehicle classes. Start an individual
// check only with one identifiable vehicle and a question about this test.
export function mobilityRequests(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const asks = new Map<string, string>()
  if (cargoOnly(q)) return asks
  const mode = kind(q)
  if (
    !mode ||
    notThis.test(q) ||
    needsPicture(q) ||
    /図|写真|画像|添付|イラスト|この標識/.test(q) ||
    disqualified.test(q) ||
    unsure.test(q) ||
    /(?:一般原付|一般原動機付).*(?:と|や|と比べて)特定|特定小型.{0,14}(?:と|や|に対して)一般原|補助金|貸して|貸す|貸せる|貸し出|貸した|提供して|提供した|提供でき|通報|苦情|取締り|取り締まり|目撃|違反の報告/.test(
      q,
    )
  )
    return asks
  function request(id: string, match: RegExp) {
    const trigger = q.match(match)?.[0]
    if (trigger) asks.set(id, trigger)
  }
  if (mode === 'assist' && !/型式認定|通販|市販|認定品|製品|メーカー|どれも|違い|スロットル|自走/.test(q)) {
    request(
      'assistcheck',
      /実測|測定(?:値|した)|補助(?:力|率|比率).{0,10}(?:許容|基準内|適否|適合|超過)|(?<!\d)\d+(?:\.\d+)?倍|(?:補助|人力|アシスト).{0,14}?\d+(?:\.\d+)?(?:%|パーセント)/,
    )
    if (!asks.size && assistRule.test(q))
      request('assistlimit', /時速|km\/h|何倍|上限|どこまで|限度|最大|速度別|何キロ|補助率の基準|補助の基準/i)
  }
  if (
    mode === 'pedal' &&
    !comparison.test(q) &&
    !assisted.test(q) &&
    /ペダル(?:だけ|のみ|で|走行|を|しか)|人力|漕[いぐが]|こ[いぐが]|電源|電池|モーター|バッテリー|惰性|押し(?:て|歩)|降りて|坂道|アクセル/.test(
      q,
    )
  )
    request('pedaluse', /運転|免許|走(?:る|って|行)|乗(?:れる|る|って)|自転車扱い|ペダルだけ/)
  if (mode === 'small' || mode === 'kick' || mode === 'unspecified') {
    const identify =
      /特定小型.{0,16}(?:になる|に入る|に該当|に当たる|といえる|かどうか|の車体|の条件|の要件|の基準|の大きさ|の長さ|の寸法)|一般原付か特定小型|特定小型原付か一般|車両区分を(?:判定|確認)|(?:該当|当たる|満たす).{0,8}特定小型|特定小型(?:の)?対象/
    if (!/普通自転車|違い|比較/.test(q)) {
      request('smallmotor', identify)
      if (
        /(?:長さ|全長|車幅|幅).{0,14}(?:幅|全長|長さ|出力|定格|最高速)|(?:定格|出力).{0,16}(?:長さ|全長|車幅|最高速|寸法)|特定小型.{0,15}基準.{0,6}(?:満た|適合|当てはま)/.test(
          q,
        )
      )
        request('smallmotor', /長さ|全長|幅|定格|出力|車体|基準/)
    }
  }
  if (mode === 'small') {
    if (!/同乗|二人乗り|2人乗り|ヘルメット.{0,6}何歳/.test(q))
      request('smallage', /(?:\d+|何|幾)[歳才]|年齢|高校生|中学生|小学生|何才|いくつから|未成年/)
    if (
      /(?<!横断)歩道(?!橋)|特例特定小型/.test(q) &&
      !/押し(?:歩|て)|降りて|おりて|引いて|歩道.{0,8}(?:また[いぐ]|横切|横断|渡[るっ])|歩道橋/.test(q) &&
      (!/免許|ヘルメット|自賠責|ナンバー/.test(q) ||
        asks.has('smallage') ||
        /条件|標識|時速|km|点滅|歩道モード|通行可|何キロ/.test(q))
    )
      request('smallwalk', /歩道|特例特定小型/)
  }
  return asks
}
