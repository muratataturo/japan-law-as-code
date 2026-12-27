import { lightingReplies, candelaWords } from './lighting.ts'
import { laneReplies } from './lanes.ts'
import { fixedReplies } from './term.ts'
import { averageReplies } from './average-inputs.ts'
import { insolvencyReplies } from './insolvency-inputs.ts'
import { stableBand } from './taito-inputs.ts'
import { creditReplies, creditReply } from './credits.ts'
import { offenceReplies } from './offences.ts'
import { licenceFineReplies } from './lic-fine.ts'
import { phoneReplies } from './phone-fine.ts'
import { speedReplies } from './velocity.ts'
import { spacingReplies } from './spacing.ts'
import { passingReplies } from './passing.ts'
import { manoeuvreReplies } from './manoeuvres.ts'
import { reliefBand, reliefReplies } from './pension-relief.ts'
import { billingReplies } from './billing-inputs.ts'
import { householdReplies } from './household-inputs.ts'
import { expenseReplies } from './expense-inputs.ts'
import { wardenReplies } from './warden-inputs.ts'
import { ticketReplies } from './ticket-inputs.ts'
import { parkingReplies } from './parking-inputs.ts'
import { garageMetres, garageReplies } from './garage-inputs.ts'
import { roadsideReplies } from './roadside-inputs.ts'
import { cargoNumber, cargoReplies } from './cargo-inputs.ts'
import { copiesReplies } from './copies-inputs.ts'
import { employerReplies } from './employer-inputs.ts'
import { occupationReplies } from './occupation-inputs.ts'
import { lectureReplies } from './lecture-inputs.ts'
import { licenceElapsed, licenceReplies } from './licence-inputs.ts'
import { renewalAgeField, renewalAgeReply, renewalReplies } from './renewal-inputs.ts'
import { incidentReplies, certificatePeriod } from './incident-inputs.ts'
import { serviceReplies, periodReply } from './service-inputs.ts'
import { accidentReplies } from './accident-inputs.ts'
import { filingReplies } from './filing-inputs.ts'
import { equalityReplies } from './equality-inputs.ts'
import { protectionReplies } from './work-protection-inputs.ts'
import { residentReplies } from './resident-inputs.ts'
import { familyReplies } from './family-inputs.ts'
import { mobilityReplies, measurement } from './mobility-inputs.ts'
import { cycleReplies } from './cycle-inputs.ts'
import { travelReplies } from './travel-inputs.ts'
import { dutyReplies } from './road-duty-inputs.ts'
import { centimeters } from './road.ts'
import { entryField } from './fields.ts'
import { fieldError, validDate, type Rule, type Scalar, type Facts, type Field } from '../engine.ts'
import { minutes, yen } from '../router/inputs.ts'
import { calendar } from './dates.ts'
import { smallNumbers } from './numbers.ts'
import { japanDay, optionsFor } from './options.ts'
import { weekReplies, shiftMinutes } from './week-inputs.ts'
import { weekNames, type WeekKey } from '../rules/week-overtime.ts'
import { internationalReplies } from './international-inputs.ts'
import { basicReplies, basicReply } from './basic-inputs.ts'
import { rejobReplies, rejobReply } from './reemployment-inputs.ts'
import { payMinutes, payReplies, payYen } from './pay-inputs.ts'
import { yenAmount } from './plan/salary-input.ts'
import { parsePercent } from './percent.ts'

export type Reply = { kind: 'answer'; value: Scalar } | { kind: 'skip' } | { kind: 'error'; message: string }

function unsigned(s: string) {
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s)) return
  const n = Number(s.replaceAll(',', ''))
  if (Number.isSafeInteger(n)) return n
}
function time(s: string) {
  const m = /^(\d{1,4})\.(\d{1,2})時間$/.exec(s)
  if (m) {
    const hundredths = Number(m[1] + m[2].padEnd(2, '0'))
    if (hundredths % 5 === 0) return (hundredths * 3) / 5
    return
  }
  return minutes(s)
}

