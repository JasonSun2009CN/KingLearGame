import { useRef, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { useGame, type State } from '../game'
import { downloadText, maxSaveBytes, readProgress } from '../progress'

export function ProgressFiles() {
  const { g, replaceGame, toast } = useGame()
  const [pending, preview] = useState<State | null>(null)
  const [error, report] = useState('')
  const picker = useRef<HTMLInputElement>(null)

  async function inspect(file?: File) {
    if (!file) return
    preview(null)
    report('')
    try {
      if (file.size > maxSaveBytes) throw new Error('File too large')
      preview(readProgress(await file.text()))
    } catch {
      report('That file could not be read as a King Lear Quest backup. Your progress is unchanged.')
    }
  }
  function backup() {
    const date = new Date().toISOString().slice(0, 10)
    downloadText('King Lear Quest - ' + date + '.json', JSON.stringify(g), 'application/json')
  }
  return (
    <section className="progress-files" aria-label="Progress backup">
      <div className="file-buttons">
        <button className="plain-btn" onClick={backup}>
          <Download size={17} />
          Download backup
        </button>
        <button className="plain-btn" onClick={() => picker.current?.click()}>
          <Upload size={17} />
          Restore backup
        </button>
        <input
          type="file"
          aria-label="Choose backup"
          accept=".json,application/json"
          hidden
          ref={picker}
          onChange={(e) => {
            void inspect(e.currentTarget.files?.[0])
            e.currentTarget.value = ''
          }}
        />
      </div>
      {error && (
        <p className="feedback wrong" role="alert">
          {error}
        </p>
      )}
      {pending ? (
        <div className="replacement">
          <p role="status">
            <b>Replace current progress?</b> This backup contains {pending.seals.length} seals,{' '}
            {pending.cards.length} cards and {pending.story.filter((c) => c.done).length} completed sections.
            It will replace the writing, answers and settings on this device.
          </p>
          <div className="actions">
            <button className="plain-btn" onClick={() => preview(null)}>
              Cancel
            </button>
            <button
              className="action"
              onClick={() => {
                replaceGame(pending)
                toast('Backup restored.')
              }}
            >
              Restore this save
            </button>
          </div>
        </div>
      ) : (
        <p className="quiet">A backup includes your answers, writing and settings. Keep this file private.</p>
      )}
    </section>
  )
}
