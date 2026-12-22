// The text on each button describes all the facts. These illustrations
// only help locate a dimension or distinguish the two wheels at a glance.
export function WheelSketch({ front, rear }: { front?: boolean; rear?: boolean }) {
  return (
    <>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.8">
        <path opacity=".7" d="m14 30 14-21m-4 0h9m-6 3 7 18 14-18H27m-13 18h20m21 0L46 5h8l2 3" />
        <circle cx="14" cy="30" r="11" className={rear ? 'wheel-selected' : undefined} />
        <circle cx="55" cy="30" r="11" className={front ? 'wheel-selected' : undefined} />
      </g>
      {front && <circle cx="55" cy="30" r="4" />}
      {rear && <circle cx="14" cy="30" r="4" />}
    </>
  )
}
export function CycleMeasure({ length }: { length: boolean }) {
  return (
    <div className="bike-dimension">
      <svg width="106" height="66" viewBox="0 0 106 66" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6">
          <path
            transform={length ? 'translate(12 0) scale(.78 1)' : undefined}
            d="M6 46v14m94-14v14M6 55h94m-88-3-6 3 6 3m82-6 6 3-6 3"
          />
          {length ? (
            <g transform="translate(13 -2) scale(1.16)" className="bike-outline">
              <WheelSketch />
            </g>
          ) : (
            <g className="bike-outline" strokeWidth="2.6">
              <path d="M7 8h14l9 7h46l9-7h14M53 15v13 M47 21h12 M48 40v-8q0-8 5-8t5 8v8" />
              <path d="M53 29v13M6 8h12M88 8h12" strokeWidth="5" />
              <path d="M6 16v24M100 16v24" strokeDasharray="2 5" opacity=".48" strokeWidth="1.6" />
            </g>
          )}
        </g>
      </svg>
      <p>
        <strong>{length ? '前端から後端まで' : '左右の端から端まで'}</strong>
        {length ? '横から見た車体の全長です。' : '正面から見た車体の幅です。'}
      </p>
    </div>
  )
}
