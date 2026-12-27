import type { Facts } from '../engine.ts'
import { independentGap } from '../router/velocity.ts'
import { spacingIds } from '../router/spacing.ts'
import { centimeters } from './centimeters.ts'
import { smallNumbers } from './numbers.ts'
const other = ['不明', 'よく分からない', '不明です', '確認していない']
const maximum = {
  higher: [
    '相手が高い',
    '後ろが高い',
    '相手の方が高い',
    '相手のほうが高い',
    '高い',
    '相手の法定最高速度が高い',
  ],
  same: [
    '同じ',
    '同じです',
    '同じか低い',
    '相手の方が低い',
    '低い',
    '相手が低い',
    '同じ普通車',
    '同じ乗用車',
  ],
  other,
}
const slower = {
  yes: ['遅い速度を続ける', 'ゆっくり進む', '遅いまま', '遅いままです', '相手より遅く進む'],
  no: ['遅い速度は続けない', '続けない', '同じ速度を保つ', '同じ速度で進み続ける'],
  other,
}
export const spacingReplies: Record<string, Record<string, string[]>> = {
  'followgap.gapPath': {
    direct: [
      '同じ進路の直後',
      '同じ進路ですぐ後ろ',
      '前車の真後ろ',
      '真後ろ',
      '同一進路の直後',
      'すぐ後ろ',
      'すぐ後ろです',
    ],
    another: ['別の進路', '別', '別です', '違う進路', '隣の車線で並走', '隣の進路'],
    other,
  },
  'highgap.gapSurface': {
    dry: ['乾いてる', '乾いています', '乾燥', '乾燥路', 'ドライ', '乾いている', '乾いた道'],
    rain: [
      '雨で濡れている',
      '雨でぬれています',
      '雨で濡れてる',
      '雨で濡れた路面',
      '雨で濡れた',
      '雨天で路面がぬれている',
    ],
    other: [...other, '雪', '積雪', '凍結', 'アイスバーン'],
  },
  'highgap.gapTyres': {
    new: ['新品', '新品です', '新しいです', '新しい', '新品タイヤ', '新品です。'],
    worn: [
      'すり減った',
      '摩耗',
      '摩耗している',
      'すり減っています',
      '減ってる',
      'すり減ってる',
      'すり減っている',
    ],
    other,
  },
  'tramstop.tramStop': {
    passengers: ['乗降', '乗客の乗り降り', '乗り降り', '乗降中', '乗客のため', '乗降するため', '降車中'],
    signal: ['信号待ち', '赤信号', '渋滞', '渋滞中', '信号待ちです'],
    other,
  },
  'tramstop.tramZone': {
    yes: ['安全地帯あり', 'あり', 'あります', 'ある', 'はい'],
    no: ['安全地帯なし', 'なし', 'ありません', 'ない', 'いいえ'],
    other,
  },
  'tramstop.tramPeople': {
    yes: ['います', 'いる', '乗降中', '降りてます', '乗っています', '乗客がいる', 'はい'],
    no: ['いません', 'いない', '誰もいない', '乗降客なし', 'いないです', 'いいえ'],
    other,
  },
  'busstart.busPosition': {
    behind: [
      '路線バスの後ろ',
      '路線バスのすぐ後ろ',
      '乗降後の路線バスの後方',
      '発車する乗合バスの後ろ',
      '停留所で乗降後の路線バスの後ろ',
    ],
    another: ['貸切バス', '観光バス', '前にいる', '停留所ではない', '後ろにいない'],
    other,
  },
  'busstart.busSignal': {
    light: ['方向指示器', 'ウインカー', 'ウィンカー', '方向指示器です', 'ウィンカーです', 'ウインカーあり'],
    hand: ['手', '手です', '手信号', '手の合図', '手で合図'],
    none: ['なし', '出していない', '合図なし', 'いいえ', '合図はない'],
    other,
  },
  'busstart.busAbrupt': {
    normal: [
      '急な操作は不要',
      '急操作は不要',
      '急ブレーキも急ハンドルも不要',
      '普通に譲れる',
      '余裕がある',
      '急な操作なし',
    ],
    brake: ['急ブレーキ', '急な速度変更が必要', '急減速が必要', '急ブレーキが必要', '急に減速'],
    steer: ['急ハンドル', '急な方向変更が必要', '急ハンドルが必要', '急に進路を変える'],
    other,
  },
  'passcut.queueCause': {
    law: ['信号待ち', '赤信号', '踏切で一時停止', '法令', '一時停止の標識'],
    police: ['警察官の命令', '警官の命令', '警察官の停止命令'],
    danger: ['危険防止', '危険防止のため', '危険を避けるため'],
    other: [...other, '単なる渋滞'],
  },
  'passcut.queueState': {
    front: ['先頭', '停止中の先頭', '停止しようと徐行中', '停止中の車', 'その車が停止中'],
    line: ['後続の列', '後続', '列の後ろで徐行中', 'それに続いて停止中', 'それに続いて徐行中'],
    other,
  },
  'passcut.queueMove': {
    insert: ['割込み', '割り込み', '割り込む', '前に入る', '前に割り込む'],
    across: ['横切る', '前を横切る', '前方を横切る'],
    side: ['並ぶだけ', '横に並ぶだけ', '横に並ぶ'],
    other,
  },
  'passgain.rearMaximum': maximum,
  'passgain.rearSlower': slower,
  'yieldpass.rearMaximum': maximum,
  'yieldpass.rearSlower': slower,
  'yieldpass.yieldBands': {
    present: ['ある', 'あり', 'はい', '車両通行帯あり', 'あります'],
    absent: ['なし', 'ない', 'ありません', 'いいえ', '車両通行帯なし'],
    other,
  },
  'yieldpass.yieldRoom': {
    room: ['余地あり', '十分', '十分あります', '十分ある', '通れる余地がある', '十分にある'],
    tight: ['十分でない', '余地なし', '足りない', '狭い', '余地がない', 'ない', 'ありません'],
    other,
  },
}

