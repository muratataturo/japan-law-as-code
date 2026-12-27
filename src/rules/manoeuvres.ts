import { choice, conditionalRule, integer, invalid, result, review, rule, type StepFn } from '../engine.ts'

const area = '道路交通'
export const handbook = (page: number, label: string) => ({
  title: '警察庁「交通の方法に関する教則」' + label + '（' + page + 'ページ）',
  url: 'https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=' + page,
})
export const manoeuvreSources = {
  signal: handbook(52, '安全の確認と合図'),
  change: handbook(53, '合図をやめるとき・進路変更'),
  position: handbook(56, '交差点の通り方'),
  outside: handbook(54, '道路外に出るとき・追越しの禁止'),
  advance: {
    title: '警察庁「進路変更禁止」の注意喚起表示の新設について',
    url: 'https://www.npa.go.jp/bureau/traffic/seibi2/kisei/mokuteki/shinnrohennkoukinnshi/shinnrohennkoukinnshi.html',
  },
  circle: {
    title: '長野県警察「環状交差点の交通方法について」',
    url: 'https://www.pref.nagano.lg.jp/police/anshin/koutsu/roundabout.html',
  },
}
const { signal, change, position, outside, advance, circle } = manoeuvreSources
const duty = 'traffic.53.1',
  roundDuty = 'traffic.53.2',
  mandate = 'traffic.53.3',
  cancel = 'traffic.53.4',
  normal = 'trafficOrder.21.1',
  round = 'trafficOrder.21.2',
  care = 'traffic.70.1',
  free = 'traffic.26_2.1',
  risk = 'traffic.26_2.2',
  marking = 'traffic.26_2.3'
const other = 'ほかの状況・よく分からない'
const scope =
  '普通乗用車を運転する場合の原則です。別の標識や警察官の指示、緊急時、事故の責任や点数は別に確認してください。'
