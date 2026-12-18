import { choice, integer, invalid, result, review, rule, scope } from '../engine.ts'

const area = '労働'
export function minimumBreak(work: number) {
  return work > 480 ? 60 : work > 360 ? 45 : 0
}
export const breaks = rule({
  id: 'break',
  area,
  name: '休憩時間',
  question: '勤務の途中に、何分の休憩が必要？',
  primary: 'labor.34.1',
  scope:
    '一般の労働者について、1日の実労働と途中で自由に使えた休憩の合計を分単位で比較します。一斉付与や労働時間規制全体は別に確認します。',
  fields: {
    work: integer('実労働時間', '分', 0, 1440, '休憩を除き、残業を含めます。8時間は480分です。'),
    rest: integer('途中で自由に使えた休憩', '分', 0, 1440, '始業前・終業後の時間は含めません。'),
    applicability: scope(
      '適用関係',
      '通常の労働者・休憩の特例なし',
      '管理監督者・特例・待機時間などの確認が必要',
    ),
  },
  incompleteReview({ applicability }) {
    if (applicability === 'review')
      return {
        reason: '適用除外や指揮命令下の待機時間が未確認です。',
        detail: '待機義務や自由に使えた時間を確認し、労働と休憩を区分してから分数を比較してください。',
        refs: ['labor.34.3', 'labor.41.1', 'labor.41_2.1'],
      }
  },
  run({ work, rest, applicability }, step) {
    if (work === 0 && rest > 0)
      return invalid('実労働が0分の場合、勤務途中の休憩は入力できません。', 'work', 'rest')
    if (work + rest > 1440) return invalid('実労働と休憩の合計が1日を超えています。', 'work', 'rest')
    if (applicability === 'review') {
      step(
        '適用関係',
        '適用除外や指揮命令下の待機時間を先に確認します。',
        'labor.41.1',
        'labor.41_2.1',
        'labor.34.3',
      )
      return review(
        '職名だけでは管理監督者に当たるか判断できません。電話当番などを休憩に含めていないかも確認してください。',
      )
    }
    const required = minimumBreak(work),
      shortfall = Math.max(0, required - rest)
    step(
      '時間帯の特定',
      work +
        '分は' +
        (work > 480 ? '8時間を超えます。' : work > 360 ? '6時間を超え、8時間以下です。' : '6時間以下です。'),
      'labor.34.1',
    )
    step(
      '最低休憩時間',
      required
        ? 'この区分では少なくとも' + required + '分必要です。'
        : 'この項による最低時間の指定はありません。',
      'labor.34.1',
    )
    step(
      '不足分の計算',
      '必要 ' + required + '分 − 取得 ' + rest + '分 → 不足 ' + shortfall + '分',
      'labor.34.1',
      'labor.34.3',
    )
    return result(
      shortfall ? 'unmet' : 'met',
      shortfall
        ? shortfall + '分不足しています'
        : required
          ? '最低時間を満たしています'
          : '最低時間の指定はありません',
      '実労働' + work + '分に対し、必要な休憩は' + required + '分、入力された休憩は' + rest + '分です。',
      { required, shortfall },
    )
  },
})

