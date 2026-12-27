import { smallNumbers } from './numbers.ts'
import type { Facts } from '../engine.ts'
import {
  manoeuvreIds,
  turnLane,
  parkingTurn,
  circleWord,
  nonMotorDriver,
  manoeuvreSubject,
} from '../router/manoeuvres.ts'

const other = ['確認できない', '不明です', 'よくわからない', 'どちらか分からない']
const shared = {
  left: ['交差点を左折', '交差点で左折', '左折する交差点', '交差点で左に曲がる'],
  right: ['交差点を右折', '交差点で右折', '右折する交差点', '交差点で右に曲がる'],
  outLeft: ['左折して駐車場へ', '駐車場に左折', '道路外へ左折', '交差点以外で左折する'],
  outRight: ['右折して駐車場へ', '駐車場に右折', '道路外へ右折', '交差点以外で右折する'],
  other,
}
export const manoeuvreReplies: Record<string, Record<string, string[]>> = {
  'sigturn.indicatorTurn': { ...shared, uturn: ['転回', 'Uターン', 'ユーターン', 'Uターンする'] },
  'siglane.signalLane': {
    left: ['左', '左側', '左へ', '左の車線', '左に車線変更'],
    right: ['右', '右側', '右へ', '右の車線', '右に車線変更'],
    either: ['左右どちらも', '両方', '左右共通', '時期だけ', 'タイミングだけ'],
    other,
  },
  'siground.ringExit': {
    first: ['最初', '最初の出口', '一つ目', '1つ目', '第1出口', '1番目', '入ってすぐ'],
    later: ['2番目', '二番目', '二つ目', '2つ目', '2つ目以降', '第2出口', '3番目', '第3出口', '3つ目'],
    both: ['両方', 'どちらも', '両方を比べたい'],
    other,
  },
  'siglamp.signalTask': {
    left: ['左折', '左に車線変更', '左に移る'],
    right: ['右折', '転回', '右に車線変更', 'Uターン'],
    exit: ['環状交差点の出口', '環状交差点から出る', 'ラウンドアバウトを出る'],
    slow: ['徐行', '徐行するとき'],
    stop: ['停止', '止まる', '停車'],
    back: ['後退', 'バック', 'バックする'],
    other,
  },
  'lanechange.lanePurpose': {
    reason: [
      '必要あり',
      '必要',
      '必要がある',
      '右折のため',
      '左折のため',
      '工事を避けるため',
      '右折車線に入る',
    ],
    idle: ['理由なし', '理由なく', '意味もなく', 'みだりに変える', '必要がないのに変える'],
    other,
  },
  'lanechange.laneDanger': {
    clear: [
      'おそれなし',
      'おそれはない',
      '急な操作は不要',
      '後続車なし',
      '後ろに車はいない',
      '後続の車両等はいない',
    ],
    danger: [
      'おそれあり',
      '急操作のおそれあり',
      '急ブレーキをかけさせるおそれがある',
      '急ハンドルをさせそう',
    ],
    other,
  },
  'lanechange.laneLine': {
    yellow: ['同方向の黄実線', '同方向の黄色い実線', '車線境界の黄色の実線', '同じ向きの車線を区切る黄線'],
    parallel: [
      '白と黄で自分側は黄色',
      '黄白で自分側が黄',
      '自車側が黄の二重線',
      '自分の側は黄色の実線でもう一方は白',
    ],
    none: ['禁止標示なし', '自分側の禁止標示なし', '自分の側に規制はない', '自分側は進路変更禁止でない'],
    center: ['中央線', 'センターライン', '対向車線との境', '反対車線との中央線'],
    ahead: ['注意喚起表示だけ', '予告だけ', 'この先の規制を知らせる表示'],
    other,
  },
  'lanechange.laneException': {
    normal: [
      '右折のため',
      '左折のため',
      '右折の準備',
      '右折車線に入るだけ',
      '渋滞を避けるため',
      '例外なし',
      '特になし',
    ],
    blocked: ['工事で通れない', '工事で車線が使えない', '障害物で通行不能', '道路の損壊で通れない'],
    yield: ['40条で緊急自動車に譲る', '法40条に従う', '法40条に従って寄る'],
    return: ['通れなかった通行帯に通行区分に従って戻る', '工事の後に指定通行区分へ戻る'],
    other,
  },
  'turnpath.turnPlace': { ...shared, circle: ['環状交差点', 'ラウンドアバウト'] },
  'turnpath.turnArrows': {
    plain: ['指定なし', '指定はない', 'ない', 'ありません', 'いいえ', '指定通行区分なし'],
    arrows: ['指定あり', '指定がある', 'ある', 'はい', '指定通行区分あり', '右折専用車線あり'],
    other,
  },
  'turnpath.turnStreet': {
    one: ['一方通行', '一通', '一方通行の道'],
    two: ['対面通行', '相互通行', '双方向', '一方通行じゃない', '一方通行ではない'],
    other,
  },
  'laneassist.followMove': {
    cross: ['交差点の右折のために寄る', '交差点で左折するために寄る', '交差点で右折のため中央へ'],
    exit: ['道路外に出るために寄る', '駐車場へ入るため寄る', '店に入るために寄る'],
    arrow: ['指定通行区分に従う', '指定車線に入るため'],
    ordinary: ['普通の車線変更', '普通の進路変更', 'どれでもない車線変更'],
    other,
  },
  'laneassist.followSign': {
    seen: ['合図あり', '合図した', 'ウインカーを出した', 'ウィンカーを出した', '手で合図した'],
    none: ['合図なし', '合図していない', '手も方向指示器も使っていない'],
    other,
  },
  'laneassist.followAbrupt': {
    yes: ['急操作が必要', '急な操作が必要', '急ブレーキが必要', '必要', 'はい'],
    no: ['急操作は不要', '急な操作なし', '必要ない', 'いいえ', '不要'],
    other,
  },
}