function numeric(s: string, unit: string) {
  if (unit === 'bp') {
    if (/^\d+bp$/i.test(s)) return unsigned(s.slice(0, -2))
    const rate = parsePercent(
      s.replace(/^(?:契約年率|年利|年率|年)(?:は|が)?/, '').replace(/パーセント$/, '%'),
    )
    if (typeof rate === 'number') return rate
    return
  }
  if (['km/h', 'W', '%'].includes(unit)) return measurement(s, unit)
  if (unit === 'mm' || unit === 'g' || unit === 'kg') return cargoNumber(s, unit)
  if (unit === 'm') return garageMetres(s)
  if (unit === 'cm') return centimeters(s)
  if (unit === '歳') return unsigned(s.replace(/^満/, '').replace(/[歳才]$/, ''))
  if (unit === '円') return yen(s.replace(/円$/, ''))
  if (unit === '分') return unsigned(s) ?? time(s)
  if (unit === 'か月') {
    if (s === '半年') return 6
    const n = /^(\d{1,3})年(?:(\d{1,2})(?:か|ヶ|カ|箇)月|(半))?$/.exec(s)
    if (n && Number(n[2] || 0) < 12) return Number(n[1]) * 12 + (n[3] ? 6 : Number(n[2] || 0))
    return unsigned(s.replace(/(?:か|ヶ|カ|箇)月$/, ''))
  }
  return unsigned(unit && s.endsWith(unit) ? s.slice(0, -unit.length) : s)
}

function matchingChoice(field: Field & { type: 'choice' }, key: string, s: string) {
  const choices = Object.entries(field.choices)
  const match = choices.find(([, v]) => v.normalize('NFKC').replace(/\s/g, '') === s)
  if (match) return match[0]
  if (key === 'fiscal') {
    if (/^(?:2026|令和[8八]|[rR]8)(?:年度?)?$/.test(s)) return 'fy26'
    if (/^(?:2027|令和[9九]|[rR]9)(?:年度?)?$/.test(s)) return 'fy27'
  }
  if (key === 'prefecture') {
    const name = s
      .replace(/^(?:勤務先|勤務地)(?:は|が)?/, '')
      .replace(/で(?:働いています|勤務しています|勤務)$/, '')
    return choices.find(([, v]) => v === name || v.replace(/[都府県]$/, '') === name)?.[0]
  }
  if ('yes' in field.choices && 'no' in field.choices) {
    if (/^(?:はい|います|あります|あり|いる)$/.test(s)) return 'yes'
    if (/^(?:いいえ|いません|ありません|なし|いない)$/.test(s)) return 'no'
  }
}