type Candidate = string | undefined | false
function read(f: Facts, k: string, ...values: Candidate[]) {
  const result = new Set(values.filter((v): v is string => !!v))
  if (result.size === 1) f[k] = [...result][0]
}
function occurrences(q: string, re: RegExp) {
  return [...q.matchAll(re)].map(
    (m) =>
      [
        m[1],
        q.slice(0, m.index).slice(-16),
        q.slice(m.index! + m[0].length, m.index! + m[0].length + 14),
        m[0],
      ] as const,
  )
}
function gapFacts(q: string) {
  const f: Facts = {}
  const raw = smallNumbers(q)
    .replace(/毎時(?=\d)/g, '時速')
    .replace(/km(?:\/時|毎時)|kph|キロ(?:メートル)?毎時/gi, 'km/h')
  const speeds = occurrences(
    raw,
    /(?<![\d＋+−\-.,])(?:時速)?(\d{1,3})(?:km\/h|km毎時|キロメートル毎時|キロ(?:メートル)?|km)(?![a-z\d/])/gi,
  )
  if (speeds.length === 1) {
    const [v, before, after, unit] = speeds[0]
    const n = Number(v)

    if (
      (/^時速|km\/h$/i.test(unit) ||
        (unit.endsWith('キロ') && !/^(?:の車間|走って|先|走る予定)/.test(after))) &&
      !/^(?:先|さき|手前|地点|区間|走った|走行した|走る予定|進んだ|の道のり|の距離|離れ|移動|分|メートル先|あけ|空け|の渋滞|ごと)/.test(
        after,
      ) &&
      n >= 1 &&
      n <= 300 &&
      !/または|もしくは|か[0-9]|又は|から[0-9]|[〜~]|以上|以下|超|未満|くらい|ほど|じゃなく|ではなく|でなく|の標識|に(?:上げ|変え|落と|減速|変更)|^(?:の)?(?:制限|規制)/.test(
        after,
      ) &&
      !/標識|(?:(?:最高|制限|規制|指定)速度|速度制限)|前車|前(?:方)?の車|片道|約|看板|注意|後続|相手|標示|まで|走行距離|総距離|走行予定|長さ|残り|約|前方|[〜~]/.test(
        before.split(/[。?!;]/).at(-1) ?? '',
      ) &&
      !/(?:\d{1,3})[かとや、～~](?:時速)?\d{1,3}/.test(raw) &&
      !/時速\d+(?:km|キロ)?\d/.test(before)
    )
      f.gapSpeed = n
  }
  if (f.gapSpeed !== undefined && ![80, 100].includes(+f.gapSpeed)) return f
  if (
    !/(?:乾燥|乾いて|ぬれて|濡れて|雪|凍結).{0,4}(?:いない|ない|いません|ではなく|かどうか|か不明|じゃなく|わから|分から)/.test(
      q,
    )
  )
    read(
      f,
      'gapSurface',
      /乾燥路|乾いた(?:道|路面|道路)|路面(?:が|は|も)?(?:乾燥|乾いてい?る|乾いています|は乾いた)|路面乾燥/.test(
        q,
      ) && 'dry',
      /(?:雨で|雨のため)(?:路面(?:が|は|も)?|道(?:が|は)?)?[濡ぬ]れ|路面.{0,6}雨で[濡ぬ]れ|雨で路面がウェット/.test(
        q,
      ) && 'rain',
      /積雪|凍結|アイスバーン|雪道/.test(q) && 'other',
    )
  if (f.gapSurface === 'other') return f
  if (
    !/(?:新品|新しく|新し[いく]|摩耗|磨耗|すり減|減って).{0,5}(?:ではな|いない|ない|いません|じゃな|もなく|かどうか|か不明|分から|わから)/.test(
      q,
    )
  )
    read(
      f,
      'gapTyres',
      /(?:新品|新しい|新品の)タイヤ|タイヤ(?:は|が|も)?(?:新品|新しい)/.test(q) && 'new',
      /(?:すり減った|すりへった|摩耗した|磨耗した|摩耗)タイヤ|タイヤ(?:は|が|も)?(?:すり減|すりへ|摩耗|磨耗|減ってい?る)/.test(
        q,
      ) && 'worn',
    )
  return f
}
function tramFacts(q: string) {
  const f: Facts = {}
  read(
    f,
    'tramStop',
    /乗り?降り中|乗降中|乗降(?:の|する)ため|乗り?降りのため|乗客(?:が|を)(?:乗り降り|乗降|降りてい|乗ってい|乗せるため)|乗降客(?:が|は)?(?:いる|あり)|人が乗降してい|降車中/.test(
      q,
    ) && 'passengers',
    /(?:市電|都電|路面電車)(?:が|は)信号待ち|信号待ちの(?:市電|都電|路面電車)|(?:市電|都電|路面電車)(?:が|は)赤信号で停/.test(
      q,
    ) && 'signal',
  )
  if (f.tramStop === 'signal') return f
  if (
    !/安全地帯(?:が|は|の)?(?:あるか|ないか|かどうか|あるとは限ら|あると(?:は|も)言え|なのか|あれば|ありなら|なら|の有無|が分から|か不明|ではない|が不明)|安全地帯.{0,4}(?:か|と)な(?:い|し)場合/.test(
      q,
    )
  )
    read(
      f,
      'tramZone',
      /安全地帯(?:が|は|の|も)?(?:あり|ある|あって|あります|設けられてい(?:る|ます))/.test(q) && 'yes',
      /安全地帯(?:が|は|の|も)?(?:なし|なく|無い|無く|ない|ありません|設けられていない)/.test(q) && 'no',
    )
  if (f.tramZone === 'yes') return f
  if (
    !/(?:乗降客|乗り?降りする人|乗客|乗降する人).{0,6}(?:いるか|いないか|かどうか|不明|わから|分から)/.test(q)
  )
    read(
      f,
      'tramPeople',
      /(?:乗降客|乗り?降りする人|乗降する人)(?:が|の|は|も)?(?:いる|います|あり)|乗降中|乗り?降り中|(?:人|乗客)が(?:今)?(?:乗降|乗り降り)してい(?:る|ます)/.test(
        q,
      ) && 'yes',
      /(?:乗降客|乗り?降り(?:する|している)人|乗降(?:する|している)人)(?:が|は|も)?(?:いない|なし|いません|ゼロ)|誰も乗り?降りしていない|乗降する人はもういない/.test(
        q,
      ) && 'no',
    )
  if (f.tramPeople === 'yes') return f
  const raw = smallNumbers(q)
    .replaceAll('センチメートル', 'cm')
    .replaceAll('センチ', 'cm')
    .replaceAll('メートル', 'm')
  const lengths = occurrences(raw, /(?<![+\-−\d.,])(\d+(?:\.\d+)?(?:cm|m(?:\d+cm)?))(?![a-z\d])/gi)
  if (lengths.length === 1) {
    const [v, before, after] = lengths[0],
      n = centimeters(v)
    if (
      n !== undefined &&
      n <= 10000 &&
      /(?:左(?:側)?(?:に保てる|に|の|は|で|との)?(?:間隔|すき間|隙間|距離|余地)?|左側の路面電車との間隔)(?:を|は|が|には|約ではなく|:)?$/.test(
        before,
      ) &&
      !/^(?:以上|以下|未満|超|程度|くらい|ほど|前|先|後方|より|以内|ない|に満た|取れない|確保できない|あけられない|もない|じゃない|かどうか|か不明)/.test(
        after,
      ) &&
      !/(?:車間距離|停留所まで|横断歩道|道路幅|約|手前|右側).{0,3}$/.test(before)
    )
      f.tramGap = n
  }
  return f
}

