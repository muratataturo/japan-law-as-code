import { CalendarClock, ChevronRight, Clock3, UsersRound, ClipboardList, FileHeart } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { decide } from '../../src/registry.ts'
import { duration } from '../ui.tsx'
import './occupation.css'

type Compare = { facts: Facts; label: string; title: string }

function CompareRows({
  name,
  rule,
  rows,
  inspect,
}: {
  name: string
  rule: string
  rows: Compare[]
  inspect: (facts: Facts) => void
}) {
  return (
    <details className="occ-compare">
      <summary>{name}</summary>
      <p>下の例を選ぶと、相談の入力を変えずに、例ごとの条件と根拠を開きます。</p>
      {rows.map((x) => {
        const d = decide(rule, x.facts)
        const value = d.values[x.title]
        if (typeof value !== 'number') return null
        return (
          <button key={x.label} type="button" onClick={() => inspect(x.facts)}>
            <span>{x.label}</span>
            <strong data-active={Boolean(value)}>
              {x.title === 'opinionMonths' ? value + 'か月以内' : value ? '対象' : '対象外'}
            </strong>
            <ChevronRight size={16} aria-hidden />
          </button>
        )
      })}
    </details>
  )
}

function Level({
  name,
  value,
  cap,
  max,
  text,
  goal,
}: {
  name: string
  value: number
  cap: number
  max: number
  text: string
  goal: string
}) {
  return (
    <div className="occ-level" data-pass={value >= cap}>
      <div>
        <span>{name}</span>
        <strong>{text}</strong>
      </div>
      <div className="occ-line" aria-hidden>
        <i style={{ width: (value / max) * 100 + '%' }} />
        <b style={{ left: (cap / max) * 100 + '%' }} />
      </div>
      <div>
        <small>{goal}</small>
        <em>{value >= cap ? '基準に到達' : '基準未満'}</em>
      </div>
    </div>
  )
}
type Props = { d: Decision; f: Facts; inspect: (facts: Facts) => void }
export function OccupationResult({ d, f, inspect }: Props) {
  const v = d.values
  if (!['calculated', 'met', 'unmet'].includes(d.status)) return null
  if (d.rule === 'liespace' && typeof f.workers === 'number') {
    const n = f.workers,
      w = f.women
    const choices: [number, number?][] = [[49, 29], [49, 30], [50]]
    return (
      <section className="occ-panel" aria-label="休養室の人数の判定">
        <h3>
          <UsersRound size={19} aria-hidden />
          どちらか一方で設置が必要
        </h3>
        <Level
          name="常時使う人の総数"
          value={n}
          cap={50}
          max={Math.max(60, n)}
          text={n.toLocaleString('ja-JP') + '人'}
          goal="総数 50人以上"
        />
        {typeof w === 'number' ? (
          <>
            <div className="occ-or">
              <span>または</span>
            </div>
            <Level
              name="うち女性"
              value={w}
              cap={30}
              max={Math.max(60, w)}
              text={w + '人'}
              goal="女性 30人以上"
            />
          </>
        ) : (
          <p className="occ-caption">
            {n >= 50
              ? '総数が50人に達したため、女性の人数を聞かずに判定しました。'
              : '総数が30人未満なので、女性だけで30人に達することもありません。'}
          </p>
        )}
        <CompareRows
          rule={d.rule}
          inspect={inspect}
          name="29人と30人の境目を見る"
          rows={choices.map(([workers, women]) => ({
            facts: { place: f.place, workers, ...(women === undefined ? {} : { women }) },
            label: '総数' + workers + '人' + (women === undefined ? '' : '・女性' + women + '人'),
            title: 'lying',
          }))}
        />
      </section>
    )
  }
  if (
    d.rule === 'exampart' &&
    typeof f.weekly === 'number' &&
    typeof f.usual === 'number' &&
    typeof v.threshold === 'number'
  ) {
    const weekly = f.weekly,
      usual = f.usual,
      cap = v.threshold,
      gap = weekly - cap
    const examples = [cap - 1, cap, cap + 1].filter((t) => t > 0 && t <= 10080)
    return (
      <section className="occ-panel" aria-label="週の労働時間の比較">
        <h3>
          <Clock3 size={19} aria-hidden />
          通常の人の4分の3と比較
        </h3>
        <p>
          同じ事業場・同種業務の週所定時間は<strong>{duration(usual)}</strong>です。
        </p>
        <Level
          name="本人の週の時間"
          value={weekly}
          cap={cap}
          max={Math.max(usual, weekly)}
          text={duration(weekly)}
          goal={'分単位の境目 ' + duration(cap)}
        />
        <p className="occ-caption">
          {gap === 0
            ? '分単位の最小時間に一致します。'
            : gap < 0
              ? '境目まであと' + duration(-gap) + 'です。'
              : '境目を' + duration(gap) + '上回ります。'}
          {usual % 4 !== 0 && '4分の3に1分未満の端数があるため、分単位で切り上げています。'}
        </p>
        <CompareRows
          rule={d.rule}
          inspect={inspect}
          name="1分の違いを比較する"
          rows={examples.map((t) => ({
            facts: { ...f, weekly: t },
            label: '週' + duration(t),
            title: 'required',
          }))}
        />
      </section>
    )
  }
  if (d.rule === 'examrecord') {
    const rows = [
      ['company', '会社で実施した健診'],
      ['substitute', '同等の健診を別の医師で'],
      ['self', '深夜業の自発的健診'],
    ]
    return (
      <section className="occ-panel" aria-label="健診後の記録と意見聴取">
        <h3>
          <ClipboardList size={19} aria-hidden />
          健診後に会社が行うこと
        </h3>
        <dl className="occ-events">
          {f.route === 'company' && (
            <div>
              <dt>本人へ結果を通知</dt>
              <dd>遅滞なく</dd>
            </div>
          )}
          <div>
            <dt>個人票を作成・保存</dt>
            <dd>{v.years}年</dd>
          </div>
          <div>
            <dt>
              医師等の意見を聴く<span>異常の所見がある場合</span>
            </dt>
            <dd>
              <span>{f.route === 'company' ? '健診実施日' : '証明書面の提出日'}から</span>
              {v.opinionMonths}か月以内
            </dd>
          </div>
        </dl>
        <CompareRows
          name="意見を聴く期限を比べる"
          rule={d.rule}
          inspect={inspect}
          rows={rows.map(([route, label]) => ({ facts: { route }, label, title: 'opinionMonths' }))}
        />
      </section>
    )
  }
  if (d.rule === 'examtime') {
    return (
      <section className="occ-panel" aria-label="健診の実施時期">
        <h3>
          <CalendarClock size={19} aria-hidden />
          いつ実施するか
        </h3>
        <dl className="occ-events">
          <div>
            <dt>雇入れの際</dt>
            <dd>{f.exam === 'dental' ? '歯科健診' : '原則、一般健診'}</dd>
          </div>
          {v.placement === 1 && (
            <div>
              <dt>対象業務への配置替え</dt>
              <dd>その都度</dd>
            </div>
          )}
          <div>
            <dt>定期健診</dt>
            <dd>{v.interval}か月以内ごと</dd>
          </div>
          {v.chest !== undefined && (
            <div>
              <dt>胸部エックス線・喀痰検査</dt>
              <dd>{v.chest}か月以内ごと</dd>
            </div>
          )}
        </dl>
      </section>
    )
  }
  if (d.rule === 'examreport' && f.kind === 'period' && typeof f.workers === 'number') {
    return (
      <section className="occ-panel" aria-label="定期健診の事業場別報告">
        <h3>
          <FileHeart size={19} aria-hidden />
          報告が必要になる人数
        </h3>
        <Level
          name="事業場で常時使う人"
          text={f.workers.toLocaleString('ja-JP') + '人'}
          value={f.workers}
          cap={50}
          max={Math.max(f.workers, 60)}
          goal="一般の定期健診 50人以上"
        />
        <CompareRows
          rule={d.rule}
          inspect={inspect}
          name="一般と歯科の報告を比べる"
          rows={[
            { facts: { kind: 'period', workers: 49 }, label: '一般の定期健診・49人', title: 'fileReport' },
            { facts: { kind: 'period', workers: 50 }, label: '一般の定期健診・50人', title: 'fileReport' },
            { facts: { kind: 'dental' }, label: '有害業務の定期歯科健診', title: 'fileReport' },
          ]}
        />
      </section>
    )
  }
  return null
}