const safe = '合図を出しても優先権は生じません。周囲の安全を確認し、運転中は画面を操作しないでください。'
const stopMessage = '動作を終えるまで合図を続け、終わったらやめます。予定のない動作の合図はしません。'
function duration(step: StepFn, ring = false) {
  step('合図を終える時点', stopMessage, ring ? roundDuty : duty, cancel, care)
}
const turn = rule({
  id: 'sigturn',
  area,
  primary: duty,
  name: '右左折や転回の合図と距離',
  question: '普通車で交差点を右折するときウインカーは何メートル手前から？',
  scope: scope + ' 環状交差点の出口、同じ方向に進みながらの進路変更には別の基準があります。',
  reading: [signal, change],
  fields: {
    indicatorTurn: choice(
      '合図を出す動作',
      {
        left: '通常の交差点で左折',
        right: '通常の交差点で右折',
        outLeft: '交差点以外で左折',
        outRight: '交差点以外で右折',
        uturn: '転回（Uターン）',
        other,
      },
      '駐車場などへ道路から曲がって入るときは、交差点でなければ「交差点以外」を選んでください。',
    ),
  },
  inputRefs: () => [duty, normal, cancel],
  run({ indicatorTurn: t }, step) {
    step(
      '対象の動作',
      '右左折・転回と、同じ進行方向のままの進路変更を分けます。',
      duty,
      mandate,
      normal,
      roundDuty,
    )
    if (t === 'other')
      return review('場所と動作を確認します。環状交差点では出口を基準にし、進路変更の合図は3秒前です。')
    const left = t === 'left' || t === 'outLeft'
    const cross = t === 'left' || t === 'right'
    const side = left ? '左' : '右'
    const base = cross ? '交差点の手前の側端' : t === 'uturn' ? '転回する地点' : '曲がる地点'
    step(
      '30メートルの起点',
      base + 'から30m手前に達したときに' + side + '側の方向指示器を操作します。',
      normal,
      mandate,
    )
    duration(step)
    return result(
      'calculated',
      side + 'の合図は' + base + 'の30m手前からです',
      '進路を変える動作があれば、その合図の時期も別に確認します。' +
        (t === 'uturn' ? '転回禁止の標識や他の交通への妨害も確認してください。' : '') +
        safe,
      {
        side: left ? 'left' : 'right',
        origin: cross ? 'edge' : t === 'uturn' ? 'return' : 'place',
        metres: 30,
      },
    )
  },
})
const shift = rule({
  id: 'siglane',
  area,
  primary: duty,
  name: '車線変更などの合図と秒数',
  question: '車線変更のウインカーは何秒前に出す？',
  scope: scope + ' 同じ方向に進行したまま進路を変える場合です。右折・左折・転回そのものは別に確認します。',
  reading: [signal, change],
  fields: {
    signalLane: choice(
      '同じ方向に走ったまま進路を変える向き',
      {
        left: '左へ進路を変える',
        right: '右へ進路を変える',
        either: '左右に共通する時期を確認',
        other,
      },
      '車線をまたがなくても進路変更に当たることがあります。進路を変える動作か分からない場合は「ほかの状況」を選んでください。',
    ),
  },
  inputRefs: () => [duty, normal, cancel],
  run({ signalLane: l }, step) {
    step(
      '同一方向への進路変更',
      '左方も右方も進路変更を始める時点からさかのぼります。',
      duty,
      mandate,
      normal,
    )
    if (l === 'other')
      return review('同じ向きに進みながら横へ進路を変えるか、曲がる動作そのものかを確認してください。')
    const side = l === 'left' ? '左' : l === 'right' ? '右' : '進路を変える側'
    step('時期と方向', side + 'の方向指示器を、進路を変えようとする時の3秒前に操作します。', normal)
    duration(step)
    return result('calculated', '進路を変える3秒前に合図します', side + 'の方向指示器を使います。' + safe, {
      side: l,
      seconds: 3,
    })
  },
})
const roundabout = rule({
  id: 'siground',
  area,
  primary: roundDuty,
  name: '環状交差点の出口と左の合図',
  question: 'ラウンドアバウトのウインカーはいつ、どちらに出す？',
  scope:
    scope +
    ' 標識で環状交差点と指定された場所が対象です。単に円形の駅前ロータリーかどうかでは決められません。',
  reading: [circle, signal],
  fields: {
    ringExit: choice(
      '環状交差点に入ってから出る出口',
      {
        first: '入った直後の最初の出口',
        later: '2つ目以降の出口',
        both: '両方の時期を比べる',
        other: '標識や出口が分からない',
      },
      '環状交差点の標識があるかを先に確認してください。',
    ),
  },
  inputRefs: () => [roundDuty, round, cancel, 'traffic.37_2.1'],
  run({ ringExit: e }, step) {
    step(
      '進入の前後',
      '進入時は徐行し、中を通行している車両等の進行を妨げません。歩行者にも注意します。',
      'traffic.37_2.1',
      'traffic.37_2.2',
      'traffic.37_2.3',
      'traffic.4.3',
    )
    if (e === 'other') return review('標識による環状交差点の指定と、どの出口から出るかを確認してください。')
    const action =
      e === 'first'
        ? '入った時に左の合図を出します'
        : e === 'later'
          ? '一つ手前の出口の横を過ぎた時に左の合図を出します'
          : '出る場所に応じて左の合図を出します'
    step('外へ出るための合図', action + '。進入だけを理由に右の合図は出しません。', roundDuty, mandate, round)
    duration(step, true)
    return result(
      'calculated',
      action,
      '最初の出口なら進入時、それ以外なら直前の出口の横を通過した時から、出終えるまで左の合図を続けます。',
      { side: 'left', moment: e },
    )
  },
})
// Integer tenths, half-up. At v km/h: 3 s = 5v/6 m, 30 m = 108/v s.
export function signalScale(speed: number) {
  const distanceTenths = Math.floor((50 * speed + 3) / 6)
  const timeTenths = Math.floor((2160 + speed) / (2 * speed))
  return { distanceTenths, timeTenths, relation: speed === 36 ? 'equal' : speed < 36 ? 'shorter' : 'longer' }
}
export function decimalTenths(n: number) {
  return Math.floor(n / 10) + '.' + (n % 10)
}
const units = rule({
  id: 'sigscale',
  area,
  primary: normal,
  name: '3秒の距離と30mの所要時間',
  question: '時速60kmならウインカーの3秒前は何メートル？30mは何秒？',
  scope:
    '1～120km/hの整数で一定の速度を仮定した単位換算です。制限速度、車間距離、制動距離、合図の適法性の判断には使えません。',
  reading: [signal, change],
  fields: {
    signalSpeed: integer(
      '一定と仮定する速度',
      'km/h',
      1,
      120,
      '止まっているときや加減速中は換算できません。実際の運転中は操作しないでください。',
    ),
  },
  inputRefs: () => [normal, duty],
  run({ signalSpeed: v }, step) {
    const c = signalScale(v)
    const m = decimalTenths(c.distanceTenths),
      s = decimalTenths(c.timeTenths)
    step('法令の基準', '右左折や転回は30m手前、同じ進行方向での進路変更は3秒前です。', normal, duty, mandate)
    step('距離に換算', v + 'km/h × 1,000 ÷ 3,600 × 3秒 ≒ ' + m + 'm。', normal)
    step('時間に換算', '30m × 3,600 ÷ (' + v + ' × 1,000) ≒ ' + s + '秒。小数第2位を四捨五入します。', normal)
    return result(
      'calculated',
      '時速' + v + 'kmでの3秒は' + m + 'mです',
      '同じ速度で30m進むには' +
        s +
        '秒です。単位の比較です。進路変更の合図は時間、右左折の合図は距離で確認します。',
      c,
    )
  },
})

