import type { Facts } from '../engine.ts'
import { elapsedAlcohol, straightAndTurn } from '../router/road-scenes.ts'
import { travelClauses, travelRequests } from '../router/travel.ts'

// Only one positive, local observation per field. A possible speed mentioned
// as a question is not evidence of a posted limit. Missing exceptions, safe
// stopping distance, direction and vehicle type require confirmation.
function one(s: string, candidates: Record<string, RegExp>) {
  const matches = Object.entries(candidates).filter(([, re]) => re.test(s))
  return matches.length === 1 ? matches[0][0] : undefined
}
export function travelFacts(id: string, plain: string): Facts {
  const parts = travelClauses(plain).filter((p) => travelRequests(p).has(id))
  if (parts.length !== 1) return {}
  const s = parts[0]
  const f: Facts = {}
  if (
    /以外|とは別|それとも|どっち|ではなく|じゃなく|と違い|(?:の場合|時|とき)と|どれか|比べ|かどうか|か否か|か分から|だったか|か忘れ|だったら|と仮定|と思う|はず|の場合なら|なのか|ならば|ですか[、,]|していない|してない|しなかった/.test(
      s,
    )
  )
    return f
  const set = (field: string, value: string | undefined) => {
    if (value) f[field] = value
  }
  if (id === 'lightphase') {
    const multi = straightAndTurn.test(s)
    if (/警察官|手信号|押して|すでに|途中|横断中|斜め|引き返/.test(s)) return f
    if (!multi && /専用|右折|左折/.test(s)) return f
    if (/専用/.test(s) && !/歩行者用信号|人の形/.test(s)) return f
    const colors = s.match(/赤|黄|青/g) ?? []
    const person = /人(?:の形|形)|歩行者(?:用|信号)/.test(s)
    const cycle = /自転車|チャリ/.test(s)
    const walking = /歩行者(?!用|信号)|徒歩|歩いて/.test(s)
    const car = /(?<!転)(?:自動車|乗用車|普通車|車で直進|車が直進|車は直進)/.test(s)
    if (!multi && Number(cycle) + Number(walking) + Number(car) === 1) {
      if (walking) f.traveler = 'walk'
      if (car && /直進/.test(s)) f.traveler = 'car'
      if (cycle && /車道/.test(s) && /直進/.test(s) && !person) f.traveler = 'cycle'
      if (person && /普通自転車/.test(s) && /横断歩道/.test(s) && /直進/.test(s)) f.traveler = 'crossing'
    }
    if (colors.length !== 1 || /矢印|点滅しな|点滅し[てた]いな|点滅なし|点灯と|点灯から|変わる前/.test(s))
      return f
    const blinking = /点滅|チカチカ/.test(s)
    if (/点滅.{0,4}(?:かわから|かどうか|でしたか|するか)|色盲|見えな|見づら/.test(s)) return f
    if (person) {
      if (colors[0] === '青') f.lamp = blinking ? 'walkBlink' : 'walkGreen'
      if (colors[0] === '赤' && !blinking) f.lamp = 'walkRed'
    } else if (blinking) {
      if (colors[0] === '赤') f.lamp = 'blinkRed'
      if (colors[0] === '黄') f.lamp = 'blinkAmber'
    } else if (colors[0] === '赤') f.lamp = 'red'
    else if (colors[0] === '青') f.lamp = 'green'
    else if (walking || /安全に(?:停止できる|止まれる)/.test(s)) f.lamp = 'amber'
    else if (/近すぎ|直前|近く/.test(s) && /安全に(?:は)?(?:停止できな|止まれな)/.test(s)) f.lamp = 'near'
  }
  if (id === 'speedlimit') {
    if (
      /(?:変わ|切り替|時間帯|解除|終点|始点|補助標識|路側帯|季節|雨天|一時的|臨時|工事中|例外|緊急|けん引|牽引|可能性|見えない|見えなかっ)/.test(
        s,
      )
    )
      return f
    // "生活道路", "1車線" and "中央線なし" alone do not determine the category.
    if (
      /一般道/.test(s) &&
      /普通乗用車|普通車/.test(s) &&
      !/専用道|(?<!最)高速|分離帯|なく|なし|ない/.test(s.replace(/指定(?:が|は)?(?:なし|ない)/g, ''))
    ) {
      if (/(?:中央線|センターライン|車両通行帯)(?:が|の)?(?:ある|あり|有り)/.test(s)) f.zone = 'line'
    }
    const no =
      /(?:最高速度の?)?指定(?:が|は)?(?:ない|なし|無し|ありません)(?:ことを確認|と確認|です(?!か)|の一般道|の生活道路|で[、,]|[、,]|$)/.test(
        s,
      )
    const limits = [
      ...s.matchAll(
        /(?:最高速度|制限速度|指定速度|速度制限)?の?(?:標識|標示|指定速度|速度指定|最高速度の指定)(?:の数字)?(?:が|は|に|で)(?:時速)?([1-9]\d{1,2})(?:km\/h|キロ(?:メートル)?)(?:の指定|の道路|と表示|だった|です|でした|[、,]|で[、,])(?!か|が違|と仮定|という話|と書いてない)/gi,
      ),
    ]
    if (
      no &&
      limits.length === 0 &&
      !/指定あり|標識(?:が|は|に)?(?:ある|あり|\d)|標示(?:が|は|に)?(?:ある|あり|\d)/.test(s)
    )
      f.posted = 'none'
    if (
      !no &&
      limits.length === 1 &&
      (s.match(/\d+/g) ?? []).length === 1 &&
      /^(?:[2-9]0|1[012]0)$/.test(limits[0][1])
    )
      f.posted = 'k' + limits[0][1]
  }
  if (id === 'seatbelt') {
    set(
      'seat',
      one(s, {
        driver: /運転席|運転者(?:の|自身|は|も)/,
        front: /助手席/,
        rear: /後(?:部座席|席|ろの席|ろの座席)/,
      }),
    )
    if (
      /(?:例外|特別な事情)(?:は|が)?(?:なし|無し|ありません)/.test(s) &&
      !/妊娠|負傷|病気|療養|後退|バック|幼児|子ども|子供|赤ちゃん|チャイルド|乳児|障害/.test(s)
    )
      f.beltCase = 'normal'
  }
  if (id === 'drivephone') {
    if (
      /乗客|ハンズフリー|子どもが|同乗者|通話せず|電話せず|電話では|助手席|車から降り|イヤホン|自動運転|(?:通話|注視|停車|停止)しな(?!がら)/.test(
        s,
      )
    )
      return f
    const moving =
      /走行中|運転しながら|走りながら|走ってい|走行時|走行しながら/.test(s) ||
      (/(?:自転車|チャリ)(?:を運転|に乗る|をこぐ|を漕ぐ)/.test(s) &&
        /(?:見|み|使い|電話し|通話し|操作し)ながら|運転中|運転を?して|運転時/.test(s) &&
        !/乗る前|運転(?:の)?(?:前|後)|運転する人に|乗る人に|停ま|押して|降り/.test(s))
    const stopped = /完全(?:に)?停(?:止|車)(?:中|してい|した状態|してから)/.test(s)
    if (stopped && !moving && !/発進|動い/.test(s)) f.moving = 'stopped'
    if (moving && !stopped && !/信号待ち|一時停止|停車|止まっ|停止中/.test(s)) {
      set(
        'moving',
        one(s, {
          car: /自動車|普通車|乗用車|(?<!転)車で走行|走行中の車で/,
          moped: /原付|原動機付自転車/,
          cycle: /(?<!付)自転車|チャリ/,
        }),
      )
    }
    const call = /通話/.test(s)
    const view = /注視/.test(s)
    if (view && !call && !/注視に(?:なる|当たる)|注視と(?:は|いう)|(?:何|[0-9]+)秒/.test(s))
      f.phoneUse = 'screen'
    if (
      call &&
      !view &&
      !/緊急|救[急助護]|通報|119|110|やむを得|事故|急病|災害/.test(s) &&
      /手(?:で|に)持(?:って|ち)|手持ち|手で保持/.test(s)
    )
      f.phoneUse = 'call'
  }
  if (id === 'drivealcohol') {
    if (
      /貸|借|渡す|同乗|送(?:迎|って|る)|提供|勧め|飲ませ|出す|乗せ|知って|家族|友達|友人|他人|人に|代行/.test(
        s,
      )
    )
      return f
    if (
      elapsedAlcohol.test(s) ||
      /翌朝|次の朝|明朝|仮眠|翌日|何時間|時間後|寝た|寝て|一晩|二日酔い|残って/.test(s)
    )
      f.scene = 'morning'
    else if (
      /酒気を帯び(?:て|た)|酒気帯びで|酔ったまま|酒を飲みながら|(?:自転車|チャリ)(?:で|の|での|でも|なら|であれば|だったら)?飲酒運転/.test(
        s,
      ) &&
      !/何時間|抜け|原動機付|原付|飲酒運転(?:防止|対策|の定義|とは)|飲酒運転に(?:当た|あた|なる|なり)|[車]を押/.test(
        s,
      )
    )
      set('scene', one(s, { drive: /自動車|普通車|乗用車|(?<!転)車を運転/, cycle: /自転車|チャリ/ }))
  }
  if (id === 'hardbrake') {
    set('decel', one(s, { stop: /急停止|急に停止/, slow: /急減速|急激に速度を落と/ }))
    if (
      /危険(?:を防ぐため|防止のため|を避けるため)に?やむを得ず/.test(s) &&
      !/ほかに|他に|本当に|本当は/.test(s)
    )
      f.necessity = 'unavoidable'
  }
  if (id === 'sidebyside') {
    const n = s.match(/[0-9一二三四五六七八九十]+台/g)
    if (
      n?.length === 1 &&
      !/もう[1一]台|他に|ほかに|自分のほか|仲間が|友達が|2台ずつ|[台人]ずつ|追加/.test(s)
    ) {
      if (/^(?:[3-9]|[三四五六七八九十]|[1-9]\d)台$/.test(n[0])) f.formation = 'many'
      if (
        /^(?:2|二)台$/.test(n[0]) &&
        /(?:2|二)台とも普通自転車|普通自転車(?:だけ)?(?:が|を|の|で)?(?:2|二)台/.test(s)
      )
        f.formation = 'pair'
    }
    set(
      'permission',
      one(s, {
        yes: /並進可の(?:標識|標示|指定)(?:が|の)?(?:ある|あり|有り)/,
        no: /並進可の指定(?:は|が)?(?:ない|なし|無し|ありません)/,
      }),
    )
  }
  return f
}

