/// <reference types="vite/client" />
declare const __ENGINE__: string
declare const __COMMIT__: string
declare const __PROOF_LINES__: Record<string, number>
declare const __CONSULT__: string
declare const __EVIDENCE__: string
declare const __INTAKE_REPORT__:
  | ReturnType<typeof import('../checks/compound-report.ts').inspectAllQuestions>
  | undefined
