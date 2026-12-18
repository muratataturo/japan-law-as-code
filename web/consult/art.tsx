// A small illustration for the empty conversation. The two balloons grow out of an open book.
export function ConversationArt() {
  return (
    <svg
      className="conversation-art"
      viewBox="0 0 270 116"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="guide-hatch" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 3 3 0" strokeWidth=".55" opacity=".58" />
        </pattern>
      </defs>
      <circle cx="139" cy="61" r="50" fill="#e7eee4" stroke="none" />
      <g strokeWidth=".9" opacity=".6">
        <path d="M30 98h28m5 0h133m6 0h35m-119 5h52m8 0h27M45 69h18m-29 4h9m11 0h14m131-8h21m-12 4h28M26 85h17m184 0h13" />
        <path d="m66 34 3 6m-12 1 7 4m-15 6 9 1m139-11 6-6m-1 12 9-3" />
      </g>
      <path
        d="M51 92c6-3 15-6 20-7m-15 7c-1-9-6-12-15-13 2 8 8 13 15 13Zm12-4c-1-7-3-9-9-12 0 6 5 10 9 12Zm148 6c9-2 11-5 14-11-10 0-13 5-14 11Zm-7-3c9-2 12-7 11-15-8 3-11 8-11 15Z"
        fill="#dbe9dd"
        strokeWidth="1.2"
      />
      <g transform="translate(0 2)" strokeWidth="1.55">
        <path d="M54 93 76 71l59 8 59-8 22 22-3 3h-67q-3 5-11 5t-11-5H57Z" fill="#276b57" />
        <path d="m58 91 18-22q33-5 59 8 26-13 59-8l18 22q-37-4-77 5-40-9-77-5Z" fill="#fffaf0" />
        <path d="m58 91 18-22q33-5 59 8 26-13 59-8l18 22q-37-4-77 5-40-9-77-5Z" fill="url(#guide-hatch)" />
        {[0, 1].map((k) => (
          <g key={k} transform={k ? 'translate(270 0) scale(-1 1)' : undefined}>
            <path d="M135 95c-18-12-41-13-70-9l15-21c18-5 39-5 55 8Z" fill="#fffefa" />
            <path d="M135 95c-16-17-34-21-62-15l14-20q31-7 48 13Z" fill="#fffefa" />
            <path d="M89 65c12-2 27-1 38 8M86 70q24-4 40 7M83 75q25-5 44 6" strokeWidth=".79" opacity=".65" />
          </g>
        ))}
        <path d="M98 82 90 94v11l7-4 6 4V94l6-11" fill="#dc9c60" strokeWidth="1.1" />
      </g>
      <g transform="rotate(-7 116 34)" strokeWidth="1.55">
        <path d="M79 12Q79 6 87 6h44q9 0 9 9v23q0 8-9 8h-9l-7 11-6-11H88q-9 0-9-8Z" fill="#fffefa" />
        {[96, 108, 120].map((x) => (
          <circle key={x} cx={x} cy="26" r="2.65" fill="currentColor" stroke="none" />
        ))}
      </g>
      <g transform="rotate(8 164 38)" strokeWidth="1.5">
        <path d="M137 27a9 9 0 0 1 9-9h29q12 0 12 11v15q0 9-9 9h-14l-11 9v-9h-8q-8 0-8-9Z" fill="#27725c" />
        <path d="M150 31h23m-23 6h16m-16 6h20" stroke="#f6fff9" strokeWidth="1.65" />
      </g>
      <path
        d="M203 12q0 9-8 10 8 1 8 10 1-9 8-10-7-1-8-10ZM65 46q0 6-6 7 6 1 6 7 1-6 6-7-5-1-6-7Z"
        stroke="#ad7439"
        strokeWidth="1"
        fill="#f0bc75"
      />
    </svg>
  )
}