function unique(values: (string | undefined | false)[]) {
  const options = [...new Set(values.filter((x): x is string => !!x))]
  return options.length === 1 ? options[0] : undefined
}
function tentative(s: string) {
  return /例[えへ]ば|例として|(?<!手|秒|分|m|日)前は|以前は|かもしれない|かも知れない|のはず|不確か|かどうか|曖昧|あいまい|見間違|不明|わから|分から|覚えてい?ない|かもしれ|かも知れ|多分|たぶん|ような気が|おそらく|はっきりしない|訂正|取り消し|とは限ら|の場合と|比べて|または|あるいは|もしくは|と仮定するなら|じゃなく|ではなく|[?？].{1,20}なら/.test(
    s,
  )
}
function direction(q: string) {
  const s = q.replace(/[左右]折(?:専用|用)?(?:レーン|通行帯|車線)/g, '').replace(/右左折|左右折/g, '')
  if (/(?:右折|左折|転回|[Uu]ターン)(?:は|を)?(?:しな|ではな|しません)|右左折|左右折|右か左|左か右/.test(q))
    return
  return unique([
    /左折|左(?:に|へ)曲が/.test(s) && 'left',
    /右折|右(?:に|へ)曲が/.test(s) && 'right',
    /転回|[Uuユ]ー?ターン/.test(s) && 'uturn',
  ])
}
function turnSite(q: string) {
  if (circleWord.test(q)) return
  const d = direction(q)
  if (!d) return
  if (d === 'uturn') return d
  if (/(?:駐車場|駐車場の出口|車庫|店|敷地|路外|道路外)(?:を出|から)|(?:右折|左折)禁止/.test(q)) return
  const out =
    parkingTurn.test(q) ||
    /交差点(?:で|じゃ|と)?(?:はな[いく]|ない|以外)|交差点外|道路に面した(?:店|駐車場)/.test(q)
  if (out && /交差点(?:で|から|を)(?!は?な)/.test(q)) return
  if (out) return d === 'left' ? 'outLeft' : 'outRight'
  if (/交差点|十字路|丁字路|[Tt]字路|三[さ叉差]路|四[つッ]角/.test(q)) return d
}
function lateral(q: string) {
  if (/右か左|左か右|左右どちらも|共通|左右どちらでも/.test(q)) return 'either'
  if (/[左右]に(?:は)?寄(?:せ|ら)な|車線変更しない|進路変更しない|変更せず/.test(q)) return
  return unique([
    /(?:進路|車線)変更(?:のとき|で)左の(?:ウ[ィイ]ンカー|方向指示器)|左(?:側)?(?:に|へ)(?:の)?(?:車線|進路|レーン|移|変更|寄)|左(?:の|側の?)?(?:車線|レーン)[にへ]|(?:進路|車線)(?:を|変更で)左(?:に|へ)|左折(?:用|専用)?(?:車線|レーン)(?:に|へ)入/.test(
      q,
    ) && 'left',
    /(?:進路|車線)変更(?:のとき|で)右の(?:ウ[ィイ]ンカー|方向指示器)|右(?:側)?(?:に|へ)(?:の)?(?:車線|進路|レーン|移|変更|寄)|右(?:の|側の?)?(?:車線|レーン)[にへ]|(?:進路|車線)(?:を|変更で)右(?:に|へ)|右折(?:用|専用)?(?:車線|レーン)(?:に|へ)入/.test(
      q,
    ) && 'right',
  ])
}
function exitNumber(q: string) {
  if (/出口[をがは]?(?:未確認|不明|決めていない)|標識.{0,5}(?:見え|な[いか])|駅前|ロータリー/.test(q)) return
  if (/両方|出口による|違い|どちらも|比[べ較]|[一1]つ目以降/.test(q)) return 'both'
  // Distinguish "最初と2つ目" (compare) from "最初か2つ目" (undecided)
  // and "最初の出口を通過" (already past the first one).
  const mention =
    /(?:最初|(?<![0-9])[一1](?:つ|番)(?:目|め)|第[一1])(?:の?出口)?(?:を(?:過ぎ|通り過ぎ|通過|越え)|の次|ではな|じゃな)/g
  const remaining = q.replace(mention, ' ')
  const later =
    remaining !== q || /(?:[2-9]|[二三四五六七八九])(?:つ|番)(?:目|め)|第[2-9二三四五六七八九]出口/.test(q)
  const first =
    /最初(?:の出口|に出|と|か|、)|入っ(?:た|て)(?:ら)?(?:すぐ|直後)|(?<![0-9])[一1](?:つ|番)(?:目|め)|第[一1]出口/.test(
      remaining,
    )
  if (first && later) {
    if (/(?:最初|[目め]|出口)(?:と|、|及び|および|・)(?:次|最初|第|[1-9一二三四五六七八九])/.test(q))
      return 'both'
    return
  }
  if (first) return 'first'
  if (later) return 'later'
  return 'both'
}
function speedValue(text: string) {
  const q = text.replace(/[〇零一二三四五六七八九十百]+(?=キロ|km)/gi, smallNumbers)
  // A maximum, a mere example, or a choice of speeds is not a speed assumption.
  // Require an entire measurement. Never use a valid-looking prefix of 60.5 km/h.
  if (
    /[-−+±～~〜→]|から.{0,12}(?:まで|に加速|に減速)|(?:制限|規制|指定|最高|最低|法定)(?:の)?(?:時速|速(?:度)?)|上限|下限|加速|平均|減速|停止中|低速|停車中|秒速|マイル|mph|およそ|程度|だいたい|前後|約[0-9]|[0-9][.,/、][0-9]|[0-9](?:km(?:\/h)?|キロ(?:メートル)?)?(?:以上|以下|未満|程度|超|近く|[くぐ]らい|ほど|くらい|弱|強)/i.test(
      q,
    )
  )
    return
  if (
    /[0-9](?:キロ(?:メートル)?|km(?:\/h)?)?(?:と|か|かまたは|、|,|から|[／/]|もしくは|ないし)(?:時速|毎時)?[0-9]+(?![0-9]|秒|メートル|m(?!ph))/i.test(
      q,
    )
  )
    return
  const values = [
    ...q.matchAll(
      /(?:時速|毎時)(?:は|が)?(\d+)(?:km(?:\/h|毎時)?|キロ(?:メートル)?(?:毎時)?)?(?![0-9a-z]|秒|メートル|分|円|キロ)|(?<![0-9])([0-9]+)(?:km\/h|km毎時|キロ毎時|キロ(?:メートル)?(?=で|の場合|なら))(?![0-9a-z])/gi,
    ),
  ]
  if (values.length !== 1) return
  const token = values[0][1] ?? values[0][2]
  if (token.length > 3) return
  const v = Number(token)
  if (v >= 1 && v <= 120) return v
}
function lamps(q: string) {
  const d = direction(q),
    l = lateral(q)
  return unique([
    circleWord.test(q) && /(?:出|出口)/.test(q) && 'exit',
    /徐行/.test(q) && 'slow',
    /停止(?!線|位置)|止まる|停車/.test(q) && 'stop',
    /後退|バック/.test(q) && 'back',
    !circleWord.test(q) && (d === 'uturn' ? 'right' : d),
    !circleWord.test(q) && l !== 'either' && l,
  ])
}
function street(q: string) {
  if (
    /(?:右折|曲がっ)(?:して|する先|た先|した先|た後|たら).{0,6}一方通行|一方通行(?:道路|の道)?(?:へ|に)(?!つい)/.test(
      q,
    )
  )
    return
  if (/一方通行(?:では|じゃ|で)な[いく]/.test(q)) return 'two'
  return unique([
    /一方通行|一通(?:の道|から)/.test(q) && 'one',
    /対面通行|相互通行|双方向通行/.test(q) && 'two',
  ])
}
function approach(q: string, t: string | undefined) {
  const f: Facts = {}
  if (!t || t === 'uturn') return f
  f.turnPlace = t
  if (t === 'circle' || t === 'outLeft') return f
  if (t !== 'outRight') {
    if (
      /(?:指定通行区分|(?:通行区分|方向別|進行方向)の指定)(?:が|は|の)?(?:無し|なし|ない|ありません)|通行区分(?:に|が)?指定(?:が|は)?ない/.test(
        q,
      )
    )
      f.turnArrows = 'plain'
    else if (
      /(?:指定通行区分|方向別通行帯|右折専用車線|左折専用車線)(?:が|は|の)?(?:ある|あります|あり)|通行区分が指定されてい[るま]/.test(
        q,
      )
    )
      f.turnArrows = 'arrows'
  }
  const s = street(q)
  if (s && (t === 'outRight' || (t === 'right' && (!f.turnArrows || f.turnArrows === 'plain'))))
    f.turnStreet = s
  return f
}

