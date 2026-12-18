import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  BookOpenText,
  CalendarDays,
  FileDown,
  GitCompareArrows,
  Landmark,
  Timer,
} from 'lucide-react'
import wage from '../checks/archive/wage-4a63f55.json' with { type: 'json' }
import damages from '../checks/archive/damages-7b38469.json' with { type: 'json' }
import { compareVersions, type VersionComparison } from '../src/compare-versions.ts'
import { examples } from '../src/examples/index.ts'
import type { Draft } from './work.tsx'
import { base, downloadJson, External, github } from './ui.tsx'
import { Comparison } from './previous-version.tsx'
import './archive.css'

const cases = [
  {
    id: 'wage',
    before: wage,
    after: 'wage-tokyo-1218',
    version: '4a63f55bc35580126d2767c184bc5cb39e0ddb15',
    icon: Timer,
    tag: '結論が変わる',
    name: '地域別最低賃金',
    subject: '東京で時給1,226円なら？',
    input: '勤務日は2026年12月18日。時給のみの契約で、地域別の基準だけが適用されると仮定します。',
    reason: '勤務日が収録期間に入り、10月1日に発効した金額と比較できるようになりました。',
    evidence: '厚生労働省の全国一覧',
    page: 'data/refresh-2026-12-18.md',
    feature: '対応期間を1日延長',
  },
  {
    id: 'damages',
    before: damages,
    after: 'damages-old',
    version: '7b384695116cd0c48fb28dd430886bb82e289cce',
    icon: Landmark,
    tag: '根拠が増える',
    name: '貸付の遅延損害金',
    subject: '2000年の貸付約定を評価できる？',
    input: '元本500万円、遅延損害金は年29.2％。貸付当時の法令と契約の適用関係が未確認です。',
    reason:
      '営業としての貸付かどうかで参照する規定が変わります。貸付時点の法令を確認する手順と利息制限法第7条への参照が加わり、結論は引き続き個別確認です。',
    evidence: '裁判所の資料（2ページ）',
    page: 'docs/decisions.md',
    feature: '参照条文と説明を追加',
  },
]
type Sample = (typeof cases)[number]
type Edit = (draft: Draft) => void

export function ArchiveLinks({ selected }: { selected?: string }) {
  return (
    <nav className="archive-switch" aria-label="旧版のログで試す">
      {cases.map(({ id, name, icon: Icon, tag }) => (
        <a key={id} aria-current={selected === id ? 'page' : undefined} href={'#logs/compare/' + id}>
          <Icon size={18} />
          <span>{name}</span>
          <small>{tag}</small>
          <ArrowRight size={16} />
        </a>
      ))}
    </nav>
  )
}

export function Archive({ id, edit }: { id: string; edit: Edit }) {
  const sample = cases.find((c) => c.id === id)
  return (
    <div className="archive-view">
      <a className="archive-back" href="#logs">
        <ArrowLeft size={15} />
        判定履歴
      </a>
      <header>
        <h1>旧版と比べる</h1>
        <p>以前の公開ログと同じ入力を、現在の版で再計算します。</p>
      </header>
      <ArchiveLinks selected={id} />
      {sample ? (
        <ArchiveCase key={id} sample={sample} edit={edit} />
      ) : (
        <p role="alert">比較するログが見つかりません。上の例から選んでください。</p>
      )}
    </div>
  )
}

function ArchiveCase({ sample, edit }: { sample: Sample; edit: Edit }) {
  const { before, version, subject, input, reason, feature } = sample
  const [diff, setDiff] = useState<VersionComparison>()
  const [error, setError] = useState(false)
  useEffect(() => {
    let active = true
    compareVersions(before, __ENGINE__)
      .then((result) => {
        if (active) setDiff(result)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [before])
  if (error) return <p role="alert">この記録を現在の版で再計算できません。元の版でご確認ください。</p>
  if (!diff) return <p role="status">判定ログを照合しています…</p>
  const current = examples.find((e) => e.id === sample.after)
  const added = diff.current.record.citations.filter(
    (c) => !diff.previousCitations.some((p) => p.key === c.key),
  )
  return (
    <article className="archive-case panel">
      <header>
        <div className="archive-condition">
          <GitCompareArrows size={16} />
          同じ条件で比較
        </div>
        <h2>{subject}</h2>
        <p>{input}</p>
      </header>
      <Comparison data={diff} edit={edit} contextual>
        <aside className="archive-reason">
          <h3>
            {sample.id === 'wage' ? <CalendarDays size={18} /> : <BookOpenText size={18} />}
            {feature}
          </h3>
          <p>{reason}</p>
          <div className="archive-evidence">
            {current?.source && <External href={current.source.url}>{sample.evidence}</External>}
            <a href={'#logs/public/' + sample.after}>
              同じ入力の公開ログ
              <ArrowRight size={14} />
            </a>
          </div>
        </aside>
        {added.length > 0 && (
          <div className="archive-added">
            <h3>
              <ArrowRightLeft size={16} />
              加わった引用　{added.length}項
            </h3>
            <div>
              {added.map((c) => (
                <a key={c.key} href={'#laws/article/' + c.key}>
                  {c.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </Comparison>
      <footer>
        <button
          className="plain"
          onClick={() => downloadJson(before, 'old-' + sample.id + '-' + version.slice(0, 7))}
        >
          <FileDown size={15} />
          旧版の判定 JSON
        </button>
        <External href={base + '/tree/' + version}>旧版のコード {version.slice(0, 7)}</External>
        <External href={github(sample.page)}>再現手順</External>
      </footer>
    </article>
  )
}