export const travelReplies: Record<string, Record<string, string[]>> = {
  'lightphase.traveler': {
    car: ['車で直進', '自動車の直進'],
    cycle: ['自転車で車道を直進'],
    walk: ['歩行者', '歩いて渡り始める', '徒歩で横断'],
    crossing: ['普通自転車で横断歩道を直進'],
  },
  'lightphase.lamp': {
    red: ['赤信号', '赤の点灯', '赤'],
    blinkRed: ['赤点滅', '赤色点滅', '赤の点滅信号'],
    amber: ['黄色で安全に止まれる', '黄で安全に停止できる'],
    near: ['黄に変わった瞬間に近すぎて安全に止まれない'],
    blinkAmber: ['黄点滅', '黄色点滅', '黄色の点滅', '黄色の点滅信号'],
    green: ['青信号', '青'],
    ahead: ['直進の青矢印'],
    walkBlink: ['歩行者用の青点滅', '人の形の青点滅'],
    walkRed: ['歩行者用の赤'],
    walkGreen: ['歩行者用の青'],
  },
  'speedlimit.zone': {
    local: ['一般道で中央線も通行帯も往復分離もない', '一般道で中央線・車両通行帯・往復分離なし'],
    line: ['一般道で中央線あり', '一般道で車両通行帯あり', '中央線のある一般道'],
    divider: ['往復分離の一般道'],
    motorway: ['往復分離の高速自動車国道の本線'],
    twoWay: ['対面通行の高速自動車国道の本線'],
    unknown: ['普通乗用車で道路区分は不明'],
    review: ['普通車以外', 'けん引中'],
  },
  'speedlimit.posted': {
    none: ['指定なし', '指定がない', '速度指定なし', '指定はありません'],
    ...Object.fromEntries(
      Array.from({ length: 11 }, (_, i) => {
        const k = String(20 + 10 * i)
        return ['k' + k, [k, k + 'キロ', '時速' + k + 'キロ', k + 'km/h']]
      }),
    ),
    review: ['数字が見えない', '標識未確認'],
  },
  'seatbelt.seat': {
    driver: ['運転者', '運転手', '自分が運転'],
    front: ['前の助手席'],
    rear: ['後ろ', '後席', '後ろの席', '後ろの座席'],
  },
  'seatbelt.beltCase': {
    normal: ['通常', '例外なし', '特になし', '普通の運転'],
    backing: ['バック中', '後退中'],
    pregnancy: ['妊娠中で装着に支障なし'],
  },
  'drivephone.moving': {
    car: ['車で走行中', '走行中の車'],
    moped: ['原付で走行'],
    cycle: ['自転車で走行', '自転車で走っている'],
    stopped: ['完全停止中', '完全に停止中', '完全に止まっている'],
  },
  'drivephone.phoneUse': {
    call: ['手持ちで通常の通話', '手で持って普通の通話', '手持ち通話'],
    screen: ['画面注視', '画面を注視', '固定した画面を注視', 'スマホの画面を注視'],
    carry: ['持っただけで通話も注視もない'],
    review: ['ハンズフリー', '一瞬見た'],
  },
  'drivealcohol.scene': {
    drive: ['酒気帯びで車を運転', '酒気を帯びて運転'],
    cycle: ['酒気帯びで自転車を運転', '酒気を帯びて自転車に乗る'],
    lend: ['飲酒運転のおそれがある酒気帯びの人に車を貸す'],
    serve: ['飲酒運転のおそれがある人に酒を出す'],
    morning: ['翌朝', '次の朝', '何時間後', '仮眠後', '酒気が残るか不明'],
  },
  'hardbrake.decel': {
    stop: ['急停止', '急に停止'],
    slow: ['急減速', '急激な減速'],
    ordinary: ['普通の減速', '緩やかに減速'],
  },
  'hardbrake.necessity': {
    unavoidable: ['危険回避のためやむを得ず', '危険防止のためやむを得ない'],
    avoidable: ['必要なし', 'ほかの安全な方法があった'],
  },
  'sidebyside.formation': {
    pair: ['普通自転車2台', '普通自転車二台', '2台とも普通自転車'],
    many: ['3台', '三台', '4台', '5台', '3台以上'],
    unknown: ['2台で種類不明'],
  },
  'sidebyside.permission': {
    yes: ['並進可', '並進可の標識あり', '指定あり'],
    no: ['指定なし', '並進可の指定なし'],
    review: ['未確認'],
  },
}
