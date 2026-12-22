import { cycleClauses, cycleRequests } from '../router/cycle.ts'
import type { Facts } from '../engine.ts'

type Convert = (token: string) => number | undefined

// Label and unit are mandatory in a free-form question. The dedicated
// follow-up accepts a bare integer because it explicitly asks for cm.
export function dimensions(s: string, cm: Convert): Facts {
  if (
    /積載|荷物|箱|身長|道路幅|道幅|タイヤ|サドル|かご|カゴ|荷台|キャリア|数台|2台|二台|別の自転車|他の自転車|友人|知人|何(?:セ|c)|[±+−-]|[～〜~]|数センチ|足らず|弱|強|台ずつ|そうですか|四捨五入/.test(
      s,
    )
  )
    return {}
  const f: Facts = {}
  const labels = s.match(/全長|長さ|幅/g)
  const measured = [
    ...s
      .toLowerCase()
      .matchAll(
        /(全長|長さ|幅)(?:は|が|:|=|の)?(\d{1,4}(?:\.\d{1,2})?(?:cm|センチ(?:メートル)?|(?:m|メートル)(?:\d{1,2}(?:cm|センチ(?:メートル)?))?))(?![a-z0-9.]|センチ|メートル|と\d|か\d|、\d|から|まで|を超|より|くらい|ぐらい|の場合と|でなく)/g,
      ),
  ]
  if (measured.length !== labels?.length) return {}
  for (const [, label, token] of measured) {
    const key = label === '幅' ? 'wideCm' : 'longCm'
    const value = cm(token)
    if (Object.hasOwn(f, key) || !value || value > 9999) return {}
    f[key] = value
  }
  return f
}

