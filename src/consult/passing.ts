import type { Facts } from '../engine.ts'
import { passingIds } from '../router/passing.ts'
import { centimeters } from './centimeters.ts'
import { smallNumbers } from './numbers.ts'

const other = ['不明', 'よく分からない', '確認できていない', '分かりません', '不明です']
export const passingReplies: Record<string, Record<string, string[]>> = {
  'passkind.passAction': {
    move: ['進路を変えて前に出た', '進路を変えて前に出る', '追いつき進路を変えて前に出る'],
    along: ['進路変更なしで前に出る', '進路を変えず前に出た', '進路は変えず前に出る'],
    beside: ['横に並ぶだけ', 'まだ前には出ていない', '並んだだけ'],
    other,
  },
  'passzone.passPlace': {
    junction: ['交差点', '交差点内', '交差点の手前', '十字路'],
    rail: ['踏切', '踏切の手前', '踏切内', '踏み切り'],
    cross: ['横断歩道', '自転車横断帯', '横断歩道の手前', '自転車横断帯の手前'],
    sign: ['追越し禁止の標識', '追い越し禁止の標識あり', '追越し禁止の区間'],
    corner: ['曲がり角', '曲がり角付近', '道路の曲がり角付近'],
    tunnel: ['トンネル内', 'トンネル', 'トンネルの中'],
    crest: ['上りの頂上付近', '上り坂の頂上付近', '登り坂の頂上付近'],
    down: ['急な下り坂', '勾配の急な下り坂'],
    other,
  },
  'passzone.passTarget': {
    motor: [
      '乗用車',
      '自動車',
      '普通自動車',
      '普通乗用車',
      'クルマ',
      '普通車',
      '一般原付',
      '一般原動機付自転車',
      'トラック',
      '軽自動車',
      '自動二輪車',
    ],
    small: ['自転車', '軽車両', '特定小型原付', '特定小型原動機付自転車', 'ママチャリ'],
    other,
  },
  'passzone.passPriority': {
    designated: ['優先道路の標識あり', '優先道路の標識がある', '優先道路に指定されている', '標識で指定'],
    through: [
      '交差点内に中央線がある',
      '交差点の中も中央線あり',
      '交差点の中も中央線が続く',
      '交差点内も車両通行帯がある',
    ],
    ordinary: [
      '優先道路じゃない',
      '優先道路ではない',
      '優先道路でない',
      '非優先道路',
      '標識も中央線も車両通行帯もない',
    ],
    other,
  },
  'passzone.tunnelBands': {
    present: ['車両通行帯あり', '通行帯がある', '車両通行帯がある', 'ある', 'あります', 'はい'],
    absent: [
      '通行帯なし',
      '車両通行帯なし',
      '車両通行帯がない',
      '通行帯がない',
      'ない',
      'ないです',
      'ありません',
      'いいえ',
    ],
    other,
  },
  'passcentre.centreMark': {
    forbid: [
      '自分側は黄色の中央線',
      '黄色のセンターライン',
      '黄色い中央線',
      '黄色の中央線',
      'はみ出し禁止',
      '禁止あり',
      'はい',
    ],
    free: ['はみ出し禁止はない', '自分側は禁止なし', '自分側に規制なし', '禁止規制はない', 'いいえ'],
    other,
  },
  'passcentre.passView': {
    visible: ['見通せる', '見通しあり', '右側を見通せる', 'はい'],
    hidden: ['見通せない', '見通しがない', '見通しが悪い', 'いいえ'],
    other,
  },
  'passcentre.passConflict': {
    clear: ['おそれなし', '妨げるおそれはない', '危険はないと確認', 'いいえ'],
    risk: ['妨げるおそれがある', 'おそれあり', '対向車を妨げそう', 'はい'],
    other,
  },
  'passside.frontPosition': {
    ordinary: ['通常の前車', '右折の予定はない車', '右に寄っていない普通車'],
    positioned: [
      '右折のため中央に寄っている',
      '右折のため右側端に寄っている',
      '右折のためすでに中央に寄った',
    ],
    moving: ['右に進路変更しようとしている', '右折で右に寄ろうとしている'],
    tram: ['左端でない軌道の路面電車', '路面電車で軌道は中央', '走行中で線路は道路の中央'],
    edge: ['路面電車で軌道は左端', '左端の軌道を走る路面電車'],
    other,
  },
  'passdouble.doubleTarget': {
    car: ['自動車', '乗用車', '普通車', 'トラック', '自動二輪車', '軽自動車'],
    trolley: ['トロリーバス'],
    cycle: ['自転車', '軽車両', 'ママチャリ'],
    moped: ['原付', '一般原付', '特定小型原付', '原動機付自転車'],
    none: ['前車は追越しをしていない', '追い越そうとしていない'],
    other,
  },
  'passkeep.passBands': {
    two: ['2つ', '片側2車線', '2車線', '車両通行帯が2つ', '2本'],
    many: ['3つ以上', '3つ', '片側3車線', '3車線', '4つ', '片側4車線', '4車線'],
    special: ['指定通行区分あり', '別の指定あり', '専用通行帯あり'],
    other,
  },
  'passkeep.bandAction': {
    start: ['通常の追越し', '追越しで右に移る', 'これから追い越す', '追い越しを始める'],
    finish: ['追越しが終わった', '追い越した後', '追い越しが終わった', 'もう追い越した'],
    cruise: ['普通に走る', '通常走行', '追越しはしない', '追い越さず走る'],
    other,
  },
  'passkeep.slowBlock': {
    yes: ['著しく遅く妨げる', '他の自動車を妨げている', 'はい'],
    no: ['他車を妨げない', '妨害なし', 'いいえ'],
    other,
  },
}
function unique(...args: (string | false | undefined)[]) {
  const picks = [...new Set(args.filter((x): x is string => !!x))]
  return picks.length === 1 ? picks[0] : undefined
}