function busFacts(q: string) {
  const f: Facts = {}
  if (/貸切バス|観光バス|乗合自動車ではない|停留所ではない/.test(q)) return { busPosition: 'another' }
  if (
    /路線バス|乗合バス|乗合自動車/.test(q) &&
    /停留所|バス停/.test(q) &&
    /乗降のため|乗降後|乗り?降りのため|乗客を(?:乗せた|降ろした|乗せて|降ろして)/.test(q) &&
    /(?:自分|こちら|自車|私)(?:の車)?(?:が|は)(?:その)?(?:路線)?(?:バスの)?後(?:方|ろ)|バスの(?:すぐ)?後(?:ろ|方)(?:を走|です|にい|で待|から)/.test(
      q,
    ) &&
    !/追い?越し中|後ろではない/.test(q)
  )
    f.busPosition = 'behind'
  const actor =
    /(?:路線バス|乗合自動車|バス)(?:が|は|の|から)?(?:発(?:進|車)(?:のため|時に|するとき|の)?|右の|右に|右へ|停留所から)?(?:合図|ウ[ィイ]ンカ|方向指示器|手(?:信号|で|を|の合図))/
  if (
    actor.test(q) &&
    !/(?:合図|方向指示器|手|ウ[ィイ]ンカ).{0,7}(?:か不明|したか|見えな|分から|わから|出すか|かどうか)|自分の(?:ウ|合)|私がウ|自車の合図/.test(
      q,
    )
  ) {
    const none =
      /(?:合図|方向指示器|ウ[イィ]ンカー?)(?:は|が|を|も)?(?:なし|なく|ない|ありません|出さず|出していない|しない|せず|していない|しなかった)/.test(
        q,
      )
    if (none && !/手で|手信号|ただし|だけは|代わりに/.test(q)) f.busSignal = 'none'
    if (!none)
      read(
        f,
        'busSignal',
        /ウ[ィイ]ンカー?|方向指示器/.test(q) && 'light',
        /手で合図|手信号|手の合図/.test(q) && 'hand',
      )
  }
  if (f.busSignal !== 'none') {
    const demand =
      /(?:急ブレーキ|急減速|急な速度変更)(?:が|は|を)?(?:必要(?:です|な|だ|。|$)|しないと|踏まないと|かけないと|踏む必要|せざるを得ない)|急にブレーキを踏まないと/
    const turn =
      /(?:急ハンドル|急な方向変更)(?:を|が|は)?(?:切らないと|必要(?:です|な|だ|。|$)|切る必要)|急に方向を変えないと/
    if (
      !/(?:急操作|急ブレーキ|急ハンドル|急減速).{0,9}(?:必要か|必要ないか|必要なの|ですか|いらないか|不明)/.test(
        q,
      )
    )
      read(
        f,
        'busAbrupt',
        demand.test(q) && 'brake',
        turn.test(q) && 'steer',
        /急な?操作(?:は|が)?(?:不要|いらない|必要ない|なく|なし)|急ブレーキも急ハンドルも(?:不要|いらない|必要ない|なし)|普通に譲れる/.test(
          q,
        ) && 'normal',
      )
  }
  return f
}

