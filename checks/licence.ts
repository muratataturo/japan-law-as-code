import type { Facts } from '../src/engine.ts'
import { cite } from '../src/source.ts'
import type { Probe, Suite } from './scenarios.ts'

// The outcomes in the grids use 1 for applies, 0 for does not apply and
// ? for a review. Include inputs hidden by a previous answer as well.
function check(p: Probe, f: Facts, k: string, v: string) {
  if (v === '?') p(f, 'review')
  else if (v === '1' || v === '0') p(f, v === '1' ? 'met' : 'unmet', { [k]: Number(v) })
  else throw Error('表の期待値がありません。')
}
const vehicles = ['auto', 'bicycle', 'small', 'unclear']
const exclusions = ['clear', 'excluded', 'unclear']
const kinds: Record<string, string> = {
  large: '大型自動車免許',
  mid: '中型自動車免許',
  semi: '準中型自動車免許',
  ordinary: '普通自動車免許',
  heavy: '大型特殊自動車免許',
  bigbike: '大型自動二輪車免許',
  bike: '普通自動二輪車免許',
  bigbus: '大型自動車第二種免許',
  bus: '中型自動車第二種免許',
  taxi: '普通自動車第二種免許',
  heavysecond: '大型特殊自動車第二種免許',
  towsecond: '牽引第二種免許',
  small: '小型特殊自動車免許',
  moped: '原動機付自転車免許',
  tow: '牽引免許',
  other: '表にない別の種類と確認済み',
  unclear: '種類が分からない',
}
export const licenceSuites: Suite[] = [
  {
    rule: 'liccarry',
    method: '車両区分4種と原本・画像・記録前のカードなど7種を掛け合わせ、携帯義務と実際の携帯を別々に検査。',
    generate(p) {
      for (const [i, vehicle] of vehicles.entries())
        for (const [j, carried] of ['paper', 'my', 'both', 'image', 'blank', 'none', 'unclear'].entries()) {
          const f = { vehicle, carried }
          if (i === 1 || i === 2) p(f, 'calculated', { required: 0 })
          else if (i === 3 || j === 6) p(f, 'review')
          else p(f, 'calculated', { required: 1, carried: Number(j <= 2) })
        }
      p({ vehicle: 'small' }, 'calculated', { required: 0 })
    },
  },
  {
    rule: 'licshow',
    method:
      '警察官の求めの根拠と運転継続の確認の要否を表にした上で、自転車などでは提示理由が不要なことも検査。',
    generate(p) {
      for (const [i, vehicle] of vehicles.entries())
        for (const [j, demand] of ['article', 'incident', 'private', 'none', 'unclear'].entries())
          for (const [k, need] of ['yes', 'no', 'unclear'].entries()) {
            const v = ['111', '1??', '000', '000', '???'][j][k]
            check(p, { vehicle, demand, need }, 'presentation', [v, '0', '0', '?'][i])
          }
      check(p, { vehicle: 'auto', demand: 'article' }, 'presentation', '1')
    },
  },
  {
    rule: 'licreissue',
    method: '保有5区分と再交付の事由8種。マイナ免許証だけを持つ人の交付と、従来免許証の再交付を区別。',
    generate(p) {
      for (const [i, form] of ['paper', 'both', 'my', 'inactive', 'unclear'].entries())
        for (const reason of ['lost', 'damage', 'ic', 'update', 'photo', 'condition', 'other', 'unclear']) {
          check(p, { form, reason }, 'request', i <= 1 && reason !== 'unclear' ? '1' : '?')
        }
      p({ form: 'my' }, 'review')
    },
  },
  {
    rule: 'licfound',
    method: '再交付を受けてから発見した場合と、申請もしていない場合を分け、失効・取消しと満了を照合。',
    generate(p) {
      for (const [i, situation] of ['replaced', 'before', 'lapsed', 'revoked', 'spent', 'unclear'].entries())
        check(p, { situation }, 'surrender', '10111?'[i])
    },
  },
  {
    rule: 'licaddress',
    method: '変更の対象と保有方法ごとに必要な連携を独立の表で照合。本籍のオンライン申請を住所の連携と区別。',
    generate(p) {
      for (const [i, change] of ['address', 'name', 'domicile', 'other'].entries())
        for (const [j, form] of ['paper', 'both', 'my', 'unclear'].entries())
          for (const [k, link] of ['identity', 'registry', 'none', 'unsure'].entries()) {
            const v = ['0?1?', '0?1?', '?01?', '????'][i][k]
            check(p, { change, form, link }, 'notify', i === 3 ? '?' : ['1', '1', v, '?'][j])
          }
      check(p, { change: 'address', form: 'both' }, 'notify', '1')
    },
  },
  {
    rule: 'licquit',
    method: '有効な免許、処分中、既に失った免許、不明の区分と除外基準を全組合せで照合。',
    generate(p) {
      for (const [i, state] of ['active', 'suspension', 'annul', 'expired', 'unclear'].entries())
        for (const [j, bar] of ['none', 'limit', 'novice', 'young', 'unknown'].entries()) {
          check(p, { state, bar }, 'voluntary', ['1000?', '00000', '00000', '00000', '?????'][i][j])
        }
      check(p, { state: 'suspension' }, 'voluntary', '0')
    },
  },
  {
    rule: 'licpartial',
    method: '施行令39条の2の3の表を本文から読み、取消し14区分と申出13区分の全組合せを照合。',
    generate(p) {
      const lines = cite('trafficOrder.39_2_3.1').text.split('\n').slice(2)
      const rows = new Map(
        lines.map((row) => {
          const [before, after] = row.split(' ｜ ')
          return [before, after.split(/、|又は/)]
        }),
      )
      if (rows.size !== 12) throw Error('免許の組合せ表を確認してください。')
      for (const former of [
        'large',
        'mid',
        'semi',
        'ordinary',
        'heavy',
        'bigbike',
        'bike',
        'bigbus',
        'bus',
        'taxi',
        'heavysecond',
        'towsecond',
        'other',
        'unclear',
      ])
        for (const ask of [
          'large',
          'mid',
          'semi',
          'ordinary',
          'heavy',
          'small',
          'moped',
          'bike',
          'bus',
          'taxi',
          'tow',
          'other',
          'unclear',
        ]) {
          const row = rows.get(kinds[former])
          const v =
            former === 'unclear'
              ? '?'
              : !row
                ? '0'
                : ask === 'unclear'
                  ? '?'
                  : row.includes(kinds[ask])
                    ? '1'
                    : '0'
          check(p, { former, ask }, 'listed', v)
        }
      check(p, { former: 'other' }, 'listed', '0')
    },
  },
  {
    rule: 'licproof',
    method:
      '失効・自主返納などの理由別に申請日から5年の範囲と現在の免許の有無を掛け、失効の前日の処分基準を確認。',
    generate(p) {
      for (const [i, endType] of ['returned', 'expired', 'partial', 'sanction', 'unclear'].entries())
        for (const [j, span] of ['inside', 'beyond', 'unclear'].entries())
          for (const [k, current] of ['none', 'active', 'unclear'].entries())
            for (const [l, bar] of ['none', 'excluded', 'unclear'].entries()) {
              const ok = ['1', '10?'[l]][i]
              const holder = [ok, '0', '?'][k]
              const period = [holder, '0', '?'][j]
              check(p, { endType, span, current, bar }, 'proof', [period, period, '0', '0', '?'][i])
            }
      check(p, { endType: 'returned', span: 'inside', current: 'none' }, 'proof', '1')
    },
  },
  {
    rule: 'licagain',
    method: '6か月、1年、3年の期間と理由解消後1か月の表を作り、試験の除外、講習や検査の状況をすべて検査。',
    generate(p) {
      for (const [i, gap] of ['short', 'middle', 'long', 'old', 'unclear'].entries())
        for (const [j, cause] of ['timely', 'ended', 'absent', 'old', 'unclear'].entries())
          for (const [k, bar] of exclusions.entries())
            for (const [l, training] of ['ready', 'pending', 'unclear'].entries()) {
              const period = ['11111', '100??', '100??', '000??', '?????'][i][j]
              const rest = ['10?', '000', '???'][k][l]
              check(p, { gap, cause, bar, training }, 'waiver', period === '1' ? rest : period)
            }
      check(p, { gap: 'short', bar: 'clear', training: 'ready' }, 'waiver', '1')
    },
  },
  {
    rule: 'lictemp',
    method: '普通・準中型・中型・大型と除外・不明を、6か月超1年以内の要件と照合。',
    generate(p) {
      for (const [i, gap] of ['short', 'middle', 'later', 'unclear'].entries())
        for (const [j, c] of ['regular', 'semi', 'mid', 'large', 'narrow', 'unclear'].entries())
          for (const [k, bar] of exclusions.entries()) {
            const eligible = j < 4 ? '10?'[k] : '0?'[j - 4]
            check(p, { gap, class: c, bar }, 'provisional', ['0', eligible, '0', '?'][i])
          }
      check(p, { gap: 'short' }, 'provisional', '0')
    },
  },
  {
    rule: 'licerasure',
    method: '取消・失効・所定の停止・記録満了と、法令に基づくカード返納の例外を照合。',
    generate(p) {
      for (const [i, event] of ['revoked', 'expired', 'suspended', 'ended', 'other', 'unclear'].entries())
        for (const [j, kept] of ['yes', 'surrendered', 'unclear'].entries()) {
          check(p, { event, kept }, 'erase', i < 4 ? '10?'[j] : i === 4 ? '0' : '?')
        }
      check(p, { event: 'other' }, 'erase', '0')
    },
  },
]