function marking(q: string) {
  if (
    /黄(?:色)?(?:の)?(?:実線|線|側)?(?:で[はも]?|じゃ|と[はも]?言え)な|線の色が不明|自分側.{0,8}わからない|色が薄い|かすれ|消えかけ|見えない/.test(
      q,
    )
  )
    return
  if (
    /(?:自分|自車|こちら|走行中|自分の通行帯|自分の車線|自分の側)(?:の)?(?:車線)?(?:側)?(?:の線)?[はがにの]?白|白(?:色)?側/.test(
      q,
    ) &&
    !/自分側に進路変更禁止の標示はない/.test(q)
  )
    return
  if (/矢羽根|注意喚起表示|予告(?:表示|の線|だけ)|この先の進路変更禁止を/.test(q)) return 'ahead'
  if (/中央線|センターライン|対向車線との(?:境|線)/.test(q)) return 'center'
  if (
    /(?:自分|自車|こちら)(?:の)?側.{0,6}(?:進路変更禁止の(?:標示|規制)(?:は|が)?な[いし]|禁止標示なし)|進路変更禁止の標示(?:は|が)?(?:なし|ない|ありません)/.test(
      q,
    )
  )
    return 'none'
  if ((q.includes('白') && q.includes('黄')) || /二重線|2重線/.test(q)) {
    if (/(?:自分|自車|こちら|走行中)(?:の)?(?:車線)?側(?:の線)?[はがにの]?黄(?:色)?(?!ではな|じゃな)/.test(q))
      return 'parallel'
    return
  }
  if (
    /車両通行帯(?:の境|を区切)|車線(?:の)?境界|同じ(?:方向|向き)|同方向|同一方向/.test(q) &&
    /(?:黄色?い?(?:の)?(?:実線|線|車線|境界線)|黄(?:色)?い?[^、。?]{0,6}実線)/.test(q)
  )
    return 'yellow'
}
// "後続車はいない" and "後続車に急な操作をさせる" must not
// cancel out in either order. A driver's own braking proves neither.
function behindImpact(q: string) {
  if (!/後続|後ろ|後方/.test(q)) return
  if (
    /(?:私|自分|こちら|前車)(?:が|は).{0,10}急|いない(?:とは|わけ|のでは|か)|(?:な[いし]|ありません)(?:と(?:は|言え)|わけでは|か|とは|のか|ですか)|(?:させる|必要)(?:の)?(?:か|わけでは|とは|だろう)|可能性はゼロとは|おそれがないわけ/.test(
      q,
    )
  )
    return
  const noCars =
    /(?:後続(?:車両等|車)|後ろ(?:から来る車両等|に(?:車両等|車)))(?:が|は)?(?:いない|なし|ありません)/
  const free =
    /(?:後続(?:車両等|車)|後ろ(?:の車|からの車)|後方の車)(?:には?|が|は)?急(?:な操作|操作|ブレーキ|ハンドル|な減速|な方向変更|な速度変更)(?:など|等)?(?:を)?(?:かけ)?させる(?:おそれ|恐れ|心配|必要)(?:が|は)?(?:な[いし]|ありません)/
  const risk =
    /(?:後ろ|後方|後続)[^。、?]{0,12}急(?:ブレーキ|ハンドル|な操作|な減速|な方向変更|な速度変更|操作)(?:等|など)?(?:を)?(?:かけ|切ら)?(?:させ(?:る|そう)|せる|が必要)|後続車が急ブレーキをかけ(?:そう|るおそれ|る恐れ)/
  if (noCars.test(q) || free.test(q)) {
    const rest = q.replace(noCars, '').replace(free, '')
    if (/急|後続|後方|後ろ|見落と|死角|追突|接近|しかし|だが|だけど|でも|おそれ|恐れ|可能性/.test(rest))
      return
    return 'clear'
  }
  if (
    risk.test(q) &&
    !/させ(?:ない|ず|ぬ)|(?:おそれ|恐れ|必要)(?:が|は)?な(?:い|し|く|かった)|させる(?:か|とは)|必要ありません|急(?:な操作|操作|ブレーキ|ハンドル)(?:が|は)?不要/.test(
      q,
    )
  )
    return 'danger'
}
function laneFacts(q: string): Facts {
  if (/みだりに(?!は|では)|理由(?:も|が)?な(?:く|し|いのに)|意味もなく/.test(q))
    return { lanePurpose: 'idle' }
  const f: Facts = {}
  const blocked =
    /(?:工事|障害物?|損壊|通行止).{0,15}(?:通[れ行](?:でき)?ない|使えない|通行不能|通れなく)/.test(q) &&
    !/(?:隣|先|対向|別|他|左隣|右隣)(?:の)?(?:車線|レーン|通行帯)?(?:は|が|で)通|(?:通れない|通行できない|使えない)(?:わけではな|ことはな|のではな)|工事が終|通れる|通れるが|工事はない/.test(
      q,
    )
  const emergency = /(?:道路交通法|道交法|法)?(?:第)?40条(?:の規定)?に(?:従|したが)/.test(q)
  const back = /(?:工事|障害|法40条).{0,20}(?:通行区分|区分どおり|指定通行帯).{0,8}戻/.test(q)
  const need =
    blocked ||
    emergency ||
    back ||
    /(?:進路変更|車線変更)(?:の必要がある|が必要|しないといけない)|必要な(?:車線変更|進路変更)|(?:右|左)折(?:のため|するため|の準備)/.test(
      q,
    )
  if (
    need &&
    !/(?:必要|右折|左折)(?:がない|でない|ありません|はない|ではない|ない|しない)|必要(?:です|なの)?か/.test(q)
  )
    f.lanePurpose = 'reason'
  const impact = behindImpact(q)
  if (impact) f.laneDanger = impact
  if (impact === 'danger') return f
  const line = marking(q)
  if (line) f.laneLine = line
  if (line === 'yellow' || line === 'parallel') {
    if (back) f.laneException = 'return'
    else if (emergency && !blocked) f.laneException = 'yield'
    else if (blocked && !emergency) f.laneException = 'blocked'
    else if (
      !/緊急|消防車|救急車|障害|法40条|工事|損壊/.test(q) &&
      ((turnLane.test(q) && /入りたい|入る|移る/.test(q)) || /右折の準備|左折の準備|渋滞を避け/.test(q))
    )
      f.laneException = 'normal'
  }
  return f
}
function frontFacts(q: string): Facts {
  const f: Facts = {}
  const d = direction(q)
  if (/(?:普通|通常|一般)の(?:車線|進路)変更/.test(q)) return { followMove: 'ordinary' }
  const m = unique([
    d && /寄|よせ/.test(q) && /交差点/.test(q) && 'cross',
    d && /寄|よせ/.test(q) && parkingTurn.test(q) && 'exit',
    /指定通行区分に従|指定車線に入/.test(q) && 'arrow',
  ])
  if (m) f.followMove = m
  const noSign =
    /合図(?:を)?(?:していない|せず|なし|がない|はない|しなかった|出していない)|ウ[ィイ]ンカー(?:を)?(?:出していない|なし)/.test(
      q,
    )
  const hasSign =
    /(?:合図|ウ[ィイ]ンカー)(?:を)?(?:出した|した|して|出して|あり|がある|をした|点けて)(?!も|な|いな|か|とは|のか|ません|おらず)/.test(
      q,
    )
  if (noSign && hasSign) return f
  if (noSign) {
    f.followSign = 'none'
    return f
  }
  if (hasSign) f.followSign = 'seen'
  const no =
    /急(?:な操作|操作|ブレーキ|ハンドル)(?:が|は|の必要は)?(?:不要|必要ない|いらない|必要ありません|しなくていい)(?!とは|わけでは|のか|か|ですか|だろう)/.test(
      q,
    )
  const yes =
    /急(?:な操作|操作|ブレーキ|ハンドル)(?:が|は)必要(?:になる|です|だ|となる|[。?、]|$)(?!か|ろう|とは|とは限らない)/.test(
      q,
    )
  if (
    no !== yes &&
    !/必要(?:なの)?か|必要ですか|かもしれ|(?:ない|不要|必要)(?:とは|とまでは)|おそらく/.test(q)
  )
    f.followAbrupt = no ? 'no' : 'yes'
  return f
}
export function manoeuvreFacts(id: string, input: string): Facts | undefined {
  if (!manoeuvreIds.has(id)) return
  const q = manoeuvreSubject(input.normalize('NFKC').replace(/\s/g, ''))
  if (!q || nonMotorDriver(q) || tentative(q)) return {}
  const turn = turnSite(q)
  if (id === 'sigturn') return turn ? { indicatorTurn: turn } : {}
  if (id === 'siglane') {
    const side = lateral(q)
    if (side) return { signalLane: side }
    return /どっち|どちら|向き|左右どちら|方向は|右か|左か|(?:進路|車線)変更か/.test(q)
      ? {}
      : { signalLane: 'either' }
  }
  if (id === 'siground') {
    const ringExit = exitNumber(q)
    return ringExit ? { ringExit } : {}
  }
  if (id === 'siglamp') {
    const t = lamps(q)
    return t ? { signalTask: t } : {}
  }
  if (id === 'sigscale') {
    const n = speedValue(q)
    return n ? { signalSpeed: n } : {}
  }
  if (id === 'turnpath') return approach(q, circleWord.test(q) ? 'circle' : turn)
  if (id === 'lanechange') return laneFacts(q)
  return frontFacts(q)
}
