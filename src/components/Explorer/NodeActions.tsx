import type { ReactNode } from 'react'
import { FilePlus, FolderPlus, Pencil, Trash2 } from 'lucide-react'
import type { FileNode } from '../../types/explorer'

interface NodeActionsProps {
  node: FileNode
  onAddFile: () => void
  onAddFolder: () => void
  onRename: () => void
  onDelete: () => void
}

export function NodeActions({
  node,
  onAddFile,
  onAddFolder,
  onRename,
  onDelete,
}: NodeActionsProps) {
  const isFolder = node.type === 'folder'

  return (
    <div
      className="border-vscode-border bg-vscode-bg-muted/80 absolute top-1/2 right-1 z-10 flex -translate-y-1/2 items-center gap-0.5 rounded border px-0.5 py-0.5 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.preventDefault()}
    >
      {isFolder ? (
        <>
          <IconButton label="New File" onClick={onAddFile}>
            <FilePlus className="size-3.5" strokeWidth={1.75} />
          </IconButton>
          <IconButton label="New Folder" onClick={onAddFolder}>
            <FolderPlus className="size-3.5" strokeWidth={1.75} />
          </IconButton>
        </>
      ) : null}
      <IconButton label="Rename" onClick={onRename}>
        <Pencil className="size-3.5" strokeWidth={1.75} />
      </IconButton>
      <IconButton label="Delete" onClick={onDelete}>
        <Trash2 className="size-3.5" strokeWidth={1.75} />
      </IconButton>
    </div>
  )
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="text-vscode-muted hover:bg-vscode-list-hover hover:text-vscode-fg flex size-6 items-center justify-center rounded"
      onClick={onClick}
    >
      {children}
    </button>
  )
}
