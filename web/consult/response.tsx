import { speedConflict } from '../../src/consult/velocity.ts'
import { VelocityConflict } from './velocity.tsx'
import { spacingField } from './spacing.tsx'
import { spacingReplies } from '../../src/consult/spacing.ts'
import { pictorial } from './passing.tsx'
import { billingReplies } from '../../src/consult/billing-inputs.ts'
import { swapIssuers, swapRegions } from '../../src/rules/exchange.ts'
import { internationalReplies } from '../../src/consult/international-inputs.ts'
import { CargoMeasure } from './cargo.tsx'
import { DistrictHelp } from './roadside.tsx'
import { StraightLine } from './garage.tsx'
import { incompleteStart, yearOptions, yearReply } from '../../src/consult/plan/calendar.ts'
import { GiftOffer } from './gift.tsx'
import type { PairOffer } from './pay-comparison.tsx'
import { SalaryStart, SalaryHelp } from './salary.tsx'
import { salaryScopeWarnings } from '../../src/consult/plan/salary-input.ts'
import { References } from './references.tsx'
import { CycleMeasure } from './cycle-sketch.tsx'
import { ServiceSchedule } from './service-result.tsx'
import { licenceReplies } from '../../src/consult/licence-inputs.ts'
import { renewalReplies } from '../../src/consult/renewal-inputs.ts'
import { incidentReplies } from '../../src/consult/incident-inputs.ts'
import { serviceReplies } from '../../src/consult/service-inputs.ts'
import { PermitPicture } from './international.tsx'
import { VisitSchedule } from './workplace-result.tsx'
import { AssistChart } from './assist-chart.tsx'
import { mobilityReplies } from '../../src/consult/mobility-inputs.ts'
import { cycleReplies } from '../../src/consult/cycle-inputs.ts'
import { travelReplies } from '../../src/consult/travel-inputs.ts'
import { rateField } from './rate-cues.tsx'
import { RoadChoice } from './road-choice.tsx'
import { dutyReplies } from '../../src/consult/road-duty-inputs.ts'
import { acceptsText, entryField } from '../../src/consult/fields.ts'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpenText,
  CalendarDays,
  ChevronRight,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
} from 'lucide-react'
import { fieldError, type Scalar } from '../../src/engine.ts'
import { confirmCrossing, type Dialog } from '../../src/consult/dialog.ts'
import { formatValue, optionsFor, japanDay } from '../../src/consult/options.ts'
import { readReply } from '../../src/consult/reply.ts'
import { mayLeaveUnconfirmed, promptFor } from '../../src/consult/prompts.ts'

