import type { Guidance } from './guides.ts'
import { offenceRequests, offenceContext, separateGap } from '../router/offences.ts'
import { spacingRequests, spacingScope, gapWords } from '../router/spacing.ts'

export const spacingGuides = {
  'tail-danger': {
    title: '運転中は、画面の操作をやめてください',
    answer:
      '同乗者がいれば通報を頼んでください。サービスエリアやパーキングエリアなど、交通事故に遭わない場所に避難し、車外に出ずに110番に通報してください。',
    limit:
      'この画面から通報はできません。すでに事故が起きた場合は、停止、負傷者の救護、危険防止と警察への報告が必要です。救急は119番です。',
    refs: ['traffic.71.1', 'traffic.72.1'],
    sources: ['driversDanger', 'roadAccident'],
  },
  'gap-time': {
    title: '2秒と4秒では、想定している場面が異なります',
    answer:
      '同じ目印を、前の車と自分の車が通過する時刻の差を測る方法です。神奈川県警の高速走行の案内では約4秒が目安です。NEXCO東日本の約2秒は高速道路が混雑してきたときの案内です。',
    limit:
      'どちらも法律上の一律の下限や安全の保証ではありません。通常の高速走行に混雑時の数値をそのまま使わず、雨・雪・凍結や見通しに応じて十分な間隔を確保してください。',
    refs: ['traffic.26.1', 'traffic.70.1'],
    sources: ['driversTime', 'trafficQueueTime', 'driversHighwayGap'],
  },
  'gap-duty': {
    title: '法26条には一律の距離や秒数の指定がありません',
    answer:
      '同じ進路で前の車の直後を走るときは、前車が急に止まっても追突を避けられるだけの間隔を保ちます。速度、路面、タイヤや車の状態で必要な間隔は変わります。',
    limit:
      '短い車間が許されるという意味ではありません。十分な余裕を持ち、前の車を急がせるために詰めないでください。事故責任の割合や違反点数は扱いません。',
    refs: ['traffic.26.1', 'traffic.70.1'],
    sources: ['driversDistance', 'driversDanger'],
  },
  'gap-book': {
    title: '高速道路の教則例は、走行速度・路面・タイヤの組合せで読みます',
    answer:
      '警察庁の教則では、乾いた路面と新しいタイヤで時速80kmなら約80m、時速100kmなら約100mが目安です。雨でぬれた路面ですり減ったタイヤなら、その約2倍が必要になる場合があります。',
    limit:
      '道路交通法の一律の数値ではありません。雨の日はタイヤが新しくても、速度を控えて間隔を十分に広げてください。実際の速度と標識の数字は区別します。',
    refs: ['traffic.26.1', 'traffic.70.1'],
    sources: ['driversHighwayGap', 'driversTime'],
  },
  'tram-side': {
    title: '路面電車が走っているか停車中か、進路を変えるかを分けてください',
    answer:
      '追い付いた後に進路を変え、横を通って前に出るのが追越しです。走っている路面電車を追い越すときは左を通るのが原則で、軌道が道路の左側端に寄っているときは例外があります。',
    limit:
      '例外でも右からの通行を一律に許す判定はできません。乗降で停車中なら後方で停止が原則です。進路を変えない場合は周囲の状況や別の規制も確認してください。',
    refs: ['traffic.2.1', 'traffic.28.3', 'traffic.31.1', 'traffic.70.1'],
    sources: ['driversPass', 'driversRoad'],
  },
  'tram-wait': {
    title: '乗降のため止まっている路面電車の後ろでは停止が原則です',
    answer:
      '乗り降りする人と、降りた人で自車の前方を横断する・横断しようとする人を確認します。乗客用の安全地帯があるとき、または乗降する人がいなくて左側に1.5m以上の間隔を保てるときは、左を徐行して通過できる例外があります。',
    limit: '徐行はすぐに停止できる速度です。例外に当たっても、歩行者や乗客を危険にさらしてはいけません。',
    refs: ['traffic.31.1', 'traffic.2.1', 'traffic.70.1'],
    sources: ['driversRoad'],
  },
  'route-bus': {
    title: '停留所から発進する乗合自動車の合図と、後続車の状況を確認します',
    answer:
      '乗降のため停留所に止まっていた乗合自動車が発進のために進路を変えるとき、手または方向指示器で合図をしたら、後ろの車は原則として妨げてはいけません。',
    limit:
      '後ろの車が急に速度や方向を変えなければならない場合は例外です。事故を防ぐため安全な間隔をとります。通学通園バスの横を通る規定や優先通行帯の扱いは別です。',
    refs: ['traffic.31_2.1', 'traffic.27.1', 'traffic.70.1'],
    sources: ['driversRouteBus'],
  },
  'queue-cut': {
    title: '停止や徐行の原因は何か、どの列に続いているかで確認します',
    answer:
      '法令・警察官の命令・危険防止のために停止しているか停止しようと徐行中の車両等、その後ろに続いて停止・徐行中の車両等が対象です。追い付いて横を通り、前に割り込むこともその前を横切ることも禁止です。',
    limit: '「渋滞」というだけで停止理由を決めません。合流や、前に出ないすり抜けが安全かどうかも別です。',
    refs: ['traffic.32.1', 'traffic.70.1'],
    sources: ['driversPass'],
  },
  'caught-duty': {
    title: '加速の禁止と、左側端に寄って譲る義務には条件の違いがあります',
    answer:
      '普通車で、法定最高速度が高い車に追い付かれたとき、または同じか低い車に追い付かれその車より遅い速度を続けるときは、相手が追越しを終えるまで加速禁止です。',
    limit:
      'さらに車両通行帯がなく、道路の中央（一方通行は右側端）までに相手が通行する十分な余地もない場合、できる限り左側端に寄って譲ります。法定最高速度は政令上の速度で、実際の速度や標識の数字とは区別します。',
    refs: ['traffic.27.1', 'traffic.27.2', 'traffic.22.1', 'traffic.70.1'],
    sources: ['driversPass'],
  },
} satisfies Record<string, Guidance>

export function spacingInformation(q: string) {
  const ids = new Set<keyof typeof spacingGuides>()
  q = separateGap(q)?.distance ?? q
  if (!spacingScope(q)) return ids
  const r = spacingRequests(q)
  for (const id of offenceContext(q, offenceRequests(q))) r.delete(id)
  if (gapWords.test(q) && r.size && (r.has('highgap') || r.has('followgap'))) {
    const time = /車間時間|[24二四何]秒/.test(q)
    if (time) ids.add('gap-time')
    if (r.has('highgap') && !time) ids.add('gap-book')
    if (r.has('followgap') && !time && !r.has('highgap')) ids.add('gap-duty')
  }
  if (r.has('tramstop')) ids.add('tram-wait')
  else if (
    /路面電車|都電|市電/.test(q) &&
    /追い?[抜ぬ]|[左右]から抜/.test(q) &&
    !/乗車|乗り換え|止まっていないか|バスに乗る/.test(q)
  )
    ids.add('tram-side')
  if (r.has('busstart')) ids.add('route-bus')
  if (r.has('passcut')) ids.add('queue-cut')
  if (r.has('passgain') || r.has('yieldpass')) ids.add('caught-duty')
  return ids
}