export const leaveTable = [
  [1, 2, 2, 2, 3, 3, 3],
  [3, 4, 4, 5, 6, 6, 7],
  [5, 6, 6, 8, 9, 10, 11],
  [7, 8, 9, 10, 12, 13, 15],
  [10, 11, 12, 14, 16, 18, 20],
] as const
export function leaveBand(minutes: number, period: string, days: number) {
  if (minutes >= 1800) return 5
  if (period === 'weekly') return Math.min(5, days)
  return [48, 73, 121, 169, 217].filter((limit) => days >= limit).length
}
export const leave = rule({
  id: 'leave',
  area,
  name: '年次有給休暇',
  question: '今回の基準日に、何日の年休が付く？',
  primary: 'labor.39.1',
  scope:
    '通常の基準日に新たに発生する日数です。出勤みなしや除外日を反映した日数を使います。繰越残高、斉一的取扱い、前倒し付与は対象外です。',
  fields: {
    months: integer(
      '基準日時点の継続勤務',
      'か月',
      0,
      1200,
      '6、18、30か月…と、雇入れからの満月数を指定します。',
    ),
    total: integer('算定期間の全労働日', '日', 0, 366),
    attended: integer(
      '出勤扱いの日数',
      '日',
      0,
      366,
      '業務災害による療養や育児休業など、出勤とみなす期間を含めます。',
    ),
    minutes: integer('週所定労働時間', '分', 1, 10080, '30時間は1,800分です。'),
    period: choice('労働日数を定める単位', { weekly: '1週間', annual: '週以外（年間日数で入力）' }),
    days: integer('所定労働日数', '日', 1, 366),
    applicability: scope(
      '算定の前提',
      '通常の基準日・出勤日を整理済み',
      '前倒し付与や出勤扱いに不明点がある',
    ),
  },
  run({ months, total, attended, minutes, period, days, applicability }, step) {
    if (attended > total) return invalid('出勤日数が全労働日を超えています。', 'attended', 'total')
    if (period === 'weekly' && (days > 7 || minutes > days * 1440))
      return invalid('週所定日数と労働時間が両立しません。', 'days', 'minutes', 'period')
    if (months === 6 && total > 184)
      return invalid('最初の6か月の全労働日が184日を超えています。', 'total', 'months')
    step('継続勤務', months + 'か月。通常は6か月後、以降12か月ごとの付与です。', 'labor.39.1', 'labor.39.2')
    if (applicability === 'review') {
      step('出勤扱い', 'みなし出勤や基準日の確認が必要です。', 'labor.39.10')
      return review('出勤みなし、全労働日から除く日、前倒しの取扱いを確認してください。')
    }
    if (months < 6)
      return result('unmet', '初回の基準日前です', '通常の初回付与は継続勤務6か月後です。', { grant: 0 })
    if ((months - 6) % 12 !== 0)
      return review('通常の基準月は6、18、30か月…です。対象の基準日時点の勤務月数で計算してください。')
    if (!total) return review('全労働日が0日のため、出勤率の計算ができません。')
    const enough = attended * 5 >= total * 4
    step(
      '出勤率の確認',
      attended +
        '日 ÷ ' +
        total +
        '日。' +
        attended * 5 +
        (enough ? ' ≥ ' : ' < ') +
        total * 4 +
        '（8割' +
        (enough ? '以上' : '未満') +
        '）',
      'labor.39.1',
      'labor.39.2',
      'labor.39.10',
    )
    if (!enough)
      return result(
        'unmet',
        '今回の法定付与はありません',
        '出勤率が8割に届きません。過年度の残日数は別に確認してください。',
        { grant: 0 },
      )
    const band = leaveBand(minutes, period, days)
    step(
      '比例付与の区分',
      '週' +
        minutes +
        '分・' +
        (period === 'weekly' ? '週' : '年') +
        days +
        '日 → ' +
        (band === 5 ? '通常付与' : band ? '週' + band + '日相当' : '比例付与表の下限未満'),
      'labor.39.3',
      'workrules.24_3.1',
      'workrules.24_3.3',
      'workrules.24_3.4',
      'workrules.24_3.5',
    )
    if (!band)
      return result(
        'unmet',
        '比例付与表の下限未満です',
        '週30時間未満で、週以外の期間で定めた年間日数が48日未満です。',
        { grant: 0 },
      )
    const column = Math.min(6, (months - 6) / 12)
    const grant = leaveTable[band - 1][column]
    step(
      '付与表の参照',
      (column === 6 ? '78か月以上' : months + 'か月') + 'の欄で' + grant + '日です。',
      band === 5 ? (column ? 'labor.39.2' : 'labor.39.1') : 'workrules.24_3.3',
    )
    return result(
      'calculated',
      grant + '日が新たに付与されます',
      band === 5 ? '通常の付与日数です。' : '所定労働日数に応じた比例付与です。',
      { grant, band },
    )
  },
})

export function designationDays(grant: number, credited: number) {
  return grant < 10 ? 0 : Math.max(0, 5 - credited)
}
export const designation = rule({
  id: 'designation',
  area,
  name: '年休の年5日取得',
  question: '使用者が時季を指定すべき日数はあと何日？',
  primary: 'labor.39.7',
  scope:
    '通常の基準日から1年のうち、本人の請求と計画年休で既に取得した全日分を控除します。使用者による時季指定前を想定します。',
  fields: {
    grant: integer('今回の法定付与日数', '日', 0, 20, '繰越分は含めません。'),
    credited: integer(
      '本人の請求・計画年休で取得済み',
      '日',
      0,
      40,
      'この期間中に取得した対象日数。時間単位の取得は含めません。',
    ),
    applicability: scope(
      '付与と取得の方法',
      '通常の基準日・全日単位で取得',
      '前倒し・分割付与や半日取得等がある',
    ),
  },
  run({ grant, credited, applicability }, step) {
    step('対象となる付与日数', grant + '日' + (grant >= 10 ? ' ≥ ' : ' < ') + '10日', 'labor.39.7')
    if (applicability === 'review') return review('義務の対象期間や半日取得の扱いを確認してください。')
    const remaining = designationDays(grant, credited)
    if (grant < 10)
      return result('calculated', '年5日の時季指定の対象外です', '今回の法定付与が10日未満です。', {
        remaining,
      })
    step('既に取得した分を控除', '5日 − ' + Math.min(5, credited) + '日 ＝ ' + remaining + '日', 'labor.39.8')
    return result(
      'calculated',
      remaining ? 'あと' + remaining + '日の指定が必要です' : '残りの指定日数は0日です',
      '本人の請求や計画年休で取得した日数を5日まで差し引きました。',
      { remaining },
    )
  },
})