// Only a complete, single answer to the current question can be accepted.
export function readReply(rule: Rule, key: string, facts: Facts, raw: string, today = japanDay()): Reply {
  const field = entryField(rule, key, facts)
  const fail = (message: string): Reply => ({ kind: 'error', message })
  if (raw.length > 120 || !Object.hasOwn(rule.fields, key))
    return fail('この項目の答えを短く一つだけ入力してください。')
  const text = raw.normalize('NFKC').trim()
  if (/\d\s+\d/.test(text)) return fail('数字の途中の空白を取り除いてください。')
  let s = text
    .replace(/\s/g, '')
    .replace(/[。!！]$/, '')
    .replace(/(?:です|でした)$/, '')
  if (!s) return fail('回答を入力するか、候補を選んでください。')
  if (rule.id === 'penrelief') {
    if (key === 'reliefAge') {
      if (/^(?:現在|いま|今|申請日)/.test(s))
        return fail('調べたい月の末日に達している年齢を確認してください。')
      const a = /^(?:(?:対象)?月末(?:時点)?(?:は|で)?)?(?:満)?(\d{1,3})[歳才]?$/.exec(smallNumbers(s))
      if (a && Number(a[1]) <= 120) return { kind: 'answer', value: reliefBand(Number(a[1])) }
    }
    if (key === 'reliefClass' && /^(?:学生|第[一1]号|未納|失業中)$/.test(s))
      return fail('その月の加入区分、在学と納付状況を合わせて下の候補から選んでください。')
    if (
      key === 'reliefFamily' &&
      /^(?:独身|未婚|配偶者あり|配偶者なし|自分が世帯主|親が世帯主|父が世帯主|母が世帯主)$/.test(s)
    )
      return fail('配偶者の有無と、世帯主が誰かを合わせて確認します。')
  }
  if (rule.id === 'penwindow' && key === 'reliefLeft') {
    if (/失業日|喪失日|最終出勤|翌日/.test(s))
      return fail('離職票で「離職年月日」を確認してください。失業日はその翌日です。')
    s = s
      .replace(/^(?:離職日|退職日|離職年月日)(?:は|:)?/, '')
      .replace(/(?:に|付で)?(?:退職|離職)(?:しました|した)?$/, '')
  }
  if (rule.id === 'nhiloss') {
    if (key === 'lossCode') {
      const value =
        /^(?:(?:離職(?:理由(?:の)?(?:番号|コード)?|コード)|理由コード|コード)(?:の?欄)?(?:は|が|:|=)?)?([1-9]\d)$/.exec(
          s,
        )
      if (!value)
        return fail('「12. 離職理由」の欄に書かれた2桁だけを入力してください。証書番号などは不要です。')
      s = value[1]
    }
    if (key === 'lossAge') {
      if (/^今|現在|申請|再就職/.test(s)) return fail('離職した日の満年齢を入力してください。')
      s = s.replace(
        /^(?:退職時|離職時|離職日|退職日|離職した日|退職した日)(?:点|当日)?(?:の満?年齢)?(?:で|は|に|:)?/,
        '',
      )
    }
    if (key === 'lossPaper' && /^(?:雇用保険)?受給資格(?:者証|通知)$/.test(s))
      return fail('右上の「高」「特」の表示や船員保険の扱いを確認して、該当する書類を選んでください。')
  }
  if (rule.id === 'nhiincome' && (key === 'lossWage' || key === 'lossSalary')) {
    if (key === 'lossWage') {
      if (/所得|手取り|月給|支給月額/.test(s))
        return fail('2025年の給与収入の総額を確認します。源泉徴収票の支払金額を入力してください。')
      s = s.replace(
        /^(?:本人の)?(?:(?:2025年|令和(?:0?7|七)年)(?:分|中)?(?:の)?)?(?:給与収入|年収|支払金額)(?:は|が|:)?/,
        '',
      )
    } else {
      if (/年収|収入|手取り|月給|支払金額|控除前/.test(s))
        return fail('前年の給与所得を確認します。給与所得控除を引いた後の金額を入力してください。')
      s = s.replace(
        /^(?:本人の)?(?:(?:前年|去年|昨年)(?:分|中)?(?:の)?)?給与所得(?:控除後(?:の金額)?)?(?:は|が|:)?/,
        '',
      )
    }
  }
  if (
    rule.id === 'swapcheck' &&
    key === 'swapIssuer' &&
    /^(?:アメリカ(?:合衆国)?|米国|USA|米国の免許|アメリカの免許|ワシントン)$/i.test(s)
  )
    return fail(
      '米国は州によって扱いが変わります。免許を発給した州を選んでください。ワシントン州とワシントンDCも扱いが異なります。',
    )
  if (
    rule.id === 'visitperiod' &&
    key === 'termPaper' &&
    /^(?:外国の)?(?:国際(?:運転)?免許(?:証)?|IDP)$/i.test(s)
  )
    return fail(
      '国際免許には2つの様式があります。附属書10か附属書9かを原本で確認してください。不確かな場合は「種類や期限が不明」を選べます。',
    )
  if (rule.id === 'taitofee') {
    if (key === 'feePeriod' && /^(?:東京都)?台東区(?:在住|に住んでいます|に住んでる)?$/.test(s))
      return fail(
        '台東区での加入期間も確認します。世帯全員が2026年4月から翌3月まで変更なく国保に加入しているか、下の候補から選んでください。',
      )
    if (key === 'feeHeadBand' || key === 'feeMateBand') {
      const age = /^(?:今|現在)?(\d{2})[歳才]$/.exec(smallNumbers(s))
      if (age) {
        const band = stableBand(Number(age[1]))
        if (band) return { kind: 'answer', value: band }
        return fail(
          '年齢だけでは年度を通した区分を確認できません。2026年4月から翌3月までの区分を選んでください。40歳・65歳・75歳に達するなどの場合は「区分が変わる・不明」を選べます。',
        )
      }
    }
    if (/^fee(?:Head|Mate)(?:Net|Pay)$/.test(key)) {
      if (/年度|202[46]年|令和(?:[68六八])年|今年|来年|前々年|一昨年/.test(s))
        return fail(
          '2026年度の国保料には、2025年1月から12月までの金額が必要です。この年に対応する金額を入力してください。',
        )
      const label = key.endsWith('Pay')
        ? /^(?:給与収入|給与年収|年収|支払金額)(?:は|が|:)?/
        : /^(?:給与所得|事業所得|所得金額|所得)(?:は|が|:)?/
      s = s
        .replace(/^(?:2025年|令和(?:0?7|七)年|去年|昨年|前年)(?:分|中)?(?:の|は|:)?/, '')
        .replace(label, '')
    }
  }
  if (rule.id === 'taitopay' && key === 'payScope' && /^(?:年額|10回|普通徴収|台東区)$/.test(s))
    return fail(
      '自治体と納め方を確認します。台東区の2026年度に普通徴収で全10回のままか、納付書を見て選んでください。',
    )
  if (/^(?:あとで|スキップ)$/.test(s)) return { kind: 'skip' }
  if (/^(?:わからない|分からない|わかりません|分かりません|不明)$/.test(s)) {
    // Unknown and deferred are distinct when the question explicitly offers a review.
    if (
      field.type === 'choice' &&
      (Object.hasOwn(offenceReplies, rule.id + '.' + key) ||
        Object.hasOwn(lightingReplies, rule.id + '.' + key) ||
        Object.hasOwn(laneReplies, rule.id + '.' + key) ||
        Object.hasOwn(fixedReplies, rule.id + '.' + key) ||
        Object.hasOwn(licenceFineReplies, rule.id + '.' + key) ||
        Object.hasOwn(phoneReplies, rule.id + '.' + key) ||
        Object.hasOwn(speedReplies, rule.id + '.' + key) ||
        Object.hasOwn(spacingReplies, rule.id + '.' + key) ||
        Object.hasOwn(passingReplies, rule.id + '.' + key)) &&
      Object.hasOwn(field.choices, 'other')
    )
      return { kind: 'answer', value: 'other' }
    if (
      field.type === 'choice' &&
      (Object.hasOwn(creditReplies, rule.id + '.' + key) || Object.hasOwn(fixedReplies, rule.id + '.' + key))
    ) {
      for (const value of ['unknown', 'unsure', 'special', 'other'])
        if (Object.hasOwn(field.choices, value)) return { kind: 'answer', value }
    }
    if (rule.id === 'nhibill' && (key === 'filedExit' || key === 'familyNhi'))
      return { kind: 'answer', value: 'unknown' }
    return { kind: 'skip' }
  }
  let v: Scalar | undefined
  if (field.type === 'choice') {
    v = matchingChoice(field, key, s)
    if (
      rule.id === 'jobdaily' &&
      key === 'basis' &&
      facts.monthlyWage !== undefined &&
      /^(?:はい|はい、同じ|同じ|ずっと同じ|変わりません)$/.test(s)
    )
      v = 'month'
    if (v === undefined) v = licenceElapsed(rule.id, key, s)
    if (v === undefined && renewalAgeField(rule.id, key)) v = renewalAgeReply(key, s)
    if (v === undefined && rule.id === 'crashyears' && key === 'elapsed') v = certificatePeriod(s)
    if (v === undefined && rule.id === 'svcqual' && key === 'period') v = periodReply(s)
    if (v === undefined && Object.hasOwn(creditReplies, rule.id + '.' + key)) v = creditReply(key, s)
    const replies =
      creditReplies[rule.id + '.' + key] ??
      averageReplies[rule.id + '.' + key] ??
      insolvencyReplies[rule.id + '.' + key] ??
      offenceReplies[rule.id + '.' + key] ??
      lightingReplies[rule.id + '.' + key] ??
      laneReplies[rule.id + '.' + key] ??
      fixedReplies[rule.id + '.' + key] ??
      licenceFineReplies[rule.id + '.' + key] ??
      phoneReplies[rule.id + '.' + key] ??
      speedReplies[rule.id + '.' + key] ??
      spacingReplies[rule.id + '.' + key] ??
      passingReplies[rule.id + '.' + key] ??
      manoeuvreReplies[rule.id + '.' + key] ??
      reliefReplies[rule.id + '.' + key] ??
      billingReplies[rule.id + '.' + key] ??
      householdReplies[rule.id + '.' + key] ??
      internationalReplies[rule.id + '.' + key] ??
      basicReplies[rule.id + '.' + key] ??
      rejobReplies[rule.id + '.' + key] ??
      weekReplies[rule.id + '.' + key] ??
      payReplies[rule.id + '.' + key] ??
      expenseReplies[rule.id + '.' + key] ??
      wardenReplies[rule.id + '.' + key] ??
      ticketReplies[rule.id + '.' + key] ??
      parkingReplies[rule.id + '.' + key] ??
      garageReplies[rule.id + '.' + key] ??
      roadsideReplies[rule.id + '.' + key] ??
      cargoReplies[rule.id + '.' + key] ??
      copiesReplies[rule.id + '.' + key] ??
      employerReplies[rule.id + '.' + key] ??
      occupationReplies[rule.id + '.' + key] ??
      lectureReplies[rule.id + '.' + key] ??
      licenceReplies[rule.id + '.' + key] ??
      renewalReplies[rule.id + '.' + key] ??
      incidentReplies[rule.id + '.' + key] ??
      serviceReplies[rule.id + '.' + key] ??
      accidentReplies[rule.id + '.' + key] ??
      filingReplies[rule.id + '.' + key] ??
      equalityReplies[rule.id + '.' + key] ??
      protectionReplies[rule.id + '.' + key] ??
      mobilityReplies[rule.id + '.' + key] ??
      cycleReplies[rule.id + '.' + key] ??
      travelReplies[rule.id + '.' + key] ??
      dutyReplies[rule.id + '.' + key] ??
      familyReplies[rule.id + '.' + key] ??
      residentReplies[rule.id + '.' + key]
    if (!v && replies)
      v = Object.keys(replies).find(
        (choice) => Object.hasOwn(field.choices, choice) && replies[choice].includes(s),
      )
    if (v === undefined) return fail('どの選択肢か特定できません。該当するものを選んでください。')
  } else if (field.type === 'date') {
    if (rule.id === 'visitperiod' || key === 'divorce' || key === 'arose' || key === 'eventDay') {
      const day = optionsFor(rule, key, facts, today).find((o) => o.label === s)?.value
      if (typeof day === 'string') s = day
    }
    if (rule.id === 'resplace' && key === 'moved')
      s = s
        .replace(/^(?:転居日|引っ?越し日)(?:は|が|:)?/, '')
        .replace(/(?:に)?(?:引っ?越し|転居)(?:した|しました)$/, '')
    if (key === 'divorce')
      s = s
        .replace(/^(?:離婚(?:成立)?日|離婚したの)(?:は|が|:)?/, '')
        .replace(/(?:に)?離婚(?:した|しました|成立)$/, '')
    if (key === 'arose')
      s = s
        .replace(/^(?:養育費の)?発生日(?:は|が|:)?/, '')
        .replace(/(?:に)?(?:生じた|発生した|発生しました|発生)$/, '')
    if (rule.id === 'wage' && key === 'day')
      s = s
        .replace(/^(?:勤務日|働いた日|働いたの)(?:は|が)?/, '')
        .replace(/(?:に)?(?:働きました|勤務しました)$/, '')
    if (key === 'coveredDay') {
      const m = /^((?:\d{4}|令和\d{1,2})年\d{1,2}月)(?:分)?$/.exec(s)
      if (m) s = m[1] + '1日'
    }
    v = calendar(s, today)
    if (!validDate(v))
      return fail(
        '年・月・日を含む実在する日付を入力してください。西暦または昭和・平成・令和で指定できます。',
      )
  } else {
    const unit = field.unit
    const label = field.label.normalize('NFKC').replace(/\s/g, '')
    if (s.startsWith(label)) s = s.slice(label.length).replace(/^(?:は|が|:)/, '')
    if (rule.id === 'swapstay' && key === 'stayDays')
      s = s.replace(/^(?:合計|通算)/, '').replace(/日間$/, '日')
    if (rule.id === 'swapmarks' && key === 'swapCorrect')
      s = s
        .replace(/^50問中/, '')
        .replace(/(?:正解|正答)(?:した)?$/, '')
        .replace(/^(?:正解|正答)(?:は|が)?/, '')
    if (rule.id === 'swapmarks' && key === 'swapScore')
      s = s.replace(/^100点(?:満点)?中/, '').replace(/ポイント$/, '点')
    if (rule.id === 'visitweeks' && key === 'gestation') s = s.replace(/^妊娠(?:第)?/, '')
    if (rule.id === 'strikevote' && key === 'voteYes') s = s.replace(/票$/, '人')
    if (unit === '人') {
      if (/^(?:いません|いない|ゼロ)$/.test(s)) s = '0'
      if (s === 'ひとり') s = '1'
      if (s === 'ふたり') s = '2'
      s = s.replace(/名$/, '人')
    }
    if (unit === '円' && s === 'ゼロ') s = '0'
    if (rule.id === 'lowbeam' || rule.id === 'carlamp' || rule.id === 'parklamp') {
      if (key === 'darkRange') s = s.replace(/^(?:視界|見通し)(?:は|が|:)?/, '')
      if (key === 'parkWidth')
        s = s.replace(/^(?:道路の幅員|車道幅員?|車道の幅員?|道幅|幅員)(?:は|が|:)?/, '')
      if (key === 'lampAhead')
        s = s.replace(/^前方(?:は|が|:)?/, '').replace(/まで(?:明瞭に|はっきり)?見える$/, '')
      if (key === 'beamCd')
        s = s.replace(/^(?:前照灯の)?光度(?:は|が|:)?/, '').replace(/(?:cd|カンデラ)$/i, 'cd')
      if (key === 'beamCd') s = candelaWords(s)
    }
    s = smallNumbers(s)
    if (rule.id === 'resplace' && key === 'fiscal')
      s = s.replace(/^(?:令和|[rR])([1-9]\d?)(?:年度?)?$/, (_, y) => String(Number(y) + 2018) + '年度')
    if (rule.id === 'fileday' && key === 'incomeYear')
      s = s
        .replace(/^(?:令和|[rR])([1-9]\d?)(?:年(?:分)?)?$/, (_, y) => String(Number(y) + 2018) + '年分')
        .replace(/^(\d{4})年$/, '$1年分')
    if (rule.id === 'onestop' && key === 'recipients')
      s = s.replace(/(?:つの)?(?:自治体|市区町村|市町村)$/, '団体')
    if (rule.id === 'giftfile' && key === 'givenYear')
      s = s.replace(/^令和([1-9]\d?)年$/, (_, year) => String(Number(year) + 2018) + '年')
    if (
      (rule.id === 'jobcover' && key === 'weekly') ||
      (rule.id === 'exampart' && (key === 'weekly' || key === 'usual'))
    )
      s = s.replace(/^(?:1週間に|週に?|週の所定労働時間は?)(?=\d+時間)/, '')
    if (rule.id === 'jobcover' && key === 'prospect') s = s.replace(/日間$/, '日')
    if (rule.id === 'jobdaily') s = basicReply(key, s)
    if (rule.id === 'rejob') s = rejobReply(key, s)
    if (rule.id === 'weekextra' && unit === '分') {
      s = s
        .replace(new RegExp('^' + weekNames[key as WeekKey] + '(?:曜日?)?(?:は|が|:)?'), '')
        .replace(/^(?:実働|勤務時間|実労働時間)(?:は|が|:)?/, '')
      const n = shiftMinutes(s)
      if (n !== undefined) s = String(n)
    }
    if (rule.id === 'paymonth') {
      if (key === 'basePay') s = s.replace(/^(?:割増の基礎は?|算入額|月給)(?:は|が|:)?/, '')
      if (key === 'basePay' && /^\d+\.\d+万円?$/.test(s)) {
        const n = payYen(s)
        if (n !== undefined) s = String(n)
      }
      if (unit === '分') {
        if (key === 'nightMinutes') s = s.replace(/^深夜(?:労働|勤務|分)?(?:は|が|:)?/, '')
        if (key === 'holidayMinutes') s = s.replace(/^法定休日(?:労働|出勤)?(?:は|が|:)?/, '')
        if (key === 'overtimeMinutes') s = s.replace(/^法定時間外(?:労働)?(?:は|が|:)?/, '')
        if (key === 'yearMinutes') s = s.replace(/^年間(?:の?所定(?:労働)?時間)?(?:は|が|:)?/, '')
        if (key === 'monthMinutes') s = s.replace(/^(?:毎月の?|月の?)?(?:所定(?:労働)?時間)(?:は|が|:)?/, '')
        if (/^(?:なし|無し|ない|ゼロ|ありません)$/.test(s)) s = '0'
        const n = payMinutes(s)
        if (n !== undefined) s = String(n)
      }
    }
    if (rule.id === 'break') {
      if (key === 'work') {
        if (/週/.test(s)) return fail('休憩を除いた1日分の実働時間を「8時間」のように入力してください。')
        s = s
          .replace(/^(?:実働|実労働時間)(?:は|が)?/, '')
          .replace(/^(?:1日(?:あたり|当たり|につき|に)?|毎日)(?=\d+(?:時間|分))/, '')
          .replace(/(?:働きました|働いた|働いてい?ます|働きます|の?勤務(?:しました|してい?ます)?)$/, '')
      } else {
        s = s
          .replace(/^(?:休憩時間|休憩|休けい|昼休み)(?:は|を|が)?/, '')
          .replace(/^(.*(?:分|時間半?))しか(?:取れ|とれ|休め)(?:なかった|ません|ない)$/, '$1')
          .replace(/(?:取りました|とりました|休みました|休んだ|休めました|取れました)$/, '')
        if (
          /^(?:なし|無し|ゼロ|ありません|(?:全然|全く|まったく|1度も)?(?:取れなかった|とれなかった|取れません|とれません|取ってない|取らなかった|休めなかった|休めません))$/.test(
            s,
          )
        )
          s = '0'
      }
      s = s.replace(/^(\d+時間)と(\d+分)$/, '$1$2')
    }
    if (rule.id === 'leave') {
      if (key === 'months') s = s.replace(/^(?:入社して|勤続|継続勤務)(?:は|が)?/, '')
      if (key === 'minutes' && /(?:1日|毎日)/.test(s))
        return fail('契約で決まっている週の合計時間を「週15時間」のように入力してください。')
      if (key === 'minutes' || (key === 'days' && facts.period === 'weekly'))
        s = s.replace(/^(?:週|毎週)(?:に)?/, '')
      if (key === 'days' && facts.period === 'annual') s = s.replace(/^年間(?:で)?/, '')
    }
    if (rule.id === 'notice' && key === 'notice') s = s === '即日' ? '0' : s.replace(/日前$/, '日')
    if (rule.id === 'postpartum' && key === 'day') s = s.replace(/^産後/, '').replace(/日目$/, '日')
    if (rule.id === 'income' && key === 'taxable') s = s.replace(/^課税所得(?:は|が)?/, '')
    if (rule.id === 'wage' && key === 'hourly') s = s.replace(/^時給(?:は|が)?/, '')
    if (rule.id === 'speedfine' && unit === 'km/h') {
      // Each reply must describe only the quantity currently requested.
      if (key === 'paceOver')
        s = s
          .replace(/^(?:超過(?:分|幅)?|オーバーした分|差)(?:は|が)?/, '')
          .replace(/(?:の)?(?:オーバー|超過|超えた|超えました)(?:した|しました)?$/, '')
      if (key === 'paceLimit')
        s = s.replace(/^(?:制限速度|制限|最高速度|規制速度|法定速度)(?:は|が)?/, '').replace(/制限$/, '')
      if (key === 'paceActual')
        s = s
          .replace(/^(?:実測(?:速度)?|走行速度|実際の速度|実際)(?:は|が)?/, '')
          .replace(/(?:で走行|で走った|で走りました|出した|出しました)$/, '')
      if (key === 'paceOver' && measurement(s, 'km/h') === undefined)
        return fail(
          '超えた分だけを整数で入力してください。例「18キロオーバー」。実際の速度や制限速度は入力項目を選び直してください。',
        )
    }
    if (rule.id === 'salary' && unit === '円') {
      const clean =
        key === 'gross'
          ? s.replace(/^(?:年収|年俸|給与収入)(?:は|が|:)?/, '')
          : s.replace(/^(?:社会保険料|社保)(?:は|が|:)?/, '')
      v = yenAmount(clean)
    } else v = numeric(s, unit)
    if (v === undefined) {
      if (key === 'beamCd')
        return fail(
          '光度を「10,001cd」「1万カンデラ」のように整数で入力してください。ルーメンやワットからは換算できません。',
        )
      if (key === 'parkWidth')
        return fail('車道幅を「550cm」「5.5m」のように入力してください。cm未満は丸めないでください。')
      if (key === 'darkRange' || key === 'lampAhead')
        return fail('距離を「50m」「200メートル」のように、メートル単位の整数で入力してください。')
      if (unit === 'mm')
        return fail(
          '「1.8m」「30cm」「300mm」のように、1mm単位で表せる値を一つ入力してください。数字だけならmmです。',
        )
      if (unit === 'g' || unit === 'kg')
        return fail(
          '「350kg」「1.5t」のように' +
            unit +
            '単位で表せる重さを一つ入力してください。数字だけなら' +
            unit +
            'です。',
        )
      if (unit === 'm')
        return fail(
          '確定した直線距離を「2,001m」「1.8km」のように入力してください。メートル未満を丸めずに確認してください。',
        )
      if (unit === 'km/h')
        return fail(
          '時速を整数で入力してください。例「時速17km」「17km/h」。小数は丸めず、値を確認してください。',
        )
      if (unit === 'W')
        return fail('定格出力を1W単位で入力してください。例「600W」「0.6kW」。端数は丸めないでください。')
      if (unit === '%')
        return fail(
          '補助力を人力の何%かで入力してください。例「120%」「1.2倍」。1%未満の端数は丸めないでください。',
        )
      if (unit === 'cm' && (rule.id === 'cyclefit' || rule.id === 'smallmotor'))
        return fail(
          '「1.8m」「55cm」のように正確な長さを1cm単位で入力してください。端数があれば丸めず、後で確認してください。',
        )
      if (unit === 'cm')
        return fail('「3.5m」「350cm」のように、1cm単位で入力してください。数字だけならcmで扱います。')
      if (unit === 'bp') return fail('年率を 14.6% のように小数第2位までで入力してください。')
      if (unit === '分')
        return fail('「45分」「1時間半」のように一つの時間を入力してください。数字だけなら分で扱います。')
      if (unit === '円') return fail('円単位の金額を一つ入力してください。例「1200円」「300万円」')
      return fail('「' + (unit || '数字') + '」で、一つの整数を入力してください。')
    }
  }
  const problem = fieldError(field, v)
  return problem ? fail(problem) : { kind: 'answer', value: v }
}