const sites = /(?:交差点|十字路|踏切|踏み切り|横断歩道|自転車横断帯)/
function place(q: string) {
  return unique(
    /交差点|十字路/.test(q) && 'junction',
    /踏切|踏み切り/.test(q) && 'rail',
    /横断歩道|自転車横断帯/.test(q) && 'cross',
    /トンネル(?:内|で|の中|の道路|の車両通行帯|は|に|、|,|の追い?越)/.test(q) &&
      !/トンネル.{0,5}(?:前|入口|出口|抜けた|手前)/.test(q) &&
      'tunnel',
    /追い?越し禁止の(?:標識|標示)(?:が|は|の)?(?:ある|あり|出ている|立っている)|追い?越し禁止(?:の区間|区間)(?:で|に)/.test(
      q,
    ) && 'sign',
    /(?:曲がり角|まがりかど)(?:の)?(?:近く|付近|辺り)/.test(q) && 'corner',
    /(?:上り|登り)坂の(?:頂上|てっぺん)(?:の)?(?:近く|付近|辺り)/.test(q) && 'crest',
    /(?:勾配の?|傾斜の?)?急な下り坂|下り坂(?:の)?勾配が急/.test(q) && 'down',
  )
}
function target(q: string) {
  if (/自転車(?:を|が)追い?越さ|自転車の後ろの車|追い?越され/.test(q)) return
  const s = q.replace(/自転車横断帯/g, '横断帯')
  return unique(
    /(?<!原動機付)(?:自動車|普通車|普通乗用車|乗用車|トラック|軽自動車|一般原付|一般原動機付自転車|自動二輪車)(?:を|の追い?越しを|に追い?[付つ]い)/.test(
      s,
    ) && 'motor',
    /(?<!原動機付)(?:自転車|軽車両|特定小型原付|特定小型原動機付自転車)(?:を|に追い?[付つ]い)/.test(s) &&
      'small',
  )
}
function priority(q: string) {
  if (
    /優先道路(?:です|だ|なの)?か|交差する道路|相手(?:方)?の道路|交差道路|交差側|優先道路(?:に|へ)(?:入|出)|優先道路の標識が(?:ない|なか|見え)|優先道路ではないか/.test(
      q,
    )
  )
    return
  return unique(
    /非優先道路|優先道路(?:で(?:は)?|じゃ)な[いく]/.test(q) && 'ordinary',
    /(?<!非)優先道路(?:の標識(?:が|は)?(?:ある|あり)|の指定(?:が|は)?(?:ある|あり)|に指定されてい[るま])/.test(
      q,
    ) && 'designated',
    /交差点(?:の中|内)(?:にも|で?も|は|に|を)?(?:中央線|車両通行帯)(?:が|は)?(?:続|通って|ある|あり)/.test(
      q,
    ) && 'through',
  )
}