function hint(session: Dialog, id: string, options: ReturnType<typeof optionsFor>) {
  const { rule, facts } = session
  const field = entryField(rule, id, facts)
  if (field.type === 'choice') {
    if (id === 'swapIssuer' && options[0]?.value === 'in') return '例　ハワイ州'
    if (rule.id === 'jobdaily' && id === 'basis') return '例　時給のみ、同じ月給'
    if (rule.id === 'rejob' && id === 'applicability') return '例　支給率だけ'
    if (rule.id === 'svcqual' && id === 'period') return '例　2か月'
    const replies =
      billingReplies[rule.id + '.' + id] ??
      internationalReplies[rule.id + '.' + id] ??
      licenceReplies[rule.id + '.' + id] ??
      renewalReplies[rule.id + '.' + id] ??
      incidentReplies[rule.id + '.' + id] ??
      serviceReplies[rule.id + '.' + id] ??
      mobilityReplies[rule.id + '.' + id] ??
      cycleReplies[rule.id + '.' + id] ??
      spacingReplies[rule.id + '.' + id] ??
      dutyReplies[rule.id + '.' + id] ??
      travelReplies[rule.id + '.' + id]
    if (replies)
      return (
        '例　' +
        Object.values(replies)
          .map((list) => list[0])
          .sort((a, b) => a.length - b.length)[0]
      )
    return '候補の言葉で回答'
  }
  if (field.type === 'date') return '例　2026/9/22'
  const unit = field.unit
  if (rule.id === 'leave' && id === 'minutes') return '例　週15時間、週20時間'
  if (unit === '分') return id === 'rest' ? '例　45分、1時間' : '例　7時間半、450分'
  if (unit === '円') {
    // Reuse a selectable amount that respects the other answers, including a partial wage.
    const amounts = options.filter((o) => typeof o.value === 'number' && o.value > 0)
    const target =
      id === 'jobDaily' ? 4000 : id === 'hourly' ? 1250 : id === 'fixedWages' ? amounts[0]?.value : undefined
    const example = amounts.find((o) => o.value === target) ?? amounts[Math.floor(amounts.length / 2)]
    return example ? '例　' + formatValue(field, example.value) : '円単位の金額を入力'
  }
  if (unit === 'bp') return '例　14.6%'
  if (id === 'assistPercent') return '例　1.2倍、120%'
  if (id === 'motorWatts') return '例　600W、0.6kW'
  if (id === 'assistSpeed' || id === 'motorTop') return '例　時速17km、17km/h'
  if (rule.id === 'smallmotor') return id === 'motorLength' ? '例　180cm、1.8m' : '例　55cm、0.55m'
  if (rule.id === 'cyclefit') return id === 'longCm' ? '例　178cm、1.78m' : '例　55cm、0.55m'
  if (rule.id === 'idpphoto') return id === 'photoHeight' ? '例　45mm、4.5cm' : '例　35mm、3.5cm'
  if (unit === 'mm') return id === 'first' || id === 'second' ? '例　0mm、15cm' : '例　1.8m、1800mm'
  if (unit === 'kg') return '例　350kg、1.5t'
  if (unit === 'g') return '例　30.5kg、30500g'
  if (id === 'leftWidth') return '例　5.99m、599cm'
  if (id === 'tramGap') return '例　1.5m、150cm'
  if (id === 'gapSpeed') return '例　時速80キロ、80km/h'
  if (id === 'passDistance' || (rule.id === 'crosspass' && id === 'distance')) return '例　30m、3000cm'
  if (unit === 'cm') return '例　3.5m、350cm'
  if (rule.id === 'license' && id === 'months') return '例　0か月、6か月'
  if (unit === 'か月') return '例　18か月、1年半'
  return '数字で回答' + (unit ? '（' + unit + '）' : '')
}
function guidance(session: Dialog, id: string) {
  const { rule } = session
  if (rule.id === 'jobdaily' && id === 'basis' && session.facts.monthlyWage !== undefined)
    return '離職票で、対象になる6か月の額面を確認してください。臨時の賃金や3か月を超える期間ごとの賞与は除きます。'
  if (rule.id === 'income' && id === 'taxable')
    return '年収や売上は使いません。所得控除後、千円未満を切り捨てる前の金額です。'
  if (id === 'rate') return '年率を％で入力してください。小数第2位まで扱えます。'
  return rule.fields[id].help
}

