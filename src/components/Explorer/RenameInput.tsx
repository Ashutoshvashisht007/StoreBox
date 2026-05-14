import { useEffect, useRef, useState } from 'react'
import { useExplorerStore } from '../../store/explorerStore'

interface RenameInputProps {
  nodeId: string
  initialName: string
}

export function RenameInput({ nodeId, initialName }: RenameInputProps) {
  const finishRename = useExplorerStore((s) => s.finishRename)
  const cancelRename = useExplorerStore((s) => s.cancelRename)
  const clearRenameHint = useExplorerStore((s) => s.clearRenameHint)
  const hint = useExplorerStore((s) => s.renameHint)

  const [value, setValue] = useState(initialName)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    ref.current?.focus()
    ref.current?.select()
  }, [nodeId])

  useEffect(() => {
    if (!hint) return
    const id = requestAnimationFrame(() => ref.current?.focus())
    return () => cancelAnimationFrame(id)
  }, [hint])

  const commit = () => {
    finishRename(value)
  }

  return (
    <div className="min-w-0 flex-1" onClick={(e) => e.stopPropagation()}>
      <input
        ref={ref}
        type="text"
        className="border-vscode-focus bg-vscode-input text-vscode-fg placeholder:text-vscode-muted h-5 w-full min-w-0 rounded border px-1 text-[13px] outline-none"
        value={value}
        aria-invalid={!!hint}
        onChange={(e) => {
          setValue(e.target.value)
          if (hint) clearRenameHint()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          }
          if (e.key === 'Escape') {
            e.preventDefault()
            cancelRename()
          }
        }}
        onBlur={() => commit()}
      />
      {hint ? (
        <p className="text-vscode-error mt-0.5 text-[11px] leading-tight">{hint}</p>
      ) : null}
    </div>
  )
}