function distance(q: string, which: 'left' | 'before') {
  // Bind the number to an actual location. A question about a 30m rule,
  // a vehicle length, a post-crossing distance or a road's full width
  // is not a measurement of this field.
  const s = q
    .toLowerCase()
    .replaceAll('センチメートル', 'cm')
    .replaceAll('センチ', 'cm')
    .replaceAll('メートル', 'm')
    .replace(/[〇零一二三四五六七八九十百千]+(?=c?m)/g, smallNumbers)
  const tagged =
    which === 'left'
      ? /^道路の左側部分の幅員は([\d.]+c?m)です$/
      : /^追越しのための動作をする位置から手前側の縁までの距離は([\d.]+c?m)です$/
  if (tagged.test(s)) return centimeters(s.match(tagged)![1])
  if (
    /約\d|およそ|くらい|ぐらい|前後|強(?:で|の|だ|が)|弱(?:で|の|だ|が)|程度|~|〜|～|±|マイナス|おおよそ|おおむね|ほど|(?:\d|[一二三四五六七八九十])(?:と|、|か|から|,|ないし|・|又は)\d|[+-]\d|−\d|\d(?:[，,]\d{3})+|何m|何cm|\d\/\d/.test(
      s,
    )
  )
    return
  const re = /(?<![.0-9a-z])(\d+(?:\.\d+)?m\d+cm|\d+(?:\.\d+)?c?m)(?![\da-z])/g
  const lengths = [...s.matchAll(re)]
  if (lengths.length !== 1) return
  const { 0: token, index } = lengths[0]
  const cm = centimeters(token)
  if (cm === undefined || cm > (which === 'left' ? 10000 : 100000) || (which === 'left' && cm < 1)) return
  const before = s.slice(0, index)
  const after = s.slice(index + token.length)
  if (
    /^(?:半|より|弱|強|程度|以内|以[上下]|未満|超|まで|くらい|ほど|ぐらい|を超|で(?:は|も)な|ルール|の規制|の基準|手前から禁止|先にある車)/.test(
      after,
    )
  )
    return
  if (which === 'left') {
    if (!/(?:道路の)?左側部分(?:だけ)?(?:の)?(?:幅員?|道路幅)?(?:は|が|約|:|=|ちょうど)?$/.test(before))
      return
    if (/全体|全幅|左(?:側)?車線の幅|片側の車線幅/.test(before.slice(-12))) return
    return cm
  }
  if (
    !sites.test(s) ||
    /通過した|通過後|越えた先|過ぎた|過ぎて|反対側|通り過ぎ|出口から|渡った|車間距離|停止線(?:の|から|まで)|交差点(?:の)?(?:中心|中央)|追い?越し禁止(?:の)?標識|制動距離/.test(
      s,
    )
  )
    return
  if (
    /(?:交差点|十字路|踏切|踏み切り|横断歩道|自転車横断帯)(?:の)?(?:手前の(?:側端|縁|端))?(?:より|まで(?:あと|は)?|の手前|手前|から手前に|の直前(?:まで)?|までの距離(?:は|が)|から|までの残り|の)?$/.test(
      before,
    )
  ) {
    if (
      /^(?:手前|前の(?:所|地点|位置)|前で|の手前)/.test(after) ||
      /(?:手前|まで(?:あと|は)?|までの距離(?:は|が)|までの残り|から手前に)$/.test(before)
    )
      return cm
  }
}
const uncertain =
  /のはず|かもしれ|かも知れ|定かでない|の例|たとえば|例えば|以前は|訂正|不明|未確認|たぶん|多分|覚えてい?ない|とは限ら|と思う|見間違い|かどうか|わから|分から|わけでは|かは不明|かは知ら|もしくは|または|ではなく|じゃなく|と仮定|だとしたら|の質問ではな/
