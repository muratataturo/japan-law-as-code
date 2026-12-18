import { choice, date, integer, result, review, rule, scope } from '../engine.ts'
import { civilRange, dayAfter, displayDate } from './dates.ts'
const area = '契約'
export const coolingReading = {
  title: '消費者庁｜特定商取引法上のクーリング・オフ',
  url: 'https://www.no-trouble.caa.go.jp/pdf/20230607_1.pdf#page=1',
}
export const mailReading = {
  title: '消費者庁｜特定商取引法ガイド・通信販売',
  url: 'https://www.no-trouble.caa.go.jp/what/mailorder/',
}
export const minorReading = {
  title: '法務省｜契約について',
  url: 'https://www.moj.go.jp/seinen/chapter_02/commentary.html',
}
const methods = {
  door: '訪問販売',
  phone: '電話勧誘販売',
  service: '特定継続的役務提供',
  purchase: '訪問購入',
  chain: '連鎖販売取引',
  work: '業務提供誘引販売取引',
  online: '通信販売',
}
const coolingArticles = {
  door: '9',
  phone: '24',
  service: '48',
  purchase: '58_14',
  chain: '40',
  work: '58',
} as const
const onlineExplanation =
  '通信販売には原則としてクーリング・オフがありません。「通信販売の返品」で返品特約と引渡日を確認してください。'