const lane = conditionalRule({
  id: 'lanechange',
  area,
  primary: marking,
  name: '進路変更の禁止と黄色の境界線',
  question: '黄色い車線境界線をまたいで車線を変更できますか？',
  scope:
    '同じ方向に走る普通乗用車の進路変更です。対向車線へのはみ出し、追越しの可否、交差点の指定通行区分、事故の責任・違反点数は別に確認します。',
  reading: [change, advance],
  fields: {
    lanePurpose: choice(
      '進路変更の必要性',
      { reason: '必要な進路変更', idle: '理由もなくみだりに変える', other },
      '右左折の準備などです。必要性がある場合も、後方の車や標示を確認します。',
    ),
    laneDanger: choice(
      '変更先の進路を後ろから来る車両等への影響',
      {
        danger: '急な減速や方向変更などをさせるおそれあり',
        clear: '急な速度・方向の変更をさせるおそれなし',
        other,
      },
      '実際に急ブレーキをかけたかに限らず、急に速度や進路を変えさせるおそれがあるかを確認します。',
    ),
    laneLine: choice(
      '進路を変える所の道路標示',
      {
        yellow: '同じ方向の車両通行帯を区切る黄色の実線',
        parallel: '白と黄が並び自分の車両通行帯側が黄',
        none: '自分側に進路変更禁止の標示はない',
        ahead: '手前の矢羽根などの注意喚起表示だけを確認',
        center: '対向車線との中央線',
        other,
      },
      '線の色だけで決めず、線の位置、自分側の規制、実際に線を越えるかを確認します。',
    ),
    laneException: choice(
      '進路変更禁止の線を越える理由',
      {
        normal: '右左折の準備、渋滞を避けるなど',
        blocked: '工事・損壊などで今の通行帯を通れない',
        yield: '緊急自動車に道を譲るため法40条に従って寄る',
        return: '障害や法40条で通れなかった通行帯に通行区分に従い戻る',
        other,
      },
      '工事や緊急自動車が近くにあるだけでは例外を確定しません。',
    ),
  },
  inactive: ({ lanePurpose: p, laneDanger: d, laneLine: l }) => {
    if (p && p !== 'reason') return ['laneDanger', 'laneLine', 'laneException']
    if (d && d !== 'clear') return ['laneLine', 'laneException']
    if (l && l !== 'yellow' && l !== 'parallel') return ['laneException']
    return []
  },
  inputRefs: () => [marking, free, risk, care],
  run({ lanePurpose: p, laneDanger: d, laneLine: l, laneException: x }, step) {
    if (
      (p !== 'reason' && (d || l || x)) ||
      (d !== 'clear' && (l || x)) ||
      (l !== 'yellow' && l !== 'parallel' && x)
    )
      return invalid('進路変更の必要性や後方の状況と関係しない入力を外してください。', 'lanePurpose')
    step('変更の必要性', 'みだりに進路を変えることは禁止されています。', free)
    if (p === 'other') return review('進路を変える必要性や状況を確認してください。')
    if (p === 'idle')
      return result('unmet', 'みだりに進路を変えてはいけません', '合図や線の色だけでは判断できません。', {
        reason: 'idle',
      })
    step('変更先の後方', '急に速度や方向を変えさせるおそれがあれば変更できません。', risk, care)
    if (d === 'other') return review('後方から来る車両等の速度や位置、周囲の状況を確認してください。')
    if (d === 'danger')
      return result(
        'unmet',
        '後方の車両等に急な操作をさせるおそれがあります',
        'この場合は進路を変更してはいけません。工事などの標示の例外があっても、この禁止は別に残ります。',
        { reason: 'danger' },
      )
    step(
      '自分が走る側の規制',
      '同じ方向の車両通行帯どうしの境界を見ます。注意喚起の表示や対向車線との中央線は区別します。',
      marking,
      'traffic.2.1',
    )
    if (l === 'center')
      return review(
        '中央線を越えて対向車線側に出る場合は、道路の右側部分の通行や追越しの規定を別に確認します。',
      )
    if (l === 'ahead')
      return review(
        '注意喚起表示はこの先の規制を知らせます。実際に進路を変える場所の標識や道路標示を確認してください。',
      )
    if (l === 'other')
      return review('進路変更禁止の標示が自分側にあるか確認してください。色だけでは決められません。')
    if (l === 'none')
      return result(
        'calculated',
        '確認した範囲で法26条の2の禁止に該当しません',
        '別の規制や通行区分も確認してください。' + safe,
        { reason: 'clear' },
      )
    step(
      '禁止標示の例外',
      '法40条に従って寄る場合、障害のため今の通行帯が使えない場合、その後に通行区分に従い戻る場合を区別します。',
      marking,
      'traffic.40.1',
      'traffic.40.2',
    )
    if (x === 'other') return review('障害による通行不能や法40条の適用など、例外の事情を確認してください。')
    if (x === 'normal')
      return result(
        'unmet',
        'この黄色の線を越えて進路変更はできません',
        '右折車線に入りたい場合や渋滞を避けたい場合も、ここで扱う例外に含まれません。',
        { reason: 'line' },
      )
    return result(
      'calculated',
      '進路変更禁止の標示について例外に当たります',
      '他の交通規制や安全確認の義務は引き続き適用されます。' + safe,
      { reason: x! },
    )
  },
})

