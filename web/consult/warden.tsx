import {
  BookOpen,
  Check,
  CircleHelp,
  Minus,
  X,
  ArrowRight,
  Files,
  ClipboardCheck,
  Scale,
  UserRound,
  ChevronRight,
} from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { decide, getRule } from '../../src/registry.ts'
import { wardenSources as s } from '../../src/rules/warden.ts'
import { wardenExamples } from '../../src/examples/warden.ts'
import { wardenIds } from '../../src/router/warden.ts'
import './warden.css'

type Props = { d: Decision; f: Facts; open: (ref: string) => void; inspect: (facts: Facts) => void }
type Info = { title: string; fields: [string, string, ...string[]][]; examples: string[] }
const lists: Record<string, Info> = {
  wardencard: {
    title: '資格者証の交付条件',
    fields: [
      ['age', '交付時に満18歳以上'],
      ['training', '講習修了か認定', 'finished', 'certified'],
      ['bar', '法定の欠格事由なし', 'clear'],
      ['prior', '返納命令の制限なし', 'clear'],
    ],
    examples: ['young', 'adult', 'old', 'equal'],
  },
  wardencareer: { title: '経歴ごとの下限', fields: [], examples: ['control', 'three', 'supervise', 'other'] },
  wardendoc: { title: '書類に合った手続', fields: [], examples: ['lost', 'name', 'complete', 'recognize'] },
  wardenwork: {
    title: '確認・標章取付けの条件',
    fields: [
      ['qualified', '有効な資格者証', 'yes'],
      ['appointed', '受託機関の選任', 'yes'],
      ['display', '制服などで表示', 'uniform', 'other'],
      ['badge', '規定の記章を着用', 'yes'],
      ['carry', '資格者証を携帯', 'yes'],
    ],
    examples: ['nohire', 'alternative', 'badge', 'absent'],
  },
  wardencorp: {
    title: '法人登録の要件',
    fields: [
      ['entity', '法人格', 'yes'],
      ['previous', '取消し後の制限なし', 'clear'],
      ['executives', '役員の欠格事由なし', 'clear'],
      ['equipment', '所定の機材を使用', 'yes'],
      ['team', '駐車監視員が確認', 'yes'],
      ['office', '都道府県内の事務所', 'yes'],
    ],
    examples: ['company', 'cancel', 'office'],
  },
  wardencourse: {
    title: '受講申込みの準備',
    fields: [
      ['info', '必要事項の記載', 'yes'],
      ['image', '所定の写真を貼付', 'valid'],
    ],
    examples: ['form', 'no', 'image'],
  },
}
function Conditions({ f, info }: Pick<Props, 'f'> & { info: Info }) {
  return (
    <ul className="warden-checks">
      {info.fields.map(([k, label, ...ok]) => {
        const value = f[k],
          state =
            value === undefined
              ? 'empty'
              : value === 'check'
                ? 'hold'
                : (k === 'age' && typeof value === 'number' ? value >= 18 : ok.includes(String(value)))
                  ? 'yes'
                  : 'no'
        const Icon = { empty: Minus, hold: CircleHelp, yes: Check, no: X }[state]
        return (
          <li key={k} data-kind={state}>
            <span>
              {label}
              {k === 'age' && value !== undefined && <small>（{value}歳）</small>}
            </span>
            <strong>
              <Icon aria-hidden size={15} />
              {{ empty: '未入力', hold: '要確認', yes: '適合', no: '不足' }[state]}
            </strong>
          </li>
        )
      })}
    </ul>
  )
}
function Years({ d, f }: Pick<Props, 'd' | 'f'>) {
  return (
    <>
      <div className="warden-years">
        {(
          [
            ['control', '交通違反の取締り事務'],
            ['supervise', '確認事務の管理・監督'],
          ] as const
        ).map(([k, name]) => {
          const min = decide('wardencareer', { route: k, fullYears: 0 }).values.threshold
          return (
            <div key={k} data-chosen={f.route === k}>
              <span>{name}</span>
              <strong>
                通算 <b>{min}</b> 年以上
              </strong>
              {f.route === k && <small>入力した経歴　{f.fullYears}年</small>}
            </div>
          )
        })}
      </div>
      <p>
        {d.status === 'review'
          ? '他の経歴との同等性は個別審査です。'
          : '異なる種類の経験年数は合算していません。'}{' '}
        いずれの場合も認定には技能・知識の審査があります。
      </p>
    </>
  )
}
function Documents({ d, f }: Pick<Props, 'd' | 'f'>) {
  const paper = getRule('wardendoc')!.fields.paper
  const isCard = d.values.photos === 2
  return (
    <>
      <div className="warden-destination">
        <span>
          <Files size={17} aria-hidden />
          {paper.type === 'choice' && paper.choices[String(f.paper)]}
        </span>
        <ArrowRight size={16} aria-hidden />
        <strong>
          {f.paper === 'check'
            ? '書類名を確認'
            : d.status === 'review'
              ? '交付元に確認'
              : d.values.reissue
                ? '再交付を申請'
                : d.values.rewrite
                  ? '書換えが必要'
                  : '書換え対象外'}
        </strong>
      </div>
      {isCard ? (
        <>
          <div className="warden-photos">
            <div className="warden-print" aria-hidden>
              <UserRound strokeWidth={1.3} size={30} />
            </div>
            <div>
              <strong>
                写真は <b>{d.values.photos}</b> 枚
              </strong>
              <span>縦3.0 × 横2.4 cm</span>
              <span>申請前6か月以内に撮影</span>
              <span>裏面に氏名・撮影年月日</span>
            </div>
          </div>
          <div className="warden-compare">
            <h4>
              <Scale size={17} aria-hidden />
              出典によって枚数が違います
            </h4>
            <a
              href={(d.values.reissue ? s.renewal : s.procedure).url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>大阪府警の{d.values.reissue ? '再交付' : '書換え'}手続</span>
              <b>2枚</b>
            </a>
            {d.values.reissue === 1 && (
              <a href={s.evidence.url} target="_blank" rel="noopener noreferrer">
                <span>群馬県警の再交付手続</span>
                <b>2枚</b>
              </a>
            )}
            <a href={s.gpark.url} target="_blank" rel="noopener noreferrer">
              <span>群馬県警のQ&amp;A（{d.values.reissue ? 'Q7' : 'Q8'}）</span>
              <b>1枚</b>
            </a>
            <p>規則13条3項では2枚です。交付した公安委員会で受付方法も確認してください。</p>
          </div>
        </>
      ) : (
        <p>
          {f.paper === 'card'
            ? '実際の券面に記載された項目と照合します。'
            : '資格者証の写真枚数を、修了証明書や認定書には適用していません。'}
        </p>
      )}
    </>
  )
}
export function WardenResult({ d, f, open, inspect }: Props) {
  if (!wardenIds.has(d.rule) || !['met', 'unmet', 'review'].includes(d.status)) return null
  const info = lists[d.rule]
  const article = d.values.photos === 2 ? 'enforcement.13.3' : d.refs[0]
  return (
    <section className="warden-panel" aria-label={info.title}>
      <div className="warden-body">
        <h3>
          <ClipboardCheck size={19} aria-hidden />
          {info.title}
        </h3>
        {d.rule === 'wardencareer' ? (
          <Years d={d} f={f} />
        ) : d.rule === 'wardendoc' ? (
          <Documents d={d} f={f} />
        ) : (
          <Conditions info={info} f={f} />
        )}
        <button className="warden-cite" type="button" onClick={() => open(article)}>
          <BookOpen aria-hidden size={16} />
          {d.values.photos === 2 ? '写真の枚数を規則で確認' : '判定に使った条文を読む'}
          <ChevronRight aria-hidden size={15} />
        </button>
      </div>
      <details>
        <summary>
          条件を変えた例を見る<span>{info.examples.length}件</span>
        </summary>
        <p>選んだ例の判定ログを開きます。入力した内容は変わりません。</p>
        {info.examples.map((key) => {
          const sample = wardenExamples.find((x) => x.id === d.rule + '-' + key)!
          const status = decide(sample.rule, sample.facts).status
          const label =
            status === 'review'
              ? '個別確認'
              : d.rule === 'wardendoc'
                ? sample.expected.rewrite
                  ? '書換え'
                  : '再交付'
                : status === 'met'
                  ? '適合'
                  : '不足'
          return (
            <button type="button" key={key} onClick={() => inspect(sample.facts)}>
              <span>{sample.title}</span>
              <b>{label}</b>
              <ChevronRight size={16} aria-hidden />
            </button>
          )
        })}
      </details>
    </section>
  )
}
