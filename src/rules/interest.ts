import { choice, integer, result, review, rule, scope } from '../engine.ts'
import { yen } from './tax.ts'

const area = '契約'
export const interestReading = {
  title: '金融庁｜上限金利の引下げ',
  url: 'https://www.fsa.go.jp/policy/kashikin/04.pdf#page=6',
}
export const consumerReading = {
  title: '消費者庁｜消費者契約法第9条の解説',
  url: 'https://www.caa.go.jp/policies/policy/consumer_system/consumer_contract_act/annotations/assets/consumer_system_cms203_230915_12.pdf#page=36',
}
export function interestCap(principal: number) {
  return principal < 100000 ? 2000 : principal < 1000000 ? 1800 : 1500
}
export function defaultCap(principal: number, business: boolean) {
  return business ? 2000 : (interestCap(principal) * 146) / 100
}
export const percent = (bp: number) => String(bp / 100) + '%'
const principal = integer('元本', '円', 1, 1_000_000_000_000)
const rate = integer('契約年率（0.01%単位）', 'bp', 0, 100_000, '年18%は1800、年14.6%は1460です。')
function compared(actual: number, cap: number) {
  const excess = Math.max(0, actual - cap)
  return result(
    excess ? 'unmet' : 'met',
    excess ? '上限を' + String(excess / 100) + 'ポイント超えています' : '年率は上限の範囲内です',
    '契約年率 ' + percent(actual) + '、この規定での上限 ' + percent(cap) + '。超過部分の比較です。',
    { cap, excess },
  )
}
export const interest = rule({
  id: 'interest',
  area,
  name: '貸付利息の上限',
  question: '元本の区分に照らして、契約利率は上限以内？',
  primary: 'interest.1.1',
  scope:
    '単一または同じ営業貸主からの追加・同時の金銭消費貸借で、新規貸付の固定単利年率だけを比較します。保証料、天引き、手数料等を含む場合は個別確認です。',
  reading: [interestReading],
  fields: {
    principal,
    rate,
    kind: choice('貸付形態', {
      single: '単一の貸付',
      additional: '同じ営業貸主から追加・同時の貸付',
      review: '天引き・保証・諸費用等の確認が必要',
    }),
    balance: integer(
      '同じ営業貸主の他の対象元本',
      '円',
      0,
      1_000_000_000_000,
      '単一なら0。追加なら既存の残元本、同時なら他の同時貸付の元本合計。',
    ),
  },
  run({ kind, principal, balance, rate }, step) {
    if (kind === 'review' || (kind === 'single' && balance > 0) || (kind === 'additional' && balance === 0)) {
      step(
        '元本・利息の確認',
        '天引き・みなし利息・重複貸付・保証を確認します。',
        'interest.2.1',
        'interest.3.1',
        'interest.5.1',
        'interest.6.1',
        'interest.9.1',
      )
      return review('元本に含める金額や、手数料等を含む実質の利率を確認してください。')
    }
    const base = principal + balance
    if (kind === 'additional')
      step(
        '元本の合算',
        yen(principal) + ' ＋ ' + yen(balance) + ' ＝ ' + yen(base) + '。新規貸付分について比較します。',
        'interest.5.1',
      )
    const cap = interestCap(base)
    step(
      '元本区分',
      yen(base) +
        'は' +
        (cap === 2000 ? '10万円未満' : cap === 1800 ? '10万円以上100万円未満' : '100万円以上') +
        '。上限は年' +
        percent(cap) +
        'です。',
      'interest.1.1',
    )
    step('年利の比較', percent(rate) + (rate > cap ? ' > ' : ' ≤ ') + percent(cap), 'interest.1.1')
    return compared(rate, cap)
  },
})
export const damages = rule({
  id: 'damages',
  area,
  name: '貸付の遅延損害金',
  question: '金銭消費貸借の遅延損害金の予定年率は上限以内？',
  primary: 'interest.4.1',
  scope:
    '利息制限法上の単一の金銭消費貸借で、違約金を含めた予定賠償額の年率だけを比較します。他法令の特則・追加貸付等は対象外です。',
  fields: {
    principal,
    rate,
    kind: choice('貸主による貸付', {
      business: '業としての貸付',
      private: '業として行わない貸付',
      review: '他の法令の適用・貸付形態が不明',
    }),
  },
  inputRefs: ({ kind }) =>
    kind === 'business'
      ? ['interest.7.1']
      : kind === 'private'
        ? ['interest.4.1']
        : ['interest.4.1', 'interest.7.1'],
  run({ kind, principal, rate }, step) {
    if (kind === 'review') {
      step(
        'どの上限を使うか',
        '貸付の時期や形態が確定しない場合は、一般の上限と営業的貸付の特則のどちらも当てはめません。',
        'interest.4.1',
        'interest.7.1',
        'interest.7.2',
      )
      return review('貸付時点の法令、営業としての貸付かどうか、特則の有無を確認してください。')
    }
    const cap = defaultCap(principal, kind === 'business')
    step(
      '賠償額の上限',
      kind === 'business'
        ? '営業的金銭消費貸借は年20%です。'
        : percent(interestCap(principal)) + ' × 1.46 ＝ ' + percent(cap),
      kind === 'business' ? 'interest.7.1' : 'interest.4.1',
      kind === 'business' ? 'interest.7.2' : 'interest.1.1',
    )
    step('違約金を含めた年率', percent(rate) + (rate > cap ? ' > ' : ' ≤ ') + percent(cap), 'interest.4.2')
    return compared(rate, cap)
  },
})
export const cancellation = rule({
  id: 'cancellation',
  area,
  name: '消費者の解約料',
  question: '合計の解約料は、確認済みの平均的な損害を超える？',
  primary: 'consumer.9.1',
  scope:
    '同種契約の解除事由・時期等の区分に応じた平均的な損害が別途確認できている場合の差額に限ります。損害自体の認定はしません。',
  reading: [consumerReading],
  fields: {
    fee: integer('予定損害賠償額と違約金の合計', '円', 0, 1_000_000_000_000),
    average: integer('確認済みの平均的な損害', '円', 0, 1_000_000_000_000),
    applicability: scope(
      '比較の前提',
      '消費者契約・特則なし・平均損害を確認済み',
      '平均損害に争い、または適用関係が不明',
    ),
  },
  incompleteReview({ applicability }) {
    if (applicability === 'review')
      return {
        reason: '同種契約の解除時期や事由に対応する平均的な損害を確認できていません。',
        detail: '解約料から平均的な損害を推定できません。根拠資料と適用関係を確認してください。',
        refs: ['consumer.9.1', 'consumer.11.2'],
      }
  },
  run({ fee, average, applicability }, step) {
    if (applicability === 'review') {
      step(
        '適用関係',
        '契約の種類、解除の理由・時期や特別法の規定を確認します。',
        'consumer.9.1',
        'consumer.11.2',
      )
      return review('平均的な損害額は契約金額や解約時期だけから推定できません。算定根拠の確認が必要です。')
    }
    const excess = Math.max(0, fee - average)
    step('平均的な損害との比較', yen(fee) + ' − ' + yen(average) + ' → 超過 ' + yen(excess), 'consumer.9.1')
    return result(
      excess ? 'unmet' : 'met',
      excess ? '超過部分は' + yen(excess) : '平均的な損害の範囲内です',
      '第9条第1項第1号で無効とされる超過部分だけを比較します。',
      { excess },
    )
  },
})
export const consumerDelay = rule({
  id: 'consumer-delay',
  area,
  name: '消費者契約の遅延損害金',
  question: '支払遅延の違約金等の年率は上限以内？',
  primary: 'consumer.9.1',
  reading: [consumerReading],
  scope:
    '未払額に対する損害賠償予定と違約金の合算単利年率が判明している消費者契約だけを扱います。日数や請求総額は計算しません。',
  fields: {
    rate,
    applicability: choice('契約の種類', {
      standard: '通常の消費者契約・合算年率を確認済み',
      flat: '別に定額の違約金や督促手数料がある',
      review: '金銭消費貸借・割賦販売・他法の特則等がある',
    }),
  },
  incompleteReview({ applicability }) {
    if (applicability === 'flat')
      return {
        reason: '定額の負担があり、年率だけでは合算額を確認できません。',
        detail: '違約金に当たる費用か、未払額、遅延期間と合算額を確認してください。',
        refs: ['consumer.9.1'],
      }
  },
  run({ rate, applicability }, step) {
    if (applicability === 'flat') {
      step(
        '合算対象の確認',
        '定額の負担が別にあるため、表示された年率だけでは比較できません。',
        'consumer.9.1',
      )
      return review('違約金に当たる費用か、未払額、遅延期間と合算額を確認してください。')
    }
    if (applicability === 'review') {
      step('他法の特則', '民法・商法以外の法律に別段の定めがあるかを確認します。', 'consumer.11.2')
      return review(
        '他の法律の特則が優先する可能性があります。貸付の場合は貸付の遅延損害金の規定も確認してください。',
      )
    }
    step('未払額に対する合算年率', percent(rate) + (rate > 1460 ? ' > ' : ' ≤ ') + '14.6%', 'consumer.9.1')
    return compared(rate, 1460)
  },
})
export const interestRules = [interest, damages, cancellation, consumerDelay]
