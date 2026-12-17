// A small, original line drawing for the sidebar. The drawing has no interactive or evidentiary role.
const count = (size: number) => Array.from({ length: size }, (_, i) => i)
function Wing({ flip = false }: { flip?: boolean }) {
  return (
    <g transform={flip ? 'translate(256 0) scale(-1 1)' : undefined}>
      <path d="M-2 74h96v31H-2ZM4 71h84v3H4zM16 62h12v8H16zm6-3h3v3h-3zm41 7h11v4H63z" />
      <path d="M0 77h95M0 87h98M0 97h102M0 101h120" />
      {count(13).map((i) => (
        <path
          key={i}
          d="M0 0h3v7H0zM0 10h3v6H0z"
          transform={'translate(' + (i * 7 + 2) + ' 79)'}
          fill="url(#facade)"
        />
      ))}
      <path d="M50 72v-7h23v8M48 67h27M60 66v-7h1v8M37 102V73h9v29M35 73h13v3H35zM39 77v20M43 77v20" />
      <path d="M75 104V70h18V62h14v41M73 70h23v3H73zM80 76h12v20H80zm3 0v20m5-20v20M75 99h25" />
      <path
        d="M1 106h105m-90 2h74m-49 3h66m-45 3h32M11 43h46M0 46h26m-16 3h63M1 55h21M49 36h18m-54-3h29m9 9h38"
        strokeWidth=".48"
      />
    </g>
  )
}
export function Parliament() {
  return (
    <svg
      className="parliament"
      viewBox="0 0 256 128"
      fill="none"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth=".83"
      strokeLinejoin="round"
    >
      <defs>
        <pattern id="facade" width="1.75" height="2" patternUnits="userSpaceOnUse">
          <path d="M0 0v2" strokeWidth=".83" stroke="currentColor" />
        </pattern>
        <pattern id="stone" width="4" height="2.4" patternUnits="userSpaceOnUse">
          <path d="M0 0h4" strokeWidth=".66" stroke="currentColor" />
        </pattern>
      </defs>
      <circle cx="169" cy="49" r="30" fill="#dbb78b" opacity=".56" stroke="none" />
      <path d="M93 18h21m55-7h19M77 22h29m77-3h29M19 30h50m-23-2h32" strokeWidth=".5" />
      <path d="M79 33q3 0 4 2 1-3 5-3m-28-9q2 0 3 1 1-2 4-2m26-9q2 0 3 1 1-2 4-2" />
      <Wing />
      <Wing flip />
      <g fill="var(--rail)">
        <path d="M105 82V42h46v40z" />
        <path d="M106 41v-4h3v-4h3v-4h4v-4h4v-4h3v-4h10v4h3v4h4v4h4v4h3v4h3v4z" fill="url(#stone)" />
        {count(6).map((i) => (
          <path key={i} d={'M' + (106 + i * 3.4) + ' ' + (39 - i * 4) + 'h' + (44 - i * 6.8)} />
        ))}
        <path d="M102 41h52v3h-52zm3 4h46v3h-46zm-4 28h54v28h-54zM96 70h64v4H96zm3-3h58v3H99zm3-4h52v4h-52z" />
        <path d="M112 50h32v13h-32z" fill="url(#facade)" />
        {count(4).map((i) => (
          <path key={i} d="M0 0v13h3V0Z" transform={'translate(' + (115 + i * 8) + ' 50)'} />
        ))}
        <path d="M103 78h50v20h-50z" fill="url(#facade)" />
        {count(6).map((i) => (
          <path
            key={i}
            d="M0 0h6v2H5v20h1v2H0v-2h1V2H0z"
            transform={'translate(' + (102 + i * 9.2) + ' 75)'}
          />
        ))}
        <path d="M98 99h60l11 12H87zm13-8h6v7h-6zm14 0h6v7h-6zm14 0h6v7h-6z" />
        {count(5).map((i) => (
          <path key={i} d={'M' + (97 - 2 * i) + ' ' + (101 + i * 2) + 'h' + (62 + i * 4)} />
        ))}
      </g>
      <path d="M85 114h86m-55 3h72m-89 3h46m-134 1h44m120-4h52m-171 1h26m95 6h10" strokeWidth=".55" />
      {[0, 1].map((k) => (
        <g key={k} transform={k ? 'translate(256 0) scale(-1 1)' : undefined} fill="var(--rail)">
          <path d="M-5 101V81q6-5 12-4 2-6 10-5 2-8 13-6 5 2 6 6 5-1 9 5 10-1 11 7 10-1 12 5 9 2 11 8h5q4 3 3 6H-5z" />
          <path d="M-3 85q2-8 12-5 8-10 16-4 9-5 12 4 8 0 11 8 12-2 19 8 8 0 11 7H0Z" fill="url(#stone)" />
          <path
            d="M0 102h82m-72 3h59M0 108h47M9 111h48m-28 3h36m-66 2h31m-8-43q4-6 9-3m3 6q4-2 6 1m-26 7q2-3 5-1m8-3q4-3 6 0m7 5q2-3 6-1m3 8q6-3 9 3m-29-1q3-2 5 0"
            fill="none"
          />
        </g>
      ))}
    </svg>
  )
}

// Fine curves are drawn as a single SVG behind the result so the data stays crisp at any zoom.
export function ContourLines() {
  return (
    <svg
      className="contours"
      viewBox="0 0 1000 260"
      aria-hidden="true"
      preserveAspectRatio="none"
      fill="none"
    >
      {count(41).map((i) => (
        <path
          key={i}
          d={
            'M' +
            (100 + i * 6) +
            ' 286 C ' +
            (362 + i * 4) +
            ' ' +
            (230 - i * 7) +
            ' ' +
            (430 + i * 13) +
            ' ' +
            (430 - i * 10) +
            ' ' +
            (770 + i * 4) +
            ' ' +
            (75 - i * 7) +
            ' S 1040 ' +
            (86 - i * 5) +
            ' 1130 16'
          }
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
