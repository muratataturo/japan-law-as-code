// Original small illustrations for the three guided comparisons.
const times = (n: number) => Array.from({ length: n }, (_, i) => i)
function Clock() {
  return (
    <>
      <g transform="translate(8 2) rotate(-13 50 51) scale(.96)">
        <path d="M31 74 23 89h6l9-12m27-3 8 15h-6l-9-12" fill="currentColor" />
        <path d="M18 16l11 13M64 28l11-13M46 21V11h8v10" />
        <path d="M22 9A16 16 0 0 0 4 28l25-16ZM77 9a16 16 0 0 1 19 19L70 12Z" fill="var(--spot)" />
        <circle cx="50" cy="51" r="35" fill="var(--spot)" />
        <circle cx="47" cy="50" r="34" fill="var(--paper)" />
        <circle cx="47" cy="50" r="30" />
        {times(60).map((i) => (
          <path
            key={i}
            d={i % 5 === 0 ? 'M47 23v4' : 'M47 23v1.5'}
            strokeWidth={i % 5 === 0 ? 1.9 : 0.65}
            transform={'rotate(' + 6 * i + ' 47 50)'}
          />
        ))}
        <path d="M47 50 32 56M47 50l6-19" strokeWidth="2.7" />
        <path d="M42 44 61 63" strokeWidth="1" />
        <circle cx="47" cy="50" r="2.7" fill="var(--spot)" />
      </g>
    </>
  )
}
function Stacks() {
  return (
    <>
      {[0, 1].map((k) => (
        <g key={k} transform={k ? 'translate(28 73)' : 'translate(61 74)'}>
          {times(k ? 3 : 6).map((i) => (
            <g key={i} transform={'translate(0 ' + -7 * i + ')'}>
              <path d="M-21-6v7c0 9 42 9 42 0v-7" fill="var(--spot)" />
              <path d="M-16 1v2m4-1v3m4-2v2m20-3v2m4-3v2" strokeWidth=".6" />
              <ellipse cx="0" cy="-6" rx="21" ry="6" fill="var(--paper)" />
            </g>
          ))}
        </g>
      ))}
      <g transform="rotate(23 44 29)">
        <circle cx="44" cy="29" r="22" fill="var(--spot)" />
        <circle cx="40" cy="30" r="22" fill="var(--paper)" />
        <circle cx="40" cy="30" r="18" strokeWidth=".7" />
        <path d="M31 20 40 32 49 20M32 31H48M32 35H48M40 32V42" strokeWidth="2.2" />
      </g>
    </>
  )
}
function House() {
  return (
    <>
      <path d="M16 37v44h73V37" fill="var(--paper)" />
      <path d="M16 38h73v8H16zM11 78h81v4H11z" fill="var(--spot)" />
      <path
        d="M45 48h16v30H45zM48 52v16h9V52zM56 73h1M41 78h24v4H41zM38 82h30v3H38zM68 8h12v17H68z"
        fill="var(--paper)"
      />
      <path d="M5 38 50 8l46 30H5ZM15 38 50 14 86 38" fill="var(--spot)" />
      <path d="M22 29h56m-51-4h45m-36-5h28M16 33h68" strokeWidth=".7" />
      {[24, 69].map((x) => (
        <g key={x} transform={'translate(' + x + ' 51)'}>
          <path d="M0 0h13v16H0z" fill="var(--spot)" />
          <path d="M6.5 0v16M0 6h13M-2 17h17" />
        </g>
      ))}
      <path
        d="M13 77C-3 78 4 66 6 62c-2-15 14-16 12-4q12 16-5 19ZM83 78q-4-8 3-8 5-10 9 1 5 8-6 7Z"
        fill="var(--paper)"
      />
      <path d="M13 60v22m-4-17 4 5 4-5M3 83h25m42 0h26" />
    </>
  )
}
export function Scene({ art }: { art: 'clock' | 'wage' | 'house' }) {
  return (
    <svg
      viewBox="0 0 108 100"
      className="pair-picture"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="56" cy="53" r="43" fill="var(--spot)" opacity=".42" stroke="none" />
      <path d="M8 84h88m-68 4h50M11 91h25m5 2h13m28-4h16M4 51h18M77 30h27M87 24h9" strokeWidth=".7" />
      {art === 'clock' ? <Clock /> : art === 'wage' ? <Stacks /> : <House />}
    </svg>
  )
}