export function noticeDays(notice: number) {
  return Math.max(0, 30 - notice)
}
export const dismissal = rule({
  id: 'notice',
  area,
  name: '解雇予告手当',
  question: '予告期間を補う手当は平均賃金の何日分？',
  primary: 'labor.20.1',
  scope:
    '原則が適用される解雇の予告日数だけを確認します。平均賃金の算定、解雇理由の妥当性や解雇の有効性は判断しません。',
  fields: {
    notice: integer('予告から解雇まで', '日', 0, 3650, '予告の翌日から解雇日までの暦日数。即日なら0日です。'),
    applicability: scope(
      '解雇の前提',
      '解雇制限・適用除外・例外なし',
      '試用期間、解雇制限、除外認定等を確認したい',
    ),
  },
  run({ notice, applicability }, step) {
    if (applicability === 'review') {
      step(
        '適用範囲',
        '解雇制限、除外認定、契約形態等を先に確認します。',
        'labor.19.1',
        'labor.20.3',
        'labor.21.1',
      )
      return review('試用期間でも14日を超えて引き続き使用された場合などは取扱いが変わります。')
    }
    const days = noticeDays(notice)
    step('原則の予告期間', '原則は少なくとも30日前の予告です。', 'labor.20.1')
    step('短縮する日数', '30日 − ' + notice + '日 → 不足 ' + days + '日', 'labor.20.2')
    return result(
      'calculated',
      days ? '平均賃金の' + days + '日分以上' : '予告日数の不足はありません',
      '予告期間だけを基にした計算です。解雇の有効性は別の問題です。',
      { days },
    )
  },
})

export function conversionEligible(months: number, contracts: number) {
  return contracts >= 2 && months > 60
}
export const conversion = rule({
  id: 'conversion',
  area,
  name: '無期転換の申込み',
  question: '有期契約の回数と通算期間の条件を満たす？',
  primary: 'contract.18.1',
  scope:
    '同じ使用者との、2013年4月以降に始まる連続した有期契約を満月単位で確認します。すでに始まった現契約は満了までの期間を含めます。申込み自体は別途必要です。',
  fields: {
    contracts: integer('始期が到来した契約数', '件', 1, 1200, '最初の契約を含めます。'),
    months: integer(
      '現契約満了までの通算契約期間',
      'か月',
      1,
      1200,
      '1年契約の5回目の更新後なら72か月です。',
    ),
    applicability: scope(
      '契約の前提',
      '同一使用者・連続契約・特例なし',
      '空白期間、特例、日単位の端数等がある',
    ),
  },
  run({ months, contracts, applicability }, step) {
    if (applicability === 'review') {
      step('通算期間の確認', '空白期間や特例の有無で通算対象が変わります。', 'contract.18.2')
      return review('空白期間の前後で契約期間を通算できるか、特例対象者かを確認してください。')
    }
    if (contracts > months)
      return invalid('1件あたり1か月以上である前提と契約数が両立しません。', 'contracts', 'months')
    const eligible = conversionEligible(months, contracts)
    step('契約回数', contracts + '件' + (contracts >= 2 ? ' ≥ ' : ' < ') + '2件', 'contract.18.1')
    step(
      '契約期間',
      months + 'か月' + (months > 60 ? ' > ' : ' ≤ ') + '60か月。5年ちょうどは含みません。',
      'contract.18.1',
    )
    return result(
      eligible ? 'met' : 'unmet',
      eligible ? '回数と期間の条件を満たします' : '回数または期間の条件が未達です',
      eligible
        ? '現契約の満了日までの申込みにより、原則として翌日から無期契約となります。'
        : '2契約以上で、通算契約期間が5年を超える必要があります。',
      { eligible: Number(eligible) },
    )
  },
})

export const postpartum = rule({
  id: 'postpartum',
  area,
  name: '産後の就業制限',
  question: '産後の就業制限が続く期間に当たる？',
  primary: 'labor.65.2',
  scope: '出産翌日を1日目として第65条第2項だけを確認します。医学的な就業可否や他の休業制度は扱いません。',
  fields: {
    day: integer('産後の日数', '日', 1, 365, '出産日当日は産前に含み、翌日が1日目です。'),
    request: choice('本人からの就業の請求', { yes: 'あり', no: 'なし', unknown: '未確認' }),
    doctor: choice('医師がその業務を支障なしと認めたか', {
      yes: '認めた',
      no: '認めていない',
      unknown: '未確認',
    }),
  },
  run({ day, request, doctor }, step) {
    step('出産翌日からの期間', day + '日目。6週間は42日、8週間は56日です。', 'labor.65.2')
    if (day > 56)
      return result(
        'calculated',
        '産後8週間を経過しています',
        'この項による産後の就業制限期間は終了しています。',
        { restricted: 0 },
      )
    if (day > 42) {
      step('6週間経過後の例外', '本人の請求と、その業務に関する医師の判断の両方が必要です。', 'labor.65.2')
      if (request === 'yes' && doctor === 'yes')
        return result('calculated', '例外の条件を満たします', '医師が支障なしと認めた業務に限られます。', {
          restricted: 0,
        })
      if (request !== 'no' && doctor !== 'no') return review('本人の請求と医師の判断を両方確認してください。')
    }
    return result(
      'calculated',
      '産後の就業制限期間です',
      day <= 42 ? '6週間を経過するまでは例外を適用できません。' : '就業制限の例外の条件がそろっていません。',
      { restricted: 1 },
    )
  },
})
export const laborRules = [breaks, leave, designation, dismissal, conversion, postpartum]