function queuing(q: string) {
  const f: Facts = {}
  read(
    f,
    'queueCause',
    /赤信号(?!ではない)|信号待ち|一時停止(?:の)?標識|踏切で一時停止/.test(q) && 'law',
    /警(?:察)?官(?:の|により)(?:指示|命令|停止命令)/.test(q) && 'police',
    /危険(?:を避ける|を防ぐ|防止)ため|危険防止のため/.test(q) && 'danger',
  )
  read(
    f,
    'queueState',
    /(?:信号待ちの|停止中の|赤信号で止まった|停止した)(?:列の)?(?:先頭(?:の車)?|1台目)|(?:命令|ため|で|踏切で一時)停止(?:中の|した|している)(?:車|自動車)(?![列両の]に続)|信号待ちの車(?!列|に続)/.test(
      q,
    ) && 'front',
    /それに続いて(?:停止|徐行)|続いて(?:停止|徐行)中|(?:信号待ち|停止中)の(?:後続車|列の後続車|[二2]台目)/.test(
      q,
    ) && 'line',
  )
  if (!/割り?込(?:ま|みをし)ない|横切らな|割り?込みを?避|割り?込みされた|割り?込まれ|横切られ/.test(q))
    read(
      f,
      'queueMove',
      /割り?(?:込|こ)み?|横入り|割って入/.test(q) && 'insert',
      /前(?:方)?を横切/.test(q) && 'across',
      /横に並ぶだけ/.test(q) && 'side',
    )
  return f
}
function caughtFacts(q: string, moving: boolean) {
  const f: Facts = {}
  if (moving) {
    if (!/車両通行帯.{0,7}(?:あるか|ないか|かどうか|数|かは|か不明|分から|わから)/.test(q))
      read(
        f,
        'yieldBands',
        /車両通行帯(?:が|は|の)?(?:あり|ある|あります|設けられてい(?:る|ます))/.test(q) && 'present',
        /車両通行帯(?:が|は|の)?(?:ない|なし|なく|ありません|設けられていない)/.test(q) && 'absent',
      )
    if (f.yieldBands === 'present') return f
    if (
      !/余地.{0,6}(?:足りるか|あるか|ないか|かどうか|不明|分から)|(?:一方通行で|一方通行の)中央まで/.test(q)
    )
      read(
        f,
        'yieldRoom',
        /(?:十分な|通れるだけの)余地(?:が|は)?(?:ある|あり)|余地(?:が|は)?十分(?:ある|です|あります|にある)/.test(
          q,
        ) && 'room',
        /(?:通れる|十分な|通行の)?余地(?:が|は)?(?:ない|なし|なく|足りない|不足|十分でない|ありません)/.test(
          q,
        ) && 'tight',
      )
    if (f.yieldRoom === 'room') return f
  }
  if (
    !/最高速度.{0,9}(?:かは|かどうか|不明|わから|分から|同じか高|高いか|高くはない|同じではな|同じじゃな)/.test(
      q,
    )
  ) {
    const law =
      /(?:相手|後(?:ろ|続|方)の?車|追い?[つ付]いた車)(?:の|は)法定最高速度(?:の方|のほう)?(?:が|は)?(?:自分(?:の車)?より)?/
    const clause = q.match(new RegExp(law.source + '(同じ|低い|高い)'))?.[1]
    read(
      f,
      'rearMaximum',
      (clause === '高い' ||
        /法定最高速度が(?:自分より)?高い車に追い?[つ付]かれ|法定最高速度は(?:相手|後ろの車)の(?:方|ほう)が高い/.test(
          q,
        )) &&
        'higher',
      (clause === '同じ' ||
        clause === '低い' ||
        /法定最高速度が(?:同じ|低い|同じか低い)車に追い?[付つ]かれ|法定最高速度(?:は|が|の)?同じ(?:[。?、でなだ]|$)/.test(
          q,
        )) &&
        'same',
    )
  }
  if (
    f.rearMaximum !== 'higher' &&
    !/遅い速度.{0,5}(?:続けるか|続けるべき|続けるのか|続ける必要|場合と)/.test(q)
  )
    read(
      f,
      'rearSlower',
      /(?:相手|後ろの車|後続車|追い?付いた車)より(?:も)?遅い速度(?:で|を)(?:引き続き進|走り続け|続け(?:る|ます))|相手より遅く走り続け/.test(
        q,
      ) && 'yes',
      /(?:遅い速度(?:で|を|は)?(?:続けない|走り続けない)|相手と同じ速度を続ける)/.test(q) && 'no',
    )
  return f
}
export function spacingFacts(id: string, text: string): Facts | undefined {
  if (!spacingIds.has(id)) return
  const q = (independentGap(text)?.distance ?? text).normalize('NFKC').replace(/\s/g, '')
  if (
    !q ||
    /かわからな|か分からな|かも[し知]れな|写真の|イラストの|選択肢の|決めつけないで|訂正|前言撤回/.test(q)
  )
    return {}
  if (id === 'highgap') return gapFacts(q)
  if (id === 'followgap') {
    const f: Facts = {}
    read(
      f,
      'gapPath',
      /(?:同じ|同一の?)進路(?:の|で|を走る|を進む)(?:車の|前車の)?(?:すぐ後ろ|直後)|前の車と同じ進路ですぐ後ろ|前車の真後ろ/.test(
        q,
      ) && 'direct',
      /別の進路で並走|隣の車線で並走|同じ進路ではない/.test(q) && 'another',
    )
    return f
  }
  if (id === 'tramstop') return tramFacts(q)
  if (id === 'busstart') return busFacts(q)
  if (id === 'passcut') return queuing(q)
  return caughtFacts(q, id === 'yieldpass')
}