const turnPath = conditionalRule({
  id: 'turnpath',
  area,
  primary: 'traffic.34.1',
  name: '右左折の前に寄る位置と徐行',
  question: '一方通行の道路から普通車で右折するときはどこに寄る？',
  scope:
    scope +
    ' あらかじめ寄る位置を確認します。専用通行帯、標識の例外、転回の可否、進行を許す信号や通行の優先関係は別に確認します。',
  reading: [position, outside, circle],
  fields: {
    turnPlace: choice(
      'どこで、どちらに進みますか',
      {
        left: '通常の交差点で左折',
        right: '通常の交差点で右折',
        outLeft: '左折して道路外へ',
        outRight: '右折して道路外へ',
        circle: '環状交差点を通行',
        other,
      },
      '道路外は道路に面した駐車場や敷地など。環状交差点は標識で指定された場所です。',
    ),
    turnArrows: choice(
      '交差点で進む方向について指定通行区分がありますか',
      {
        plain: '指定なし',
        arrows: '標識・標示で通行帯ごとに進行方向が指定',
        other,
      },
      '右折専用、左折・直進など、進行方向別の車両通行帯を指定する標識や標示を確認してください。',
    ),
    turnStreet: choice(
      '右折前に走っている道路',
      {
        two: '対面通行',
        one: '一方通行',
        other,
      },
      '曲がった先の道路ではなく、曲がる直前の道路を確認します。',
    ),
  },
  inactive: ({ turnPlace: t, turnArrows: a }) => {
    if (t === 'outRight') return ['turnArrows']
    if (t && !['left', 'right'].includes(t)) return ['turnArrows', 'turnStreet']
    if (t === 'left' || (a && a !== 'plain')) return ['turnStreet']
    return []
  },
  inputRefs: () => [
    'traffic.34.1',
    'traffic.34.2',
    'traffic.34.4',
    'traffic.35.1',
    'traffic.25.1',
    'traffic.25.2',
    'traffic.35_2.1',
  ],
  run({ turnPlace: t, turnArrows: a, turnStreet: s }, step) {
    const cross = t === 'left' || t === 'right'
    if ((!cross && a) || (s && !(t === 'outRight' || (t === 'right' && a === 'plain'))))
      return invalid('進む方向と関係しない通行区分や一方通行の情報を外してください。', 'turnPlace')
    step(
      '場所と進行方向',
      '通常の交差点、標識で指定した環状交差点、道路外に出る場合を分けます。',
      'traffic.34.1',
      'traffic.25.1',
      'traffic.35_2.1',
    )
    if (t === 'other') return review('交差点の種類と進行方向を確認してください。車種によっても変わります。')
    if (t === 'circle') {
      step(
        '環状交差点での進み方',
        'あらかじめできる限り左端に寄り、できる限り側端に沿って、指定があるときはその部分を徐行します。',
        'traffic.35_2.1',
        'traffic.35_2.2',
      )
      step(
        '進入のとき',
        '中の車両等の進行を妨げず、歩行者に特に注意して徐行します。',
        'traffic.37_2.1',
        'traffic.37_2.2',
        'traffic.37_2.3',
        'traffic.4.3',
      )
      return result(
        'calculated',
        'できる限り左端に寄り、徐行して入ります',
        '環状交差点内は時計回りです。すでに中を通る車両等の進行を妨げず、歩行者にも注意します。出口の合図も確認してください。',
        { approach: 'left', path: 'circle' },
      )
    }
    if (cross) {
      step(
        '指定通行区分',
        '車両通行帯ごとに進行方向が指定されていれば原則としてその区分に従います。',
        'traffic.35.1',
      )
      if (a === 'other') return review('進行方向が指定された車両通行帯があるかを確認してください。')
      if (a === 'arrows')
        return result(
          'calculated',
          '進む方向に指定された通行帯に従います',
          '緊急自動車に譲る場合や障害のためやむを得ないときなどは別途確認します。通行区分の指定だけで進路変更禁止の線を越えられるとは限りません。',
          { approach: 'marked', path: 'marked' },
        )
    }
    const left = t === 'left' || t === 'outLeft'
    if (s === 'other') return review('右折の手前の道路が一方通行かどうかを標識等で確認してください。')
    const ref = cross
      ? left
        ? 'traffic.34.1'
        : s === 'one'
          ? 'traffic.34.4'
          : 'traffic.34.2'
      : left
        ? 'traffic.25.1'
        : 'traffic.25.2'
    const approach = left ? 'left' : s === 'one' ? 'right' : 'middle'
    const path = !cross ? 'exit' : left ? 'edge' : s === 'one' ? 'inside' : 'near'
    const side = left ? '左側端' : s === 'one' ? '右側端' : '中央'
    const track =
      path === 'exit'
        ? '徐行して道路外に出ます。他の車や歩行者などの正常な交通を妨げるおそれがある場合は横断や右左折をしません。'
        : (path === 'edge'
            ? 'できる限り道路の左側端に沿って'
            : path === 'inside'
              ? '交差点の中心の内側を'
              : '交差点の中心の直近の内側を') + '徐行します。通行する部分に指定があれば指定部分を徐行します。'
    step('あらかじめ寄る位置', '道路の' + side + 'にできる限り寄ります。', ref)
    step('曲がるとき', track, ref, 'traffic.2.1', ...(cross ? [care] : ['traffic.25_2.1']))
    return result(
      'calculated',
      'あらかじめできる限り道路の' + side + 'に寄ります',
      track + ' 徐行は直ちに停止できる速度です。',
      { approach, path },
    )
  },
})

