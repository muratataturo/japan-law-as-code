import type { Facts } from '../src/engine.ts'
import { feeRates } from '../src/rules/taito.ts'
import { metricValue } from './measurements.ts'

// Read all amounts from the same record as the digest, with no tax logic in the view.
export function TaitoLedger({ values: v }: { values: Facts }) {
  function value(key: string) {
    return <b data-amount={key}>{metricValue('taitofee', key, v[key])}</b>
  }
  return (
    <div className="print-fee">
      <div className="fee-house">
        <span>国保加入 {value('pop')}</span>
        <span>うち子ども {value('kids')}</span>
        <span>うち未就学児 {value('small')}</span>
        <span>介護分の対象 {value('careCount')}</span>
      </div>
      <div className="fee-rows" role="table" aria-label="台東区の4区分の保険料">
        <div role="row" className="fee-column-labels">
          <span role="columnheader">保険料の区分</span>
          <span role="columnheader">所得割（上限適用前）</span>
          <span role="columnheader">均等割（軽減後）</span>
          <span role="columnheader">区分別の年額</span>
        </div>
        {feeRates.map(({ id, label }) => (
          <div role="row" key={id}>
            <span role="rowheader">{label}</span>
            <span role="cell">{value(id + 'Share')}</span>
            <span role="cell">{value(id + 'Flat')}</span>
            <span role="cell">{value(id)}</span>
          </div>
        ))}
      </div>
      <div className="fee-pay">
        <span>年額合計 {value('annual')}</span>
        <span>普通徴収の初回 {value('first')}</span>
        <span>2～10回目の各回 {value('later')}</span>
      </div>
      <div className="fee-bases">
        <div>
          <span>加入者</span>
          <span>2025年の所得</span>
          <span>基礎控除後の所得</span>
        </div>
        {['head', 'mate']
          .filter((k) => v[k + 'Income'] !== undefined)
          .map((k) => (
            <div key={k}>
              <span>{k === 'head' ? '世帯主' : 'もう1人の大人'}</span>
              <span>{value(k + 'Income')}</span>
              <span>{value(k + 'Base')}</span>
            </div>
          ))}
      </div>
      <div className="fee-notes">
        <div>
          所得割の対象 {value('base')}　うち介護分 {value('careBase')}
        </div>
        <div>
          軽減判定の所得 {value('combined')}　基準への加算 {value('extra')}　均等割の軽減 {value('level')}
        </div>
      </div>
    </div>
  )
}
