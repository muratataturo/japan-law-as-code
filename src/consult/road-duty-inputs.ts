import type { Facts } from '../engine.ts'
import { dutyClauses, dutyRequests } from '../router/road-duties.ts'

// A different crossing or railway signal in another sentence cannot
// answer the signal question. Keep the confirmation in those cases.
export function plainCrossing(s: string) {
  const q = s.normalize('NFKC').replace(/\s/g, '')
  const none = /信号(?:機)?(?:の|が|は)?(?:ない|なし|無い)|無信号/
  const parts = q.split(/[。!?;]|別件|それとは別/).filter((part) => part.includes('横断歩道'))
  return (
    parts.length === 1 &&
    none.test(parts[0]) &&
    !/別の|違う|踏切|他の|例外|かどうか|ないか|ないのか|ないとは|ないと思|ないはず|ないよう|違った|不明/.test(
      parts[0],
    ) &&
    !/信号|警察官|誘導/.test(q.replace(none, ''))
  )
}

export function dutyFacts(
  id: string,
  text: string,
  centimeters: (text: string) => number | undefined,
): Facts {
  if (id === 'crosspass') {
    const labelled = /^横断歩道等の手前の縁までの距離(?:は|が|:)?(.+?)(?:です)?[。!?]?$/.exec(text)
    if (labelled) {
      const distance = centimeters(labelled[1])
      return distance !== undefined && distance <= 100000 ? { distance } : {}
    }
  }
  const local =
    id === 'railstop' && !/別の|次の|手前と|二つ|2つ|両方|もう一|それぞれ|一方/.test(text)
      ? text.replace(/(とき|場合|なら|たら|時|で)(は|にも?|には)?[、,](?=踏(?:み)?切)/g, '$1$2')
      : text
  const parts = dutyClauses(local).filter((s) => dutyRequests(s).has(id))
  if (parts.length !== 1) return {}
  const q = parts[0]
  if (
    /と思|違った|勘違い|思い違い|見間違い|実際は|かどうか|わから|分から|場合分け|比較|どっち|例外を除|(?<!停止し|止まら)なければ|とは言え|としたら|以外|でない|ではな|間違|かどう|か否|逆に|の反対|と違|なかった|だったらどう|かも知れ/.test(
      q,
    )
  )
    return {}
  const f: Facts = {}
  if (id === 'crosspass') {
    if (/交差点|踏切|踏み切り/.test(q) && /横断歩道|自転車横断帯/.test(q)) return {}
    const numbers = [
      ...q.matchAll(
        /(?<![.,+\-\d])(\d{1,6}(?:\.\d{1,2})?(?:cm|センチ(?:メートル)?|m|メートル)(?:\d{1,2}(?:cm|センチ(?:メートル)?))?)(?![\d.a-z])/gi,
      ),
    ]
    if (
      numbers.length === 1 &&
      !/道路幅|道幅|車幅|全長|車間|時速|程度|前後|ほど|弱|強|付近|先の|先で|幅の|間隔|長さ|超|より|離れた|([0-9]m|メートル)(?:から|先)/i.test(
        q,
      )
    ) {
      const n = numbers[0]
      const start = q.slice(0, n.index)
      const end = q.slice(n.index! + n[0].length)
      if (
        /(?:横断歩道|自転車横断帯)の?(?:手前|直前)(?:ちょうど)?$/.test(start) ||
        (/(?:横断歩道|自転車横断帯)の?$/.test(start) && /^手前/.test(end))
      ) {
        const value = centimeters(n[0])
        if (value !== undefined && value <= 100000) f.distance = value
      }
    }
  } else if (
    id === 'crossyield' &&
    !/手信号|警察官|誘導|自転車横断帯|赤|青|黄|押しボタン|点滅|横断しない|渡らない|横断歩道がない/.test(q) &&
    (!/信号/.test(q) || plainCrossing(q))
  ) {
    if (plainCrossing(q) && /見えない|見えず|死角|見通しが悪|見えなく|いるか分か/.test(q)) f.state = 'hidden'
    else if (
      !/ない|いな|いるか|いません|ません|信号のある/.test(
        q
          .replace(/信号(?:機)?(?:が|の|は)?(?:ない|無い|なし)/, '')
          .replace(/(?:止まら|停止し)なければならない/g, ''),
      )
    ) {
      if (/(?:人|歩行者)が(?:すでに|既に)?(?:渡っている|横断中|横断している)|横断中の歩行者がいる/.test(q))
        f.state = 'crossing'
      else if (
        /(?:人|歩行者)が(?:その|目の前の)?横断歩道を(?:横断し|渡ろ)うとしてい(?:る|ます)|(?:人|歩行者)が(?:横断し|渡り?|渡)ようとしてい(?:る|ます)|(?:渡ろう|横断しよう)としている(?:人|歩行者)がい(?:る|ます)|(?:人|歩行者)が渡ろうとしてい(?:る|ます)/.test(
          q,
        )
      )
        f.state = 'intent'
    }
  } else if (id === 'bikestrip' && !/禁止|歩行者用|逆走|標示|左.*右|右.*左/.test(q)) {
    if (/右(?:側)?の?路側帯/.test(q)) f.strip = 'right'
  } else if (id === 'railstop') {
    if (
      /(?:踏切|踏み切り)(?:には|に|にある|の)?信号(?:機)?(?:は|が)?(?:ない|ありません|なし)|信号(?:機)?(?:の|が)?ない踏(?:み)?切/.test(
        q,
      ) &&
      !/信号.{0,8}(?:ある|ありま[すし]|赤|青)|踏切の先/.test(q)
    )
      f.signal = 'none'
    if (
      /警報(?:機)?が鳴(?:ってい(?:る|ます)|り始め(?:た|てい[るま]|る))|遮断機が(?:閉じ|降り|下り)(?:始め(?:る|ます|た|てい[るま])|てい(?:る|ます)|てき(?:た|まし))|警報中/.test(
        q,
      ) &&
      !/鳴っていな|鳴っていま[せ]|鳴り止|開い|上が|警報中でな|閉じていな|始める(?:直)?前|始めたか|始めるまで|てくる前|始めていな|始めたらしい|始めたはず|止んだ|やんだ|解除|た後|過去|検査|故障/.test(
        q,
      )
    )
      f.condition = 'alarm'
  } else if (id === 'emergency') {
    if (
      /交差点(?:内|の?付近|の?近く|の?すぐ手前|で)/.test(q) &&
      !/離れ|遠く|手前\d|外|過ぎ|交差点ではな/.test(q)
    )
      f.place = 'junction'
    if (/一方通行で.{0,6}左に寄ると(?:緊急車両|救急車|消防車)の?(?:通行|進路)?を?(?:妨げる|ふさぐ)/.test(q))
      f.way = 'right'
  } else if (id === 'junction') {
    if (/左(?:方)?から(?:来る|車)/.test(q) && !/右/.test(q)) f.side = 'left'
    if (/右(?:方)?から(?:来る|車)/.test(q) && !/左/.test(q)) f.side = 'right'
  } else if (id === 'slowzone' && !/徐行(?:の)?標識(?:が|は)(?:なく|ない)|指定なし/.test(q)) {
    const shapes = ['曲がり角', '上り坂の頂上', '急な下り坂', '徐行の標識がある']
      .map((s, i) => (q.includes(s) ? ['corner', 'crest', 'downhill', 'sign'][i] : ''))
      .filter(Boolean)
    if (shapes.length === 1 && !/手前\d|まだ|交差点|頂上を過ぎ|離れ/.test(q)) f.location = shapes[0]
  }
  return f
}