const crossSite = /横断歩道|自転車横断帯/
const otherSite = /交差点|十字路|踏切|踏み切り/
function siteDistance(q: string, which: 'cross' | 'other') {
  if (
    /\d,\d|別の|ほかの|異なる|どちらか|比較|かと思|かも|それとも|一方|あとから|例として|とすると|だったら|のは間違|のは違|別件/.test(
      q,
    )
  )
    return
  const parts = q.split(/[。!?,、]/)
  const specific = which === 'cross' ? crossSite : otherSite
  const avoid = which === 'cross' ? otherSite : crossSite
  const own = parts.filter(
    (s) =>
      specific.test(s) &&
      !(
        which === 'other' &&
        /^交差点(?:の中|内)(?:にも|で?も|は|に|を)?(?:中央線|車両通行帯)(?:が|は)?(?:続く|続いている|通っている|ある|あり|あります)(?:です)?$/.test(
          s,
        )
      ),
  )
  if (own.length !== 1 || avoid.test(own[0]) || own[0].match(new RegExp(specific.source, 'g'))?.length !== 1)
    return
  const cm = distance(own[0], 'before')
  return cm
}
// A junction's priority or the distance to a rail crossing does not
// identify the near edge of a zebra crossing. Bind each separately.
export function crossingAlongside(text: string): Facts | undefined {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (!otherSite.test(q) || !crossSite.test(q)) return
  if (uncertain.test(q)) return {}
  const cm = siteDistance(q, 'cross')
  return cm === undefined ? {} : { distance: cm }
}
function zoneFacts(q: string) {
  const f: Facts = {}
  // A crossing overlaid on a junction is assessed separately as crosspass.
  const coexist = otherSite.test(q) && crossSite.test(q)
  const p = place(coexist ? q.replace(/横断歩道|自転車横断帯/g, '') : q),
    t = target(q)
  if (p) f.passPlace = p
  if (t) f.passTarget = t
  if (t === 'small') return f
  if (p === 'tunnel') {
    const no = /(?:車両)?通行帯(?:は|の|が)?(?:無い|ない|無し|なし|ありません)/.test(q)
    const yes = /(?:車両)?通行帯(?:は|の|が)?(?:ある|あり(?!ません)|設けられている|あります)/.test(q)
    if (
      yes !== no &&
      !/ない(?:とは|わけ|のか)|あるか|あるのか|ありますか|ないか|ないですか|あるとすれば/.test(q)
    )
      f.tunnelBands = yes ? 'present' : 'absent'
  }
  if (p && ['junction', 'rail', 'cross'].includes(p)) {
    const cm = coexist ? siteDistance(q, 'other') : distance(q, 'before')
    if (cm !== undefined) f.passDistance = cm
    else if (
      !/[0-9〇零一二三四五六七八九十](?:cm|m|メートル|センチ)|(?:交差点|踏切)(?:の中|内)(?:の手前|ではない)|進入前/.test(
        q,
      ) &&
      /(?:交差点|踏切)(?:内|の中)(?:で|におい)|横断歩道上で/.test(q)
    )
      f.passDistance = 0
    if (p === 'junction' && (cm === undefined || cm <= 3000)) {
      const pr = priority(q)
      if (pr) f.passPriority = pr
    }
  }
  return f
}
function centerFacts(q: string) {
  const f: Facts = {}
  const both = /白|二重線|2重線/.test(q) && /黄/.test(q)
  const neg =
    /黄色?の?(?:中央線|センターライン)(?:では|じゃ|で)な|はみ出し禁止(?:ではな|じゃな|の標識なし|の標示なし|かどうか)|黄(?:色)?(?:では|じゃ)な/.test(
      q,
    )
  const yellow = both
    ? /(?:自車|自分|こちら)(?:の)?側(?:は|が|に)黄(?:色)?/.test(q)
    : /黄色?い?の?(?:実線の)?(?:中央線|センターライン)|(?:センターライン|中央線)(?:の色)?(?:が|は)黄(?:色)?(?:の実線)?/.test(
        q,
      )
  const yes =
    !neg &&
    (yellow ||
      /追い?越しのための?(?:右側部分)?はみ出し(?:通行)?禁止(?:の)?(?:標識|標示)(?:が|は)?(?:ある|あり)/.test(
        q,
      ))
  const no =
    /(?:自分|自車|こちら)(?:の)?側(?:に|は)?(?:は)?(?:はみ出し禁止|右側部分はみ出し通行禁止)(?:の規制|の標識等)?(?:が|は)?(?:ない|なし|ありません)/.test(
      q,
    )
  if (yes && no) return f
  if (yes) return { centreMark: 'forbid' }
  if (no) f.centreMark = 'free'
  const w = distance(q, 'left')
  if (w !== undefined) {
    f.leftWidth = w
    if (w >= 600) return f
  }
  const clear = /(?:道路の)?右側(?:部分)?(?:は|を|が)見通せ(?:る|ます)(?!か|とは|わけ|のか)/.test(q)
  const hidden = /(?:道路の)?右側(?:部分)?(?:は|を|が)見通せ(?:ない|ません)(?!か|とは|わけ|のか)/.test(q)
  if (clear !== hidden) f.passView = clear ? 'visible' : 'hidden'
  if (hidden) return f
  const risk =
    /(?:対向車|反対方向の交通|対向の交通)を妨げ(?:そう|る(?:おそれ|恐れ)(?:が|は)?ある)(?!か|とは)/.test(q)
  const free =
    /(?:対向車|反対方向の交通|対向の交通)を妨げる(?:おそれ|恐れ)(?:が|は)?(?:ない|なし|ありません)(?!か|とは|わけ|のか|ですか)/.test(
      q,
    )
  if (free !== risk) f.passConflict = free ? 'clear' : 'risk'
  return f
}
function position(q: string) {
  if (
    /(?:車|前車|路面電車)(?:は|が)?(?:停車|停止|止まって|止まる|停まって)|待ち|乗降|交差点で信号待ち/.test(q)
  )
    return
  if (/路面電車/.test(q)) {
    if (!/走行中|進行中|走っている/.test(q)) return
    return unique(
      /(?:軌道|線路)(?:は|が)(?:道路の)?左(?:側端|端)(?!ではな|ではあり|じゃな)/.test(q) && 'edge',
      /(?:軌道|線路)(?:は|が)(?:道路の)?(?:中央|真ん中|左(?:端|側端)ではない)/.test(q) && 'tram',
    )
  }
  return unique(
    /右折(?:のため|するため)(?:に)?(?:すでに|既に)?(?:道路の)?(?:中央|右側端)に(?:既に|すでに)?寄(?:っている|った|り終えた|り終わった)/.test(
      q,
    ) && 'positioned',
    /(?:右(?:側)?に(?:進路を変え|進路変更し)ようとして|(?:右(?:側)?|中央|右側端)に寄ろうとして)/.test(q) &&
      'moving',
    /右折の予定(?:が|は)?ない|右折のために寄っていない|通常の前車/.test(q) && 'ordinary',
  )
}
function front(q: string) {
  if (/追い?越しているのは私|追い?越(?:し|す)側は/.test(q)) return
  const phrase =
    q.match(
      /(?:前の車|前車|前を走る車|先頭|先行車)(?:が|は|も|で).{0,10}?([^。、?]{1,19})を追い?[越こ]/,
    )?.[1] ??
    q.match(
      /(自転車|自動車|乗用車|普通車|トラック|自動二輪車|原付|トロリーバス)を追い?[越こ][^。?]{0,8}?(?:前の車|前車|車を)/,
    )?.[1]
  if (!phrase) return
  return unique(
    /自動車|普通車|自動二輪車|トラック|乗用車/.test(phrase) && 'car',
    /トロリーバス/.test(phrase) && 'trolley',
    /(?<!原動機付)自転車|軽車両/.test(phrase) && 'cycle',
    /原付|原動機付自転車/.test(phrase) && 'moped',
  )
}
function bandFacts(q: string) {
  const f: Facts = {}
  if (/指定通行区分(?:が|の)?(?:ある|あり)|専用通行帯(?:の|が)?(?:ある|あり)|別の指定がある/.test(q))
    return { passBands: 'special' }
  const b = unique(
    /片側[2二]車線|車両通行帯(?:は|が)[2二](?:つ|本)/.test(q) && 'two',
    /片側[3-9三四五六七八九]車線|車両通行帯(?:は|が)[3-9三四五六七八九](?:つ|本)/.test(q) && 'many',
  )
  if (b && !/車線(?:以上|ではない|か|未満)|車線道路か|往復/.test(q)) f.passBands = b
  const a = unique(
    /追い?越し(?:のため|するため)(?:に)?(?:車線|通行帯)を(?:変|移)|これから追い?越|通常の追い?越しをする/.test(
      q,
    ) && 'start',
    /追い?越し(?:が|を)?(?:終わった|終え|終わり|完了|後)|追い?越した(?:あと|後)|追い?越し終わる/.test(q) &&
      'finish',
    /追い?越し(?:も|は|を)?(?:しない|せず)|普通に走る|通常走行|通常の走行/.test(q) && 'cruise',
  )
  if (a) f.bandAction = a
  if (a !== 'start' && b !== 'two') {
    if (/著しく(?:遅|おそ)[^。]{0,10}他(?:の車|の自動車|車)を妨げ(?:ている|る)(?!おそれ|か|とは)/.test(q))
      f.slowBlock = 'yes'
    else if (/他(?:の車|の自動車|車)を妨げていない(?!とは|か|わけ)/.test(q)) f.slowBlock = 'no'
  }
  return f
}
export function passingFacts(id: string, text: string): Facts | undefined {
  if (!passingIds.has(id)) return
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (!q || uncertain.test(q)) return {}
  if (id === 'passzone') {
    const tag = q.startsWith('追越しのための動作をする位置から手前側の縁までの距離は')
      ? distance(q, 'before')
      : undefined
    return tag === undefined ? zoneFacts(q) : { passDistance: tag }
  }
  if (id === 'passcentre') return centerFacts(q)
  if (id === 'passkeep') return bandFacts(q)
  if (id === 'passside') {
    const p = position(q)
    return p ? { frontPosition: p } : {}
  }
  if (id === 'passdouble') {
    const t = front(q)
    return t ? { doubleTarget: t } : {}
  }
  if (/だけで(?!前に出)|まだ前に出ていない|並んだだけ/.test(q) && /横に並/.test(q))
    return { passAction: 'beside' }
  if (/前(?:方)?に出(?:た|る|ました)/.test(q) && !/出ていな|出たか|出たのか|出る前|出るか|たときと/.test(q)) {
    const a = unique(
      /進路を変え(?:て|た)|進路変更し(?:て|た)/.test(q) && 'move',
      /進路(?:は|を)?(?:変えず|変えないまま)|進路変更(?:せず|なし)/.test(q) && 'along',
    )
    if (a) return { passAction: a }
  }
  return {}
}