const following = conditionalRule({
  id: 'laneassist',
  area,
  primary: 'traffic.34.6',
  name: '合図した前車と後続車の進路変更の妨害禁止',
  question: '前の車が右折のために合図をして寄ろうとしたら、後続車は譲る義務がある？',
  scope:
    '普通乗用車どうしで、前車が右左折の位置に寄る場合と指定通行区分に従う場合を扱います。路線バスの発進、合流の優先、緊急自動車や事故の過失割合は別に確認します。',
  reading: [outside, position, change],
  fields: {
    followMove: choice('前車が進路を変える理由', {
      cross: '通常の交差点の右左折で法定の位置に寄る',
      exit: '道路外に出る右左折で法定の位置に寄る',
      arrow: '交差点の指定通行区分に従う',
      ordinary: '上のいずれでもない通常の車線変更',
      other,
    }),
    followSign: choice('前車が進路を変える合図', {
      seen: '手か方向指示器で合図した',
      none: '合図をしていない',
      other,
    }),
    followAbrupt: choice('進路を譲る場合に後続車の急な操作が必要になりますか', {
      yes: '急に速度や方向を変える必要がある',
      no: '急に速度や方向を変える必要はない',
      other,
    }),
  },
  inactive: ({ followMove: m, followSign: s }) =>
    m === 'ordinary' || m === 'other'
      ? ['followSign', 'followAbrupt']
      : s && s !== 'seen'
        ? ['followAbrupt']
        : [],
  inputRefs: () => ['traffic.34.6', 'traffic.35.2', 'traffic.25.3', risk],
  run({ followMove: m, followSign: s, followAbrupt: a }, step) {
    if (((m === 'ordinary' || m === 'other') && (s || a)) || (s !== 'seen' && a))
      return invalid('前車が行う動作と合図を見直してください。', 'followMove')
    step(
      '前車の行動',
      '右左折のため所定の位置に寄る場合や、交差点の指定通行区分に従う場合を確認します。',
      'traffic.34.6',
      'traffic.25.3',
      'traffic.35.2',
    )
    if (m === 'other') return review('前車が進路を変える目的や場所を確認してください。')
    const warning = '妨害や危険な運転をしてよいという意味ではありません。双方に安全運転の義務があります。'
    if (m === 'ordinary') {
      step(
        '通常の車線変更',
        '進路を変える側は後続車に急な操作をさせるおそれがあるとき変更できません。',
        risk,
        care,
      )
      return result('calculated', 'この3規定の妨害禁止を一律には適用しません', warning, { duty: 'ordinary' })
    }
    const ref = m === 'cross' ? 'traffic.34.6' : m === 'exit' ? 'traffic.25.3' : 'traffic.35.2'
    step(
      '合図の有無',
      '手または方向指示器による合図が条件です。',
      ref,
      ...(m === 'arrow' ? ['traffic.34.6'] : []),
      duty,
      care,
    )
    if (s === 'other') return review('ウインカーや手による合図の有無を確認してください。')
    if (s === 'none')
      return result('calculated', 'この規定の合図の条件を満たしません', warning, { duty: 'none' })
    step(
      '後続車の操作',
      '後続車が急な速度・方向の変更をしなければならなくなる場合は例外です。',
      ref,
      ...(m === 'arrow' ? ['traffic.34.6'] : []),
      risk,
      care,
    )
    if (a === 'other') return review('進路を譲ると急な操作が必要になるかを確認してください。')
    if (a === 'yes')
      return result('calculated', '急な操作が必要になる場合の例外に当たります', warning, { duty: 'abrupt' })
    return result(
      'calculated',
      '後続車は前車の進路変更を妨げてはいけません',
      '前車が周囲の安全を確かめ、危険な進路変更をしない義務も残ります。',
      { duty: 'protect' },
    )
  },
})