// Never infer a compliant brake, reflector, tail lamp, unobstructed
// crossing, or a legally unavoidable detour just from its colloquial name.
export function cycleFacts(id: string, plain: string, cm: Convert): Facts {
  // A user already in the measurement form may answer with the exact
  // field label. No vehicle type is inferred for a free-standing question.
  if (
    id === 'cyclefit' &&
    /^車体の(?:長さ|幅)(?:は|が|:|=)?\d[\d.a-zA-Zセンチメートル]*(?:です)?[。.]?$/.test(plain)
  )
    return dimensions(plain, cm)
  const parts = cycleClauses(plain).filter((q) => cycleRequests(q).has(id))
  if (parts.length !== 1) return {}
  const s = parts[0]
  if (
    /以外|とは別|それとも|どっち|と違い|と比べ|の場合と|のときと|かどうか|か否か|か分から|としたら|と思う|はず|とはいえ|なのか|かもしれ|と言われ|のは本当|って本当|か分かり|か不確か|昔|以前|当時|違いは|では無い|でない|じゃ無い|だったら|どれが|未定|不確実|わからない|分からない|勘違い|だったけど|の一例|(?:なら|だった|(?<!普通自転車)です|いない|がある|だけ)か(?:[、,]|$)/.test(
      s,
    )
  )
    return {}
  const f: Facts = {}
  const assign = (key: string, candidates: Record<string, RegExp>) => {
    const hits = Object.entries(candidates).filter(([, pattern]) => pattern.test(s))
    if (hits.length === 1) f[key] = hits[0][0]
  }
  if (id === 'cyclefit') return dimensions(s, cm)
  if (id === 'cyclebrake') {
    if (
      !/つければ|あれば|すれば|必要|十分|だけで(?:良|い|足り)|外せば|効けば|だけで大丈夫|基準だけ|片方ずつ|交換|壊れ|故障/.test(
        s,
      )
    ) {
      assign('braking', {
        both: /(?:前輪と後輪|前輪も後輪も|前輪・後輪)(?:の両方|両方|の双方)?(?:に|とも|の)?(?:ブレーキ)?(?:が|は)?(?:効く|効いてい(?:る|ます)|作動する)(?!か|なら|こと|場合|必要)/,
        front:
          /(?:ブレーキ(?:が|は)?(?:効くのは|効くのが)?前輪(?:だけ|のみ)|前輪(?:だけ|のみ)に(?:ブレーキが)?効(?:く|いている)|後輪に(?:は)?ブレーキがなく前輪にだけある)/,
        rear: /(?:ブレーキ(?:が|は)?(?:効くのは|効くのが)?後輪(?:だけ|のみ)|後輪(?:だけ|のみ)に(?:ブレーキが)?効(?:く|いている)|前輪に(?:は)?ブレーキがなく後輪にだけある)/,
        none: /(?:ブレーキ|制動装置)(?:が|は|の)?(?:一切|全く|両方とも)?(?:ない自転車|ないまま|なしの自転車|なしで走|どちらも効かない|ゼロの自転車)/,
      })
    }
  } else if (id === 'cyclelamp') {
    if (
      !/夜と昼|昼夜|昼と夜|昼も夜も|夜も昼も|いつから|いつまで|何時|夜間になる|夜間の定義|日没(?:直)?前|日出(?:直)?後|日の出(?:直)?後|朝と夜/.test(
        s,
      )
    )
      assign('phase', {
        night: /夜間|夜道|夜中|夜明け前|(?:日没|日の入り)(?:直|の)?後|日出前|日の出前|夜に|夜は|深夜|夜の/,
        day: /日中|昼間|昼に|昼の|昼は/,
      })
  } else if (id === 'cyclerear') {
    if (
      !/あれば|あっても|あったら|必要な|付ければ|点ければ|つければ|付けると|取り付けると|点灯するなら|点け(?:た|る)|点灯中|つけている|尾灯付き|交換|後付け|付けたら/.test(
        s,
      )
    ) {
      if (
        /(?:反射板|反射器材|リフレクター)(?:は|の|が)?(?:付いていない|ついていない|無い|ない|なし)(?!と|のか|か)/.test(
          s,
        )
      )
        f.reflector = 'absent'
      if (
        /夜間|夜道|日没後|深夜|夜に|夜は/.test(s) &&
        !/日中|昼|トンネル|朝/.test(s) &&
        /(?:尾灯|テールライト)(?:を|は|が)?(?:消して|消灯中|なく|無く|なし|がない|をつけず|点けず|点灯せず|点灯させず|つけず)/.test(
          s,
        )
      )
        f.rearUse = 'off'
    }
  } else if (id === 'cyclepath') {
    if (
      /普通自転車(?!専用|道|かどうか|ですか)/.test(s) &&
      !/工事|専用通行帯|あれば|もし|あっても|あるなら|だとしたら/.test(s)
    )
      assign('way', {
        path: /自転車道(?:の|が)ある(?:道路|道|一般道|区間|公道)/,
        none: /自転車道(?:の|が)ない(?:道路|道|一般道|区間|公道)/,
      })
    if (/(?:自転車道以外|ほか|他|別)の車道を横断(?:したい|します|する時|するとき)/.test(s)) f.reason = 'cross'
  } else if (id === 'cyclecross') {
    if (!/設置予定|遠い|少し離れ|どれくらい|何メートル|あれば|あっても|あるか|ないときと|信号/.test(s))
      assign('band', {
        junction:
          /交差点(?:か|と|又は|または)?(?:その)?(?:の)?(?:付近|近く|そば)?に自転車横断帯(?:が|の)あ(?:る|ります)/,
        near: /交差点(?:ではない|から離れた|の外の|を離れた)(?:場所で|ところで|道路で)?[、,]?(?:その)?付近に自転車横断帯がある/,
        zebra: /(?=.*横断歩道)(?:近く|周囲|付近)に(?:は)?自転車横断帯(?:が|の)(?:ない|ありません|なく)/,
      })
    if (!/おそれがない|おそれはない|おそれがあるか|かもしれ|可能性|おそれがあれば/.test(s))
      assign('interference', {
        pedestrian: /歩行者の(?:正常な)?通行を妨げるおそれがあ(?:る|ります)/,
        vehicle: /(?:他|ほか)の(?:車両|車)の(?:正常な)?通行を妨げるおそれがあ(?:る|ります)/,
      })
  } else if (id === 'cycleturn') {
    if (!/矢印|専用信号|右左折|禁止|右折待ち|右折する車|左折する車|左折レーンから|右折レーンから/.test(s))
      assign('direction', {
        right: /右折(?!レーン|車線|専用)|右に曲が/,
        left: /左折(?!レーン|車線|専用)|左に曲が/,
      })
    if (!/あれば|あっても|あるか|設置予定|信号待ち|無視|点滅/.test(s)) {
      const noBand =
        /(?:交差点にも付近にも|(?:交差点と)?(?:その)?付近に(?:は)?|交差点にもその周囲にも)自転車横断帯(?:が|は)?(?:ない|なし|なく|ありません)/.test(
          s,
        )
      if (noBand)
        assign('corner', {
          open: /信号(?:機)?(?:が|の)?(?:ない|なし|なく|ありません)|無信号/,
          signal: /(?<!無)信号(?:機)?(?:がある|のある|あり|交差点|があります)/,
        })
      else if (/交差点(?:の(?:付近|そば|近く))?に自転車横断帯があ(?:る|ります)/.test(s)) f.corner = 'band'
    }
  }
  return f
}