export const cooling = rule({
  id: 'cooling',
  area,
  name: 'クーリング・オフ',
  primary: 'sale.9.1',
  question: '通常のクーリング・オフ期間に通知を出した？',
  scope:
    '対象取引・起算日を確認済みの場合に、通常の8日または20日の暦日を比較します。妨害、書面不備、適用除外や期間経過後の他の救済は別に確認します。',
  reading: [coolingReading, mailReading],
  fields: {
    method: choice('取引の種類', methods),
    start: date(
      '確認済みの起算日',
      '原則は適式な法定書面の受領日。連鎖販売で再販売商品購入が特定負担の場合、最初の引渡しが後ならその日です。',
    ),
    sent: date('通知を発した日'),
    applicability: scope(
      '適用の前提',
      '適用関係・起算日確認済み、妨害等なし',
      '不備・妨害・適用除外・起算日に疑問がある',
    ),
  },
  inputRefs: ({ method }) =>
    method === 'online'
      ? ['sale.15_3.1']
      : method
        ? ['sale.' + coolingArticles[method] + '.1']
        : ['sale.15_3.1', ...Object.values(coolingArticles).map((no) => 'sale.' + no + '.1')],
  incompleteReview({ method, applicability }) {
    if (method === 'online')
      return {
        reason: '通常の通信販売では返品特約の表示や商品引渡しを確認します。',
        detail: onlineExplanation,
        refs: ['sale.15_3.1'],
      }
    if (method && applicability === 'review')
      return {
        reason: methods[method] + 'の起算日や適用条件に不明点があります。',
        detail:
          '書面の有無や記載、勧誘の経緯などを確認してください。契約日だけから通常の末日を計算できません。',
        refs: ['sale.' + coolingArticles[method] + '.1'],
      }
  },
  run({ method, start, sent, applicability }, step) {
    if (method === 'online') {
      step('通信販売の扱い', '通常の通信販売では返品特約の表示や商品引渡しを確認します。', 'sale.15_3.1')
      return review(onlineExplanation)
    }
    const number = coolingArticles[method]
    const ref = 'sale.' + number + '.'
    const days = ['chain', 'work'].includes(method) ? 20 : 8
    step('取引と日数', methods[method] + 'の通常期間は' + days + '日間です。', ref + '1')
    if (applicability === 'review') {
      step(
        '対象と起算日を再確認',
        '書面不備、妨害、適用除外、商品の引渡日等の確認が必要です。',
        ref + '1',
        ...(['door', 'phone'].includes(method) ? ['sale.26.1'] : []),
      )
      return review(
        '通常の期間を過ぎていても解除できる場合があります。法定書面、勧誘の経緯、適用除外を確認してください。',
      )
    }
    if (!civilRange(start) || !civilRange(sent)) return review('収録する暦日の範囲外です。')
    if (sent < start)
      return review('受領前の撤回等は通常の期間比較から除いています。日付と通知内容を確認してください。')
    const end = dayAfter(start, days - 1)
    step(
      '起算日を含める',
      displayDate(start) + 'を1日目として、' + days + '日目は' + displayDate(end) + 'です。',
      ref + '1',
    )
    step(
      '通知した日と比較',
      sent + (sent <= end ? ' ≤ ' : ' > ') + end + '。書面または電磁的記録による通知を発した日で比較します。',
      ref + (method === 'service' ? '3' : '2'),
    )
    return result(
      sent <= end ? 'met' : 'unmet',
      sent <= end ? '通常の期間内の通知です' : '通常の期間を過ぎています',
      '通常の末日は' + displayDate(end) + 'です。ほかの解除事由や通知の有効性は判断しません。',
      { days, end },
    )
  },
})
export const mail = rule({
  id: 'mail-return',
  area,
  name: '通信販売の返品',
  primary: 'sale.15_3.1',
  question: '通販に返品特約がないときの8日間はいつまで？',
  scope:
    '広告を見て申し込んだ通常の通信販売の商品が対象です。返品特約、契約不適合、誤認表示、事業用取引等がある場合は別途確認します。',
  reading: [mailReading],
  fields: {
    received: date('商品の引渡日'),
    terms: choice('返品特約と適用関係', {
      none: '特約なし・他の例外なし',
      terms: '返品特約の表示あり',
      review: '表示や商品・取引に不明点がある',
    }),
  },
  incompleteReview({ terms }) {
    if (terms === 'terms' || terms === 'review')
      return {
        reason: '返品特約や取引条件の確認が先に必要です。',
        detail:
          '特約の表示と適用範囲を確認してください。引渡しや返品の条件が分からない状態では期間を計算しません。',
        refs: ['sale.15_3.1'],
      }
  },
  run({ received, terms }, step) {
    step(
      '特約の確認',
      terms === 'none' ? '返品の特約がない前提です。' : '広告や最終確認画面での表示内容の確認が必要です。',
      'sale.15_3.1',
    )
    if (terms !== 'none')
      return review('返品特約が所定の方法で表示されているか確認してください。商品の不具合等は別の問題です。')
    if (!civilRange(received)) return review('収録する暦日の範囲外です。')
    const end = dayAfter(received, 7)
    step(
      '引渡しを起点に8日間',
      displayDate(received) + 'を含めて8日目が' + displayDate(end) + 'です。',
      'sale.15_3.1',
    )
    step('返送費用', 'この規定による返品の費用は購入者が負担します。', 'sale.15_3.2')
    return result(
      'calculated',
      '8日目は' + displayDate(end),
      '通信販売の返品に関する規定です。返送費用は購入者が負担します。',
      { end },
    )
  },
})
export const minority = rule({
  id: 'minor',
  area,
  name: '未成年者の同意',
  primary: 'civil.5.1',
  question: '未成年者の契約に法定代理人の同意は必要？',
  scope:
    '2022年4月以降の未成年者の行為類型について、第5条の同意の要否を確認します。取消しの成否、意思能力、追認や返金の可否は判断しません。',
  reading: [minorReading],
  fields: {
    action: choice('行為の種類', {
      purchase: '通常の有償の購入',
      benefit: '単に権利を得る・義務を免れる行為',
      allowed: '処分を許された財産をその範囲で使用',
      business: '許可された営業の範囲内',
      review: '年齢の申告・許可の範囲等に争いがある',
    }),
  },
  inputRefs({ action }) {
    if (!action) return ['civil.5.1', 'civil.5.3', 'civil.6.1', 'civil.21.1']
    if (action === 'review') return ['civil.21.1', 'civil.5.2']
    return [action === 'allowed' ? 'civil.5.3' : action === 'business' ? 'civil.6.1' : 'civil.5.1']
  },
  run({ action }, step) {
    if (action === 'review') {
      step('個別事情を確認', '詐術に当たるかどうか等は事実関係によります。', 'civil.21.1', 'civil.5.2')
      return review(
        '年齢の入力だけで詐術と断定できません。保護者の関与、表示、本人の行為等を確認してください。',
      )
    }
    if (action === 'purchase') {
      step('同意の原則', '通常の有償契約を未成年者が行う前提です。', 'civil.5.1', 'civil.5.2')
      return result(
        'calculated',
        '原則として同意が必要です',
        '同意がなければ必ず無効になるという意味ではありません。',
        { consent: 1 },
      )
    }
    const ref = action === 'allowed' ? 'civil.5.3' : action === 'business' ? 'civil.6.1' : 'civil.5.1'
    const reason =
      action === 'allowed'
        ? '処分を許された財産の範囲です。'
        : action === 'business'
          ? '許された営業については成年者と同じ行為能力があります。'
          : '単に権利を得るか、義務を免れる場合の例外です。'
    step('例外を確認', reason, ref)
    return result('calculated', 'この行為について同意は不要です', reason, { consent: 0 })
  },
})