export function Response({
  session,
  id,
  problem,
  references,
  open,
  reply,
  edit,
  cancel,
  preview,
  offer,
  giftGuide,
}: {
  giftGuide?: () => void
  offer?: PairOffer
  session: Dialog
  id: string
  problem?: { detail: string; keys: string[] }
  references: string[]
  open: (id: string) => void
  reply: (v?: Scalar) => void
  edit: (key: string) => void
  cancel: () => void
  preview?: () => void
}) {
  const { rule, facts, editing } = session
  const field = entryField(rule, id, facts)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const sources = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (reading) sources.current?.scrollIntoView({ block: 'nearest' })
  }, [reading])
  const input = useRef<HTMLInputElement>(null)
  const [today] = useState(japanDay)
  const roadChoice =
    rateField(id) ||
    spacingField(id) ||
    pictorial(id) ||
    (rule.id === 'lanechange' && id === 'laneLine') ||
    (rule.id === 'sigturn' && id === 'indicatorTurn') ||
    (rule.id === 'turnpath' && id === 'turnPlace') ||
    (rule.id === 'siglane' && id === 'signalLane') ||
    (rule.id === 'siground' && id === 'ringExit') ||
    id === 'assistKind' ||
    id === 'pedalMotion' ||
    id === 'slowMode'
      ? id
      : rule.id === 'speedlimit' && id === 'posted'
        ? 'speed'
        : rule.id === 'lightphase' && id === 'lamp'
          ? 'light'
          : rule.id === 'cyclebrake' && id === 'braking'
            ? 'braking'
            : rule.id === 'cyclelamp' && id === 'phase'
              ? 'phase'
              : rule.id === 'cycleturn' && id === 'direction'
                ? 'turn'
                : undefined
  const pay = rule.id === 'salary'
  const profile = pay && id === 'profile'
  const year =
    rule.id === 'period' && id === 'event' && !editing ? incompleteStart(session.question) : undefined
  const signal = !editing && confirmCrossing(session)
  const baseOptions = year
    ? yearOptions(year.suffix, today)
    : optionsFor(rule, id, facts, today).filter(
        (o) =>
          !profile ||
          (o.value === 'standard'
            ? salaryScopeWarnings(session.question).length === 0
            : o.value !== 'example' || (!preview && !offer)),
      )
  const options =
    rule.id === 'speedfine' && id === 'paceMode' && speedConflict(session.question)
      ? baseOptions.filter((o) => o.value !== 'pair' && o.value !== 'over')
      : id === 'swapIssuer' && /(?:アメリカ|米国|米州|州の免許|USA)/i.test(session.question)
        ? (['in', 'hi', 'wa', 'or', 'oh', 'md', 'va', 'co', 'other', 'unknown'] as const).map((value) => ({
            value,
            label: swapIssuers[value],
          }))
        : baseOptions
  const monthGrid = id === 'chargeStart' || id === 'chargeStop'
  const shortRow =
    options.length === 3 &&
    ((field.type === 'integer' && options.every((o) => o.label.length <= 5)) ||
      (field.type === 'date' && options.every((o) => o.label.length <= 3)))
  const optional = mayLeaveUnconfirmed(rule, id, facts)
  if (optional) options.sort((a, b) => Number(b.value === 'review') - Number(a.value === 'review'))
  const help = signal
    ? '信号や警察官の合図がある場合は、表示や指示を確認します。'
    : optional
      ? 'この項目は未確認でも判定できます。分からない場合は最初の選択肢で進めます。'
      : guidance(session, id)
  const isChoice = field.type === 'choice'
  const place = id === 'prefecture' && isChoice
  const typed = !signal && acceptsText(field, id, rule)
  const value = facts[id]
  const selected = value !== undefined
  const hasCalendar = field.type === 'date'
  const interpreter = readReply(rule, id, facts, year ? yearReply(year.suffix, text) : text, today)
  function send() {
    if (interpreter.kind === 'error') {
      setError(interpreter.message)
      input.current?.focus()
      return
    }
    reply(interpreter.kind === 'skip' ? undefined : interpreter.value)
  }
  return (
    <>
      {problem && (
        <div className="ask-problem">
          <strong>
            <CircleAlert size={16} />
            入力の組み合わせを確認してください
          </strong>
          <p>{problem.detail}</p>
          {problem.keys.map((k) => (
            <button key={k} type="button" aria-pressed={k === id} onClick={() => edit(k)}>
              {rule.fields[k].label}を変更
            </button>
          ))}
        </div>
      )}
      <h2 tabIndex={-1} data-ask-focus>
        {signal
          ? '信号や手信号はありますか？'
          : offer
            ? '2つの年収を比べますか？'
            : (year?.prompt ?? promptFor(rule, id, facts))}
      </h2>
      {help && !offer && (
        <p className="ask-explain" id="ask-hint">
          {help}
        </p>
      )}
      {rule.id === 'idpphoto' && (id === 'photoHeight' || id === 'photoWidth') && (
        <PermitPicture axis={id} facts={facts} />
      )}
      {rule.id === 'copyentry' && id === 'mark' && (
        <p className="ask-explain">最初に確認する項目を選んでください。判定後にほかの項目も比較できます。</p>
      )}
      {rule.id === 'speedfine' && <VelocityConflict field={id} text={session.question} reply={reply} />}
      <CargoMeasure id={rule.id} field={id} facts={facts} />
      <DistrictHelp rule={rule.id} name={id} reply={reply} />
      {rule.id === 'garagefit' && id === 'metres' && <StraightLine />}
      {((['svcqual', 'svcfee', 'svcquit'].includes(rule.id) &&
        ['service', 'subject', 'applicability'].includes(id)) ||
        (rule.id === 'cooling' &&
          ((facts.method === 'service' && id === 'applicability') ||
            (id === 'method' &&
              /エステ|美容医療|学習塾|語学|家庭教師|結婚相談所|パソコン教室|特定継続/.test(
                session.question ?? '',
              ))))) && <ServiceSchedule facts={facts} />}
      {rule.id === 'visitweeks' && id === 'gestation' && facts.visitAdvice === 'regular' && (
        <VisitSchedule week={interpreter.kind === 'answer' ? interpreter.value : undefined} preview />
      )}
      {id === 'assistSpeed' && (
        <AssistChart
          facts={interpreter.kind === 'answer' ? { ...facts, assistSpeed: interpreter.value } : facts}
          preview
        />
      )}
      {rule.id === 'cyclefit' && field.type === 'integer' && <CycleMeasure length={id === 'longCm'} />}
      {giftGuide && <GiftOffer question={session.question} open={giftGuide} />}
      {profile && <SalaryStart offer={offer} session={session} preview={preview} />}
      {selected && !signal && (
        <p className="ask-current">
          {session.proposed.includes(id) ? '質問から読み取った値' : '現在の回答'}　
          <b>{formatValue(field, value)}</b>
        </p>
      )}
      {signal ? (
        <div className="ask-options picker-answers" role="group" aria-label="横断歩道の信号と手信号">
          <button type="button" onClick={() => reply(value)}>
            <span>どちらもない</span>
            <ChevronRight size={17} />
          </button>
          <button type="button" onClick={() => reply('review')}>
            <span>信号または手信号がある</span>
            <ChevronRight size={17} />
          </button>
          <button type="button" onClick={() => edit(id)}>
            <span>歩行者の状況を訂正する</span>
            <ChevronRight size={17} />
          </button>
        </div>
      ) : (
        options.length > 0 && (
          <div
            className={
              'ask-options ' +
              (isChoice && !place ? 'picker-answers' : 'quick-answers') +
              (shortRow ? ' short-row' : '') +
              (monthGrid ? ' nhi-picker' : '')
            }
            data-road-choice={roadChoice}
            role="group"
            aria-label={field.label + 'の選択肢'}
          >
            {options.map((o) => (
              <button
                type="button"
                key={o.value}
                className={optional && o.value === 'review' ? 'known-outcome' : undefined}
                aria-pressed={value === o.value}
                onClick={() => reply(o.value)}
              >
                {roadChoice ? (
                  <RoadChoice
                    kind={roadChoice}
                    value={String(o.value)}
                    label={o.label}
                    checked={value === o.value}
                  />
                ) : (
                  <span>{o.label}</span>
                )}
                {hasCalendar && !/^\d{4}年\d{1,2}月\d{1,2}日$/.test(o.label) && (
                  <small>{String(o.value).replaceAll('-', '/')}</small>
                )}
                {isChoice &&
                  !place &&
                  !roadChoice &&
                  !monthGrid &&
                  (value === o.value ? <Check size={17} /> : <ChevronRight size={17} />)}
              </button>
            ))}
          </div>
        )
      )}
      {place && (
        <label className="ask-prefecture">
          <select
            aria-label="全国の都道府県から選ぶ"
            value=""
            onChange={(e) => {
              if (e.target.value) reply(e.target.value)
            }}
          >
            <option value="">全国の都道府県から選ぶ</option>
            {Object.entries(field.choices).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <ChevronDown size={17} />
        </label>
      )}
      {id === 'swapIssuer' && (
        <label className="ask-prefecture">
          <select
            aria-label="発給国・地域・州の一覧から選ぶ"
            value=""
            onChange={(e) => {
              if (e.target.value) reply(e.target.value)
            }}
          >
            <option value="">国・地域・州の一覧から選ぶ</option>
            {swapRegions.map(([region, keys]) => (
              <optgroup key={region} label={region}>
                {keys.map((k) => (
                  <option key={k} value={k}>
                    {swapIssuers[k]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <ChevronDown size={17} aria-hidden />
        </label>
      )}
      {typed && (
        <form
          className="ask-reply"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <div className="ask-reply-row">
            <input
              id="consult-reply"
              type="text"
              autoComplete="off"
              spellCheck={false}
              ref={input}
              value={text}
              aria-label={field.label + 'の回答'}
              aria-describedby={
                [
                  help && 'ask-hint',
                  error && 'ask-error',
                  (field.type === 'integer' || hasCalendar) && 'ask-unit',
                ]
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              aria-invalid={!!error || undefined}
              onChange={(e) => {
                setText(e.target.value)
                setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229))
                  e.preventDefault()
              }}
              placeholder={year ? '例　2026年' : place ? '例　東京です' : hint(session, id, options)}
            />
            {hasCalendar && (
              <label className="ask-calendar" title="カレンダーから回答を選ぶ">
                <CalendarDays size={20} />
                <input
                  type="date"
                  aria-label="カレンダーから回答を選ぶ"
                  onChange={(e) => {
                    const date = e.target.value
                    if (!fieldError(field, date)) {
                      setText(date)
                      setError('')
                    }
                  }}
                />
              </label>
            )}
            <button className="button primary" type="submit">
              回答する
              <ArrowRight size={16} />
            </button>
          </div>
          {hasCalendar && (
            <p className="ask-unit" id="ask-unit">
              {interpreter.kind === 'answer' ? (
                <>
                  入力した日付　<b>{String(interpreter.value)}</b>
                </>
              ) : year ? (
                '西暦4桁で答えられます。別の日付なら年月日を入力してください。'
              ) : (
                '西暦または和暦で入力できます。例　令和8年9月22日'
              )}
            </p>
          )}
          {field.type === 'integer' && (
            <p className="ask-unit" id="ask-unit">
              {interpreter.kind === 'answer' ? (
                <>
                  入力した値　
                  <b>
                    {formatValue(field, interpreter.value)}
                    {field.unit === 'cm' && '（' + interpreter.value + 'cm）'}
                  </b>
                </>
              ) : rule.id === 'cyclefit' ? (
                '数字だけならcmです。1cm未満の端数は丸めず、別途確認してください。'
              ) : field.unit === 'cm' ? (
                '数字だけならcmです。メートルは「5m」のように入力します。'
              ) : field.unit === '分' ? (
                '数字だけの回答は分単位です。'
              ) : field.unit === 'bp' ? (
                '数字だけの回答は％で扱います。'
              ) : field.unit === '円' ? (
                '数字だけの回答は円単位です。'
              ) : (
                '例にない値も直接入力できます。'
              )}
            </p>
          )}
          {error && (
            <p id="ask-error" role="alert" className="ask-warning">
              {error}
            </p>
          )}
        </form>
      )}
      <div className="ask-answer-tools">
        {!editing && (
          <button
            type="button"
            className="plain ask-source-toggle"
            onClick={() => setReading(!reading)}
            aria-expanded={reading}
            aria-controls="ask-input-refs"
          >
            <BookOpenText size={15} />
            {pay ? '参考資料' : '参考条文'} <ChevronDown size={13} />
          </button>
        )}
        {editing && (
          <button type="button" className="plain" onClick={cancel}>
            変更をやめる
          </button>
        )}
        <button type="button" className="plain" onClick={() => reply()}>
          <Clock3 size={15} />
          {selected && !signal ? 'この項目を未入力に戻す' : 'わからないので後で答える'}
        </button>
      </div>
      <div id="ask-input-refs" hidden={!reading} ref={sources}>
        {reading &&
          (pay ? <SalaryHelp field={id} /> : <References ids={references} mode="question" open={open} />)}
      </div>
    </>
  )
}