const lamp = rule({
  id: 'siglamp',
  area,
  primary: normal,
  name: '方向指示器・ブレーキ灯・後退灯と手の合図',
  question: '普通車で停止や後退をする時は、いつどんな合図をする？',
  scope:
    scope +
    ' 灯火は法定の装備がある場合です。手の合図が定められていても、灯火が故障した車での走行や危険な動作を認めるものではありません。',
  reading: [signal, change],
  fields: {
    signalTask: choice(
      '合図の方法を確かめる動作',
      {
        left: '左折または左への進路変更',
        right: '右折・転回または右への進路変更',
        exit: '環状交差点を出る',
        slow: '徐行する',
        stop: '停止する',
        back: '後退する',
        other,
      },
      '環状交差点では外へ出る合図と、徐行・停止・後退の合図を確認します。',
    ),
  },
  inputRefs: () => [normal, round, duty, roundDuty],
  run({ signalTask: t }, step) {
    const exit = t === 'exit',
      lateral = t === 'left' || t === 'right',
      reverse = t === 'back'
    step(
      '動作と場所',
      '環状交差点を出る合図、通常の右左折などの合図、場所を問わない徐行・停止・後退の合図を区別します。',
      duty,
      roundDuty,
      mandate,
    )
    if (t === 'other') return review('運転する車と動作、環状交差点かどうかを確認してください。')
    const refs: [string, ...string[]] = exit ? [round] : lateral ? [normal] : [normal, round]
    const lamp = t === 'right' ? 'right' : lateral || exit ? 'left' : reverse ? 'reverse' : 'brake'
    const device = {
      left: '左の方向指示器',
      right: '右の方向指示器',
      reverse: '後退灯',
      brake: '制動灯（ブレーキ灯）',
    }[lamp]
    const hand = {
      left: '左腕を左側の外へ水平に伸ばすか、右腕を右側の外に出し肘を垂直に上へ曲げます。',
      right: '右腕を右側の外へ水平に伸ばすか、左腕を左側の外に出し肘を垂直に上へ曲げます。',
      reverse: '腕を車体の外に出して斜め下に伸ばし、手のひらを後ろに向けて腕を前後に動かします。',
      brake: '腕を車体の外に出して斜め下に伸ばします。',
    }[lamp]
    const start = exit
      ? '直前の出口の横を過ぎた時、最初の出口なら進入時です。'
      : lateral
        ? '通常の右左折と転回は30m手前、同じ方向に進みながらの進路変更は3秒前です。'
        : 'その動作をしようとするときです。環状交差点でも同じです。'
    step('灯火での方法', device + 'を使います。' + start, ...refs)
    step('法令上の手の合図', hand, ...refs)
    step(
      '合図の継続と終了',
      stopMessage,
      exit ? roundDuty : duty,
      ...(!exit && !lateral ? [roundDuty] : []),
      cancel,
      care,
    )
    return result(
      'calculated',
      device + 'か、手で合図します',
      start + ' 手で合図する場合は、' + hand + safe,
      { lamp, moment: exit ? 'exit' : lateral ? 'turnOrLane' : 'action' },
    )
  },
})

export const manoeuvreRules = [turn, shift, roundabout, lamp, units, lane, turnPath, following]