// Short replies are field-local and must describe the entire choice.
// "左" by itself says nothing about a marking or the one-way exception.
export const dutyReplies: Record<string, Record<string, string[]>> = {
  'walkedge.route': {
    none: ['区別なしで右端を歩ける', '歩道も路側帯もなく右側は安全'],
    blocked: ['工事で歩道を通れない', '工事で歩道を通れません'],
  },
  'footcross.place': {
    on: ['横断歩道', '横断歩道を使う', '横断歩道を渡ります'],
    near: ['近くにあるけど使わない'],
    far: ['近くに横断歩道はない'],
    forbidden: ['横断禁止'],
  },
  'footcross.direction': {
    straight: ['まっすぐ', '真っ直ぐ', '斜めではない'],
    allowed: ['斜め横断可の指定あり'],
    diagonal: ['指定なしで斜め'],
  },
  'footcross.position': { apart: ['直前直後ではない', '離れている'] },
  'bikestrip.strip': {
    right: ['右', '右側', '右側の路側帯'],
    left: ['左で禁止標示なし', '左側で禁止の標示なし'],
    closed: ['歩行者用', '禁止標示あり'],
  },
  'bikestrip.crowd': {
    clear: ['いない', 'いません', '妨げない', '歩行者はいない'],
    blocked: ['著しく妨げる', '著しく妨げます'],
  },
  'bikefoot.situation': {
    regular: ['指定なしで妨げない'],
    blocked: ['指定なしで妨げる'],
    empty: ['指定部分に歩行者も入ろうとする人もいない'],
  },
  'bikepass.action': {
    short: ['進路変更なしで間隔不足'],
    wide: ['進路変更なしで間隔は十分'],
    change: ['追越し', '追い越し', '進路を変えて追い越す'],
  },
  'crossyield.state': {
    crossing: ['渡っている', '渡っています', '横断中', '横断中です'],
    intent: ['渡ろうとしている', '渡ろうとしています', '横断しようとしている'],
    hidden: ['見えない', '見えません', '死角', '確認できない'],
    clear: ['いないことが明らか', '明らかにいない'],
  },
  'crossblind.signal': {
    open: ['信号なし', '信号はない', '信号はありません', '横断禁止なし'],
    closed: ['信号で横断禁止', '手信号で横断禁止'],
  },
  'crosspass.action': {
    change: ['進路を変えて追い越す', '追越し', '追い越し'],
    straight: ['進路変更なしで信号なし', '信号なしで追い抜く'],
    closed: ['横断禁止信号で追い抜き'],
  },
  'unmarked.scene': {
    crossing: ['交差点で横断中'],
    waiting: ['交差点で横断前'],
    away: ['交差点から離れた場所'],
  },
  'stopline.sign': {
    line: ['交通整理なしで止まれと停止線あり'],
    none: ['交通整理なしで止まれあり停止線なし'],
    controlled: ['交通整理あり'],
  },
  'slowzone.location': {
    corner: ['曲がり角', '曲がり角付近'],
    downhill: ['急な下り坂'],
    crest: ['上り坂の頂上', '上り坂の頂上付近'],
    sign: ['徐行標識あり', '徐行の指定あり'],
  },
  'railstop.condition': {
    alarm: ['警報中', '警報機が鳴っている', '遮断機が閉まっている', '遮断機が閉じている'],
    jam: ['警報も遮断もないが出口が詰まっている'],
    clear: ['警報も遮断もなく前方は空いている', '警報も遮断もなく進める'],
  },
  'railstop.signal': {
    none: ['なし', 'ない', 'ありません', '信号なし', '信号機なし', '信号はない'],
    go: ['青', '青信号', '進行可'],
    red: ['赤', '赤信号', '停止信号'],
  },
  'emergency.place': {
    junction: ['交差点', '交差点の近く', '交差点付近', '交差点内', '付近', 'はい'],
    elsewhere: ['交差点から離れている', 'それ以外', 'いいえ'],
  },
  'emergency.way': {
    both: ['一方通行ではない', '一方通行じゃない', '対面通行'],
    left: ['一方通行で左に寄れる'],
    right: ['一方通行で左に寄ると妨げる'],
  },
  'horn.use': {
    point: ['警笛鳴らせの指定場所'],
    danger: ['危険防止でやむを得ない'],
    courtesy: [
      'あいさつ',
      '挨拶',
      '催促',
      'どいてもらうため',
      '道を譲らせるため',
      'よけてもらうため',
      '歩行者をよけさせるため',
    ],
  },
  'jamblock.scene': {
    rail: ['踏切内で止まりそう'],
    crossing: ['横断歩道上で止まりそう'],
    clear: ['前方は十分空いている'],
  },
  'schoolbus.bus': {
    route: ['路線バス', '一般の路線バス'],
    other: ['乗降目的ではない'],
    uncertain: ['乗降中だが点灯不明'],
  },
  'junction.road': {
    priority: ['自分が優先道路'],
    other: ['相手が優先道路', '交差道路が優先道路'],
    equal: ['優先道路なしで同じ幅', '優先なしで同じ道幅'],
    wider: ['優先道路なしで交差道路が明らかに広い'],
  },
  'junction.side': { left: ['左', '左から', '左側', '左方'], right: ['右', '右から', '右側', '右方'] },
}
