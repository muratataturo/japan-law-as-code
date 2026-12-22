import type { Suite, Probe } from './scenarios.ts'
import type { Facts } from '../src/engine.ts'

// Independent answer sheets for the complete finite choice domains. Preserve
// unknown and inapplicable as distinct cases, including an unused suffix.
const binary = (p: Probe, f: Facts, k: string, b: boolean) => p(f, b ? 'met' : 'unmet', { [k]: Number(b) })
const reported = ['yes', 'no', 'unclear']
export const incidentSuites: Suite[] = [
  {
    rule: 'crashcase',
    method: '車両等、被害と因果関係を直積で比較。接触の有無を死傷・物損の要件に追加しない。',
    generate(p) {
      for (const traffic of ['vehicle', 'walk', 'unclear'])
        for (const loss of ['injury', 'property', 'both', 'none', 'unclear'])
          for (const cause of ['direct', 'indirect', 'disputed']) {
            const f = { traffic, loss, cause }
            if ([traffic, loss].includes('unclear')) p(f, 'review')
            else if (traffic === 'vehicle' && ['injury', 'property', 'both'].includes(loss)) {
              if (cause === 'disputed') p(f, 'review')
              else binary(p, f, 'incident', true)
            } else binary(p, f, 'incident', false)
          }
      p({ traffic: 'vehicle', loss: 'none' }, 'unmet', { incident: 0 })
    },
  },
  {
    rule: 'crashaid',
    method: '5種類の立場に対し義務の対象と確認待ちを区別。けが人が不明でも停止等を求める。',
    generate(p) {
      for (const rider of ['driver', 'crew', 'passenger', 'outside', 'unclear'])
        for (const setting of ['standard', 'special', 'unclear'])
          for (const victim of ['injury', 'property', 'unclear']) {
            const f = { rider, setting, victim }
            if (['outside', 'passenger'].includes(rider)) binary(p, f, 'act', false)
            else if (['driver', 'crew'].includes(rider) && setting === 'standard') binary(p, f, 'act', true)
            else p(f, 'review')
          }
      binary(p, { rider: 'passenger' }, 'act', false)
      p({ rider: 'driver', setting: 'special' }, 'review')
    },
  },
  {
    rule: 'crashreport',
    method: '運転者の状態4種と警察官の所在3種について、報告する人と相手を独立に照合。',
    generate(p) {
      for (const operator of ['able', 'unable', 'unknown', 'special'])
        for (const police of ['there', 'absent', 'uncertain']) {
          const f = { operator, police }
          const answer: Record<string, [number, number]> = {
            'able/there': [0, 1],
            'able/absent': [0, 0],
            'unable/there': [1, 1],
            'unable/absent': [1, 0],
          }
          const a = answer[operator + '/' + police]
          if (a) p(f, 'calculated', { crew: a[0], scene: a[1] })
          else p(f, 'review')
        }
    },
  },
  {
    rule: 'crashwait',
    method: '待機命令は報告者、現場指示は運転者等。警察官の判断が不明なら保留。',
    generate(p) {
      for (const order of ['remain', 'direct', 'none', 'unclear'])
        for (const party of ['report', 'crew', 'passenger', 'unclear']) {
          const f = { order, party }
          if (order === 'none' || [order, party].includes('unclear')) p(f, 'review')
          else
            binary(
              p,
              f,
              'authority',
              ['remain/report', 'direct/report', 'direct/crew'].includes(order + '/' + party),
            )
        }
      p({ order: 'none' }, 'review')
    },
  },
  {
    rule: 'crashresume',
    method: '対象車両、業務上の必要性、実施者と担当を組み合わせる。一般乗客への依頼を除外。',
    generate(p) {
      for (const duty of ['rescue', 'patient', 'bus', 'rail', 'other', 'unclear'])
        for (const engaged of ['necessary', 'waiting', 'unclear'])
          for (const substitute of ['aid', 'call', 'no', 'passenger', 'unclear']) {
            const f = { duty, engaged, substitute }
            if (duty === 'unclear') p(f, 'review')
            else if (duty === 'other' || engaged === 'waiting') binary(p, f, 'handover', false)
            else if (engaged === 'necessary' && substitute !== 'unclear')
              binary(p, f, 'handover', ['call', 'aid'].includes(substitute))
            else p(f, 'review')
          }
      binary(p, { duty: 'bus', engaged: 'waiting' }, 'handover', false)
      binary(p, { duty: 'other' }, 'handover', false)
    },
  },
  {
    rule: 'crashride',
    method: '一般同乗者、乗務員、車外、関係不明のそれぞれで妨害対象を確認。',
    generate(p) {
      for (const onboard of ['passenger', 'crew', 'outside', 'unclear'])
        for (const obstruct of ['aid', 'call', 'none', 'unclear']) {
          const f = { onboard, obstruct }
          if ([onboard, obstruct].includes('unclear')) p(f, 'review')
          else binary(p, f, 'barred', onboard === 'passenger' && ['aid', 'call'].includes(obstruct))
        }
    },
  },
  {
    rule: 'crashcert',
    method: '加害者・被害者・正当な利益が認められた人を区別し、委任状と届出を組み合わせる。',
    generate(p) {
      for (const applicant of ['driver', 'victim', 'interest', 'no', 'unclear'])
        for (const delegate of ['own', 'letter', 'no', 'unclear'])
          for (const filed of reported) {
            const f = { applicant, delegate, filed }
            const first = [applicant, delegate, filed].find((v) => ['no', 'unclear'].includes(v))
            if (first === 'unclear') p(f, 'review')
            else binary(p, f, 'request', !first)
          }
      p({ applicant: 'unclear' }, 'review')
      binary(p, { applicant: 'interest', delegate: 'no' }, 'request', false)
    },
  },
  {
    rule: 'crashyears',
    method: '人身と物件の原則の期間を区間別の表で検査。区分変更や境目の日に確定しない。',
    generate(p) {
      for (const accidentType of ['injury', 'property', 'unclear'])
        for (const elapsed of ['under3', 'mid', 'expired', 'boundary', 'unclear']) {
          const f = { accidentType, elapsed }
          if (accidentType === 'unclear' || ['boundary', 'unclear'].includes(elapsed)) p(f, 'review')
          else {
            const years = accidentType === 'property' ? 3 : 5
            const ranges: Record<string, number> = { under3: 0, mid: 3, expired: 5 }
            const within = +(ranges[elapsed] < years)
            p(f, within ? 'met' : 'unmet', { within, years })
          }
        }
    },
  },
  {
    rule: 'crashnet',
    method: 'ネット申請の当事者・届出・住所を全組み合わせで確認。代理人と転居を除く。',
    generate(p) {
      for (const requester of ['party', 'proxy', 'other', 'unclear'])
        for (const filed of reported)
          for (const delivery of ['same', 'changed', 'unclear']) {
            const f = { requester, filed, delivery }
            const blocked =
              requester === 'proxy' ||
              requester === 'other' ||
              (requester === 'party' && filed === 'no') ||
              (requester === 'party' && filed === 'yes' && delivery === 'changed')
            if (blocked) binary(p, f, 'web', false)
            else if (requester === 'party' && filed === 'yes' && delivery === 'same')
              binary(p, f, 'web', true)
            else p(f, 'review')
          }
      binary(p, { requester: 'proxy' }, 'web', false)
      binary(p, { requester: 'party', filed: 'no' }, 'web', false)
    },
  },
]
