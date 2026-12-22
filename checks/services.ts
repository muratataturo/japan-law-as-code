import type { Suite } from './scenarios.ts'

// These expectation tables are independent of the executable rules. Rows
// follow Appended Table 4, columns 2–4. Compare the fraction using a separate
// quotient/remainder path. An amount of 1.2 yen is not 1 yen here.
const sectors = ['esthetic', 'medical', 'language', 'tutor', 'cram', 'computer', 'match', 'other']
const pre = [20000, 20000, 15000, 20000, 11000, 15000, 30000]
const maximum = [20000, 50000, 50000, 50000, 20000, 50000, 20000]
const terms = ['standard', 'review']
const types = ['door', 'phone', 'service']
const doubt = 'unclear'
const amounts = [0, 1, 3000, 49999, 50000, 50001, 100000, 1000000, 100000000]
export const servicesSuites: Suite[] = [
  {
    rule: 'svcqual',
    method: '施行令別表第四の各行で、1か月、2か月、5万円の両側と事業用・未確認を照合する。',
    generate(p) {
      for (const service of sectors)
        for (const period of ['brief', 'middle', 'long', doubt])
          for (const usage of ['private', 'business', doubt])
            for (const contractPrice of [...amounts, ...Array.from({ length: 401 }, (_, i) => 49800 + i)]) {
              const f = { service, period, usage, contractPrice }
              if (service === 'other' || period === doubt || usage === doubt) {
                p(f, 'review')
                continue
              }
              const months = sectors.indexOf(service) < 2 ? ['middle', 'long'] : ['long']
              const ok = usage === 'private' && months.includes(period) && contractPrice >= 50001
              p(f, ok ? 'met' : 'unmet', { covered: ok ? 1 : 0 })
            }
      p({ service: 'other' }, 'review')
      p({ service: 'language', period: doubt }, 'review')
    },
  },
  {
    rule: 'svcquit',
    method: '役務提供契約と権利販売の双方について通常期間中・経過後・終了後・特則を網羅する。',
    generate(p) {
      for (const subject of ['direct', 'right', doubt])
        for (const window of ['elapsed', 'open', 'ended', doubt])
          for (const applicability of terms) {
            const f = { subject, window, applicability }
            if (applicability === 'review' || subject === doubt || ['ended', doubt].includes(window))
              p(f, 'review')
            else if (window === 'open') p(f, 'unmet', { later: 0 })
            else p(f, 'met', { later: 1 })
          }
      p({ subject: 'right', window: 'ended' }, 'review')
    },
  },
  {
    rule: 'svcfee',
    method:
      '別表第四の開始前と開始後、月額か割合か、定額上限の切替前後と1円未満、総額超過と未確認を独立計算する。',
    generate(p) {
      for (const [i, service] of sectors.entries()) {
        for (const applicability of terms) {
          const f = { service, applicability }
          if (i === 7 || applicability === 'review') p({ ...f, phase: 'before' }, 'review')
          else p({ ...f, phase: 'before' }, 'calculated', { ceiling: pre[i] })
          p({ ...f, phase: doubt }, 'review')
          if (i >= 7) continue
          const divisor = [10, 5, 5, 1, 1, 5, 5][i]
          const point = maximum[i] * divisor
          for (const supplied of [0, 1, 14999, 100000, 152531, 250000, 81111111]) {
            for (const n of [
              ...amounts.slice(0, -1),
              ...Array.from({ length: 1001 }, (_, j) => point - 500 + j),
            ]) {
              const opts = {
                ...f,
                phase: 'after',
                supplied,
                ...(divisor === 1 ? { monthFee: n } : { servicePrice: n + supplied }),
              }
              if (applicability === 'review') {
                p(opts, 'review')
                continue
              }
              const quotient = Math.floor(n / divisor)
              const fraction = (n % divisor) * (10 / divisor)
              const tenths = quotient >= maximum[i] ? maximum[i] * 10 : 10 * quotient + fraction
              p(opts, 'calculated', { damage: tenths / 10, ceiling: (supplied * 10 + tenths) / 10 })
            }
          }
          if (divisor !== 1)
            p(
              { ...f, phase: 'after', servicePrice: 81000, supplied: 81001 },
              applicability === 'review' ? 'review' : 'invalid',
            )
        }
      }
      p({ service: 'other' }, 'review')
      p(
        { service: 'cram', phase: 'after', supplied: 2, servicePrice: 100000, applicability: 'standard' },
        'missing',
      )
      p(
        { service: 'esthetic', phase: 'after', monthFee: 100, supplied: 20000, applicability: 'standard' },
        'missing',
      )
    },
  },
  {
    rule: 'svcgoods',
    method: '本体の解除理由、必要な指定品・無関係の購入、使用者と使用状況の全組合せ。',
    generate(p) {
      for (const withdrawal of ['cool', 'middle', 'neither', doubt])
        for (const tie of ['required', 'separate', doubt])
          for (const use of ['unused', 'normal', 'consumed', 'directed', doubt]) {
            const f = { withdrawal, tie, use }
            if (withdrawal === doubt) p(f, 'review')
            else if (withdrawal === 'neither' || tie === 'separate') p(f, 'unmet', { linked: 0 })
            else if (tie === doubt) p(f, 'review')
            else if (withdrawal === 'middle') p(f, 'met', { linked: 1 })
            else if (use === doubt) p(f, 'review')
            else if (use === 'consumed') p(f, 'unmet', { linked: 0 })
            else p(f, 'met', { linked: 1 })
          }
      p({ withdrawal: 'middle', tie: 'required' }, 'met', { linked: 1 })
    },
  },
  {
    rule: 'visitkind',
    method: '販売場所ごとに申込み・成立・勧誘のみを変え、店頭のときに限り特定顧客を調べる。',
    generate(p) {
      for (const place of ['home', 'public', 'store', doubt])
        for (const undertaking of ['ordered', 'agreed', 'discussion', doubt])
          for (const invitation of ['none', 'specific', doubt]) {
            const f = { place, undertaking, invitation }
            if ([place, undertaking].includes(doubt)) p(f, 'review')
            else if (undertaking === 'discussion') p(f, 'unmet', { visit: 0 })
            else if (place !== 'store' || invitation === 'specific') p(f, 'met', { visit: 1 })
            else if (invitation === 'none') p(f, 'unmet', { visit: 0 })
            else p(f, 'review')
          }
    },
  },
  {
    rule: 'cashsale',
    method: '1円から6,000円までの総額と同時履行の有無を訪問販売と電話勧誘販売で比較する。',
    generate(p) {
      for (const saleKind of ['door', 'phone', 'other'])
        for (const exchange of ['both', 'delayed', 'partial', doubt])
          for (let salePrice = 1; salePrice <= 6000; salePrice++) {
            const f = { saleKind, exchange, salePrice }
            if (exchange === doubt || saleKind === 'other') p(f, 'review')
            else if (salePrice <= 2999 && exchange === 'both') p(f, 'met', { exempt: 1 })
            else p(f, 'unmet', { exempt: 0 })
          }
      p({ saleKind: 'phone', exchange: 'partial' }, 'unmet', { exempt: 0 })
    },
  },
  {
    rule: 'coolnotice',
    method: '取引別に書面・電磁的記録・口頭・未発信・不明を変え適用の未確認を分ける。',
    generate(p) {
      for (const saleKind of types)
        for (const channel of ['paper', 'online', 'oral', 'draft', doubt])
          for (const applicability of terms) {
            const f = { saleKind, channel, applicability }
            if (channel === doubt || applicability === 'review') p(f, 'review')
            else if (channel === 'draft' || channel === 'oral') p(f, 'unmet', { sent: 0 })
            else p(f, 'met', { sent: 1 })
          }
    },
  },
  {
    rule: 'coolcost',
    method: '取引と解除対象の組合せから返還費用・対価・違約金の請求制限と個別確認を区別する。',
    generate(p) {
      for (const saleKind of types)
        for (const object of ['goods', 'work', 'right', 'linked', doubt])
          for (const applicability of terms) {
            const f = { saleKind, object, applicability }
            const valid = (
              saleKind === 'service' ? ['linked', 'right', 'work'] : ['goods', 'work', 'right']
            ).includes(object)
            if (!valid || applicability === 'review') p(f, 'review')
            else if (object === 'work') p(f, 'calculated', { penalty: 0, serviceCharge: 0 })
            else p(f, 'calculated', { penalty: 0, returnCost: 0 })
          }
    },
  },
  {
    rule: 'unordered',
    method: '申込者等への別商品、契約成立の偽装、営業目的、誤配や贈答を区別する。',
    generate(p) {
      for (const request of ['none', 'extra', 'falseOrder', 'contracted', doubt])
        for (const purpose of ['private', 'trade', doubt])
          for (const dispatch of ['proposal', 'wrong', 'other', doubt]) {
            const f = { request, purpose, dispatch }
            if (dispatch !== 'proposal' || [doubt, 'contracted'].includes(request)) p(f, 'review')
            else if (request === 'falseOrder' || purpose === 'private') p(f, 'met', { barred: 1 })
            else if (purpose === 'trade') p(f, 'unmet', { barred: 0 })
            else p(f, 'review')
          }
      p({ request: 'falseOrder', dispatch: 'proposal' }, 'met', { barred: 1 })
    },
  },
]
