import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execFileSync } from 'node:child_process'
import { engineId, consultId, evidenceId } from './scripts/engine-id.ts'
import { proofLines } from './scripts/proof-lines.ts'

const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
// Keep the full corpus check off the main thread on the published dashboard.
// In dev, recalculate on module reload so edits to rules/questions stay visible.
export default defineConfig(async ({ command }) => ({
  base: './',
  // Local proof builds, browser profiles and generated replay logs can be very large.
  server: {
    watch: { ignored: ['**/.local/**', '**/.lake/**', '**/test-results/**', '**/playwright-report/**'] },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'ninth-sources', test: /checks\/external\/ninth\.json$/ },
            { name: 'ninth-reserve-catalog', test: /checks\/external\/ninth-reserve-catalog\.json$/ },
            { name: 'ninth-first-catalog', test: /checks\/external\/ninth-first-catalog\.json$/ },
            { name: 'sixth-records', test: /checks\/external\/sixth-observed\.jsonl/ },
            { name: 'provisions', test: /data\/provisions\.json$/ },
          ],
        },
      },
    },
  },
  plugins: [react()],
  define: {
    __INTAKE_REPORT__:
      command === 'build'
        ? JSON.stringify((await import('./checks/compound-report.ts')).inspectAllQuestions())
        : 'undefined',
    __EVIDENCE__: JSON.stringify(evidenceId),
    __ENGINE__: JSON.stringify(engineId),
    __CONSULT__: JSON.stringify(consultId),
    __COMMIT__: JSON.stringify(commit),
    __PROOF_LINES__: JSON.stringify(proofLines),
  },
}))