export const land = rule({
  id: 'land',
  area,
  name: '普通借地権の期間',
  primary: 'lease.3.1',
  question: '普通借地の設定・更新で、期間は何年？',
  scope:
    '借地借家法が適用される建物所有目的の普通借地で、当事者が設定・更新するときの年単位の存続期間です。更新の成否は扱いません。',
  fields: {
    stage: choice('設定・更新の別', { first: '新規の設定', renew: '初めての更新', later: '2回目以降の更新' }),
    years: integer('契約で定めた期間', '年', 0, 999, '期間を定めていないときは0年とします。'),
    applicability: scope(
      '借地の種類',
      '普通借地・旧法の経過措置なし',
      '定期借地・一時使用・旧法適用等を確認したい',
    ),
  },
  inputRefs: ({ stage }) =>
    stage ? [stage === 'first' ? 'lease.3.1' : 'lease.4.1'] : ['lease.3.1', 'lease.4.1'],
  run({ stage, years, applicability }, step) {
    if (applicability === 'review') {
      step(
        '借地の種類',
        '定期借地や一時使用には別の規定があります。',
        'lease.22.1',
        'lease.23.1',
        'lease.25.1',
      )
      return review('設定時期、定期借地の特約、契約の目的を確認してください。')
    }
    const minimum = stage === 'first' ? 30 : stage === 'renew' ? 20 : 10
    const ref = stage === 'first' ? 'lease.3.1' : 'lease.4.1'
    step('期間の原則', 'この段階での原則は' + minimum + '年です。', ref)
    step(
      '契約との比較',
      years > minimum
        ? '原則より長い' + years + '年の定めを使います。'
        : '原則の' + minimum + '年を使います。',
      ref,
      'lease.9.1',
    )
    return result(
      'calculated',
      '存続期間は' + Math.max(years, minimum) + '年',
      '原則より長い期間が定められているときはその期間を使います。',
      { minimum, years: Math.max(years, minimum) },
    )
  },
})
export const building = rule({
  id: 'building',
  area,
  name: '建物賃貸借の期間',
  primary: 'lease.29.1',
  question: '1年未満の賃貸借は期間の定めがある？',
  scope:
    '合意した期間について、借地借家法第29条第1項の扱いを確認します。定期借家契約の有効性や、更新・退去の可否は別の問題です。',
  fields: {
    months: integer('合意した契約期間', 'か月', 1, 1200),
    kind: choice('契約の種類', {
      standard: '普通建物賃貸借',
      fixed: '定期建物賃貸借の要件を確認済み',
      review: '定期借家の説明や一時使用等に疑問がある',
    }),
  },
  run({ months, kind }, step) {
    if (kind === 'review') {
      step(
        '契約の前提',
        '締結時の説明や一時使用の目的を確認します。',
        'lease.38.3',
        'lease.38.5',
        'lease.40.1',
      )
      return review('書面・電磁的記録による手続や事前説明、一時使用かどうかを確認してください。')
    }
    const indefinite = months < 12 && kind === 'standard'
    step('1年の境界', months + 'か月' + (months < 12 ? ' < ' : ' ≥ ') + '12か月', 'lease.29.1')
    if (kind === 'fixed')
      step(
        '定期建物賃貸借の例外',
        '要件を満たす定期建物賃貸借では第29条第1項の適用がありません。',
        'lease.38.1',
        'lease.38.2',
      )
    return result(
      'calculated',
      indefinite ? '期間の定めがないものとみなします' : 'この規定では期間の定めを否定しません',
      indefinite ? '1年未満の普通建物賃貸借です。' : '合意した期間は' + months + 'か月です。',
      { indefinite: Number(indefinite) },
    )
  },
})
export const marriage = rule({
  id: 'marriage',
  area: '暮らし',
  name: '婚姻適齢',
  primary: 'civil.731.1',
  question: '双方が婚姻適齢に達している？',
  scope:
    '現行の年齢要件だけを、確認済みの満年齢で評価します。婚姻の成立や他の要件、年齢引上げ前の経過措置は対象外です。',
  fields: { first: integer('1人目の満年齢', '歳', 0, 150), second: integer('2人目の満年齢', '歳', 0, 150) },
  run({ first, second }, step) {
    const met = Math.min(first, second) >= 18
    step('双方の年齢', first + '歳と' + second + '歳。どちらも18歳以上であることが必要です。', 'civil.731.1')
    return result(
      met ? 'met' : 'unmet',
      met ? '双方が婚姻適齢に達しています' : '18歳に達していない人がいます',
      '年齢以外の婚姻要件は別途確認してください。',
      { met: Number(met) },
    )
  },
})
export const contractRules = [cooling, mail, minority, land, building, marriage]