export const cycleReplies: Record<string, Record<string, string[]>> = {
  'cyclefit.structure': {
    standard: ['構造条件を満たしけん引なし', '構造は適合、けん引なし'],
    body: ['構造基準を満たさない', '側車あり'],
    tow: ['けん引あり', 'リヤカーをけん引する', 'トレーラーを牽引する'],
  },
  'cyclebrake.braking': {
    both: ['両輪', '両方', '前輪と後輪', '前後とも効く'],
    front: ['前輪のみ', '前だけ', '前しか効かない'],
    rear: ['後輪のみ', '後ろだけ', '後輪しか効かない'],
    none: ['両方効かない', 'ブレーキなし', '装置がない'],
  },
  'cyclebrake.performance': {
    within: ['3m以内で円滑に停止', '規定条件で3m以内に円滑に停止できる'],
    far: ['3mを超える', '3m超', '3メートルを超える'],
    uneven: ['円滑に停止できない', '円滑に止まれない'],
  },
  'cyclelamp.phase': { night: ['夜', '夜間', '夜中', '日没後', '日の出前'], day: ['日中', '昼間', '昼'] },
  'cyclelamp.sight': {
    open: ['トンネル外で明るい', 'トンネル外で視界50m超', 'トンネル以外で明るい'],
    poor: ['暗く視界50m以下', '暗くて視界が50m以下', '濃霧で暗く視界50m以下'],
    lit: ['トンネル内の照明で前方50mまではっきり見え暗くない'],
    tunnel: ['照明のないトンネルで視界は50m超'],
  },
  'cyclerear.rearUse': {
    on: ['夜間で法令に従った尾灯を点灯中'],
    off: ['夜間で尾灯なし', '夜間で尾灯を消灯', '夜間で尾灯を点けていない'],
    day: ['昼間で夜間の点灯条件に当たらない'],
  },
  'cyclerear.reflector': {
    red: ['赤で反射光の基準を満たす'],
    orange: ['橙で反射光の基準を満たす'],
    other: ['反射光が白色', '反射光が赤でも橙でもない'],
    weak: ['反射光の基準を満たさない'],
    absent: ['反射器なし', '反射板なし', '反射器材なし'],
  },
  'cyclepath.way': {
    path: ['普通自転車で自転車道あり'],
    none: ['普通自転車で自転車道なし'],
    lane: ['自転車道なしで普通自転車専用通行帯あり'],
  },
  'cyclepath.reason': {
    normal: ['他の車道の横断もやむを得ない事情もない'],
    cross: ['ほかの車道を横断', '他の車道の横断'],
    necessary: ['やむを得ない事情を確認済み'],
  },
  'cyclecross.band': {
    junction: ['交差点付近に自転車横断帯あり', '交差点に自転車横断帯あり'],
    near: ['交差点から離れた場所で付近に自転車横断帯あり'],
    zebra: ['横断歩道で付近に自転車横断帯なし'],
  },
  'cyclecross.interference': {
    pedestrian: ['歩行者を妨げるおそれあり', '歩行者の通行を妨げるおそれがある'],
    vehicle: ['ほかの車を妨げるおそれあり', '車両の通行を妨げるおそれがある'],
    clear: ['歩行者も車も妨げるおそれがない'],
  },
  'cycleturn.direction': {
    right: ['右折', '右', '右に曲がる', '二段階右折'],
    left: ['左折', '左', '左に曲がる'],
  },
  'cycleturn.corner': {
    signal: ['信号ありで交差点と付近に自転車横断帯なし'],
    open: ['信号なしで交差点と付近に自転車横断帯なし'],
    band: ['交差点付近に自転車横断帯あり', '交差点に自転車横断帯あり'],
  },
}
