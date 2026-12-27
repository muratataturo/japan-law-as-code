import { explicitWalkSign } from '../../router/road-scenes.ts'
import { cycleIds, cycleRequests, cycleClauses } from '../../router/cycle.ts'
import { travelIds, travelRequests, travelClauses } from '../../router/travel.ts'
import {
  bicycleOnFoot,
  pushingNotice,
  incidentalPath,
  dutyClauses,
  dutyIds,
  dutyRequests,
  parkedAtCrossing,
  unrelatedRoadUse,
} from '../../router/road-duties.ts'
import { separateMotor, mobilityIds, mobilityRequests } from '../../router/mobility.ts'
import { helmetFit } from '../../router/cycle-practice.ts'
import { missingVehicle, noBicycle, omitAgeTest, trafficAnswers } from '../../router/traffic-inquiry.ts'
import { roadScope } from './road-context.ts'

// Scope language ("自転車", "年齢") may occur once for several requests.
// Prefer each actual topic noun for the visible evidence and ordering.
const cues: Record<string, RegExp> = {
  helmet: /ヘルメット/,
  sidewalk: /(?<!横断)歩道(?!橋)/,
  blueticket: /青(?:切符|キップ|きっぷ)|交通反則通告制度|反則金/,
  license: /(?:普通車?|準中型|自動車|車)(?:の)?(?:運転)?(?:本)?免許/,
  alcohol: /飲酒(?!運転)|お酒|酒を飲/,
  tobacco: /喫煙|タバコ|煙草|たばこ/,
  criminalage: /刑事責任|刑法|刑罰|刑事罰/,
  nostop: /交差点|横断歩道|自転車横断帯|踏切|曲がり角|バス停|安全地帯/,
  nopark: /消火栓|車庫|駐車場の?(?:出入口|入口|出口)|火災報知機|工事区域|防火水槽/,
  clearance: /右側の余地|駐車余地|残余幅|無余地駐車|右側/,
}
export function roadTopics(s: string, topics: Map<string, string>, notices: string[], withheld: string[]) {
  const scope = roadScope(s)
  const travel = travelRequests(s)
  const cycle = cycleRequests(s)
  const mobility = mobilityRequests(s)
  for (const id of [...travelIds, ...cycleIds, ...mobilityIds]) {
    const trigger = travel.get(id) ?? cycle.get(id) ?? mobility.get(id)
    if (!trigger) {
      topics.delete(id)
      continue
    }
    const clauses = mobilityIds.has(id)
      ? [s]
      : cycleIds.has(id)
        ? cycleClauses(s).filter((part) => cycleRequests(part).has(id))
        : travelClauses(s).filter((part) => travelRequests(part).has(id))
    if (
      (clauses.length ? clauses : [s]).some(
        (part) =>
          /平成|昭和|令和(?:元|[1-7一二三四五六七])年|(?:19\d\d|20[01]\d|202[0-5])年|(?:改正|施行)前|来年|昨年|去年|当時|旧法/.test(
            part,
          ) ||
          (id === 'speedlimit' &&
            /(?:2026|令和[8八])年(?:0?[1-8]|[一二三四五六七八])月|9月(?:1日)?より前|8月以前/.test(part)),
      )
    ) {
      topics.delete(id)
      withheld.push(id)
      notices.push(
        id === 'speedlimit'
          ? '普通乗用車の最高速度は2026年9月1日以降の区分で確認します。改正前は対象外です。'
          : '過去の交通ルールや将来の改正は対象外です。判定の基準日を確認してください。',
      )
      continue
    }
    topics.set(id, trigger)
  }
  const requests = dutyRequests(s)
  for (const id of dutyIds) {
    const trigger = requests.get(id)
    if (!trigger) topics.delete(id)
    else if (id === 'bikepass' && scope.earlier) {
      topics.delete(id)
      withheld.push(id)
      notices.push('自転車の右側通過の特則は2026年4月1日以降の場面に限ります。')
    } else topics.set(id, trigger)
  }
  if (
    requests.has('crossblind') &&
    parkedAtCrossing.test(s) &&
    !dutyClauses(s.replace(/。(?:その)?(?=追い?[越抜])/g, '、')).some(
      (q) => !parkedAtCrossing.test(q) && /駐車|停車|停め|駐停車/.test(q),
    )
  )
    topics.delete('nostop')
  if (requests.has('stopline') && bicycleOnFoot(s).push) notices.push(pushingNotice)
  if (scope.route && !topics.has('sidewalk'))
    topics.set('sidewalk', s.match(/車道|どこを|道路/)?.[0] ?? '自転車')
  if (/自転車|チャリ/.test(s)) {
    for (const id of ['helmet', 'sidewalk', 'blueticket']) {
      const term = s.match(cues[id])?.[0]
      if (!term || topics.has(id)) continue
      if (/二輪車|オートバイ|バイク|自動二輪|原付|電動キック|自転車以外/.test(s)) continue
      if (
        id === 'sidewalk' &&
        !explicitWalkSign(s) &&
        !/通行|走れ|通れる|通って(?:も|いい|よい|構わ)|走る|走って|歩道に乗り入れ|歩道は|歩道の|歩道[?。、]|歩道と/.test(
          s,
        )
      )
        continue
      topics.set(id, term)
    }
  }
  if (
    helmetFit.test(s) &&
    !/着用義務|努力義務|かぶ(?:らないと|るべき)|義務|義務化|強制|違反|かぶらなく|被らなく|かぶる必要|着用の必要|免除|未着用/.test(
      s,
    )
  )
    topics.delete('helmet')
  if (
    topics.has('sidewalk') &&
    dutyClauses(s)
      .filter((q) => /(?<!横断)歩道|車道/.test(q))
      .every((q) => unrelatedRoadUse.test(q) || incidentalPath.test(q)) &&
    !scope.route
  )
    topics.delete('sidewalk')
  if (
    /徐行/.test(s) &&
    /標識/.test(s) &&
    /意味|どういう|何を示す|何を表す|標識とは|何キロ/.test(s) &&
    !/交差点|坂道|カーブ|曲がり角|見通し|必要|義務|どこで|場所/.test(s) &&
    topics.delete('slowzone')
  )
    withheld.push('slowzone')
  if (
    (scope.pathOnly ||
      (!scope.riding && /キック|原動機付|原付|特定小型|モペッ?ド/.test(s)) ||
      (/自転車横断帯/.test(s) && scope.purposes.crossing && !scope.purposes.permissionQuestion)) &&
    topics.delete('sidewalk')
  )
    withheld.push('sidewalk')
  if (
    requests.has('bikefoot') &&
    !dutyClauses(s).some((q) => {
      const part = roadScope(q)
      return part.route || (part.path && part.allowed)
    })
  )
    topics.delete('sidewalk')
  if (
    cycle.size &&
    !/(?<!横断)歩道(?!橋)|歩車道/.test(s) &&
    !cycleClauses(s).some((q) => !cycleRequests(q).size && roadScope(q).route)
  )
    topics.delete('sidewalk')
  if (
    topics.has('adult') &&
    (topics.has('alcohol') || topics.has('tobacco')) &&
    /(?:成人|成年)(?:した|して|になった|済み|ですが|だから|なので|だと)/.test(s) &&
    !/成人年齢|成年年齢|何歳で(?:成年|成人)|成年か|成人か|成人と/.test(s)
  )
    topics.delete('adult')
  for (const [id, re] of Object.entries(cues)) {
    if (!topics.has(id)) continue
    const cue = s.match(re)?.[0]
    if (cue && !topics.get(id)?.startsWith(cue)) topics.set(id, cue)
  }
  if (separateMotor(s) || noBicycle.test(s)) {
    for (const id of ['helmet', 'sidewalk', 'blueticket', 'bikestrip', 'bikefoot', 'bikepass', ...cycleIds]) {
      if (topics.delete(id) && !withheld.includes(id)) withheld.push(id)
    }
  }
  if (
    topics.has('helmet') &&
    trafficAnswers(s).has('cycle-head') &&
    !/同乗|保護者|子供|子ども|こども|義務|義務化|親の|誰が|だれが|着用の必要/.test(s)
  ) {
    topics.delete('helmet')
    withheld.push('helmet')
  }
  if (
    topics.has('drivephone') &&
    missingVehicle(s) === 'screen' &&
    /注視とは|何秒|どれくらい|どの程度|の意味|定義/.test(s) &&
    !/停止中|信号待ち|通話|手に|ホルダー|固定/.test(s)
  ) {
    topics.delete('drivephone')
    withheld.push('drivephone')
  }
  if (topics.has('blueticket') && omitAgeTest(s)) {
    topics.delete('blueticket')
    if (!withheld.includes('blueticket')) withheld.push('blueticket')
  }
  // Never silently apply post-reform age tests to an earlier event.
  for (const id of ['blueticket', 'license']) {
    if (!topics.has(id)) continue
    if (
      /(?:20(?:0\d|1\d|2[0-5])|19\d\d|令和[元1-7一二三四五六七]|平成\d+)年|(?:2026|令和[8八])年(?:0?[1-3]|[一二三])月|(?:改正|施行)前/.test(
        s,
      )
    ) {
      if (!/(?:2026|令和[8八])年(?:0?[4-9]|1[0-2]|[四五六七八九十])月|改正後|施行後/.test(s)) {
        topics.delete(id)
        withheld.push(id)
      }
      const notice = '普通免許の受験年齢と自転車の青切符は、2026年4月1日以降の条件だけを確認できます。'
      if (!notices.includes(notice)) notices.push(notice)
    }
  }
}
