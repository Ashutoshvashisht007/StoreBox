import { useRef } from 'react'
import { FilePlus, FolderPlus } from 'lucide-react'
import { useExplorerStore } from '../../store/explorerStore'
import { useOutsideClick } from '../../hooks/useOutsideClick'
import { TreeNode } from './TreeNode'

export function Explorer() {
  const tree = useExplorerStore((s) => s.tree)
  const renameHint = useExplorerStore((s) => s.renameHint)
  const clearRenameHint = useExplorerStore((s) => s.clearRenameHint)
  const createFile = useExplorerStore((s) => s.createFile)
  const createFolder = useExplorerStore((s) => s.createFolder)

  const treeScrollRef = useRef<HTMLDivElement>(null)
  useOutsideClick(treeScrollRef, () => clearRenameHint(), !!renameHint)

  return (
    <aside className="border-vscode-border bg-vscode-sidebar text-vscode-fg flex h-full w-[280px] shrink-0 flex-col border-r">
      <header className="border-vscode-border flex h-9 items-center border-b px-3 text-[11px] font-semibold tracking-wide uppercase opacity-90">
        Explorer
      </header>

      <div className="border-vscode-border flex gap-1 border-b px-2 py-2">
        <button
          type="button"
          className="bg-vscode-button-secondary hover:bg-vscode-button-secondary-hover text-vscode-fg flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 text-[12px] font-medium transition-colors"
          onClick={() => createFile(null)}
        >
          <FilePlus className="size-3.5" strokeWidth={1.75} />
          New File
        </button>
        <button
          type="button"
          className="bg-vscode-button-secondary hover:bg-vscode-button-secondary-hover text-vscode-fg flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 text-[12px] font-medium transition-colors"
          onClick={() => createFolder(null)}
        >
          <FolderPlus className="size-3.5" strokeWidth={1.75} />
          New Folder
        </button>
      </div>

      <div
        ref={treeScrollRef}
        className="explorer-scroll flex-1 overflow-y-auto py-1"
        role="tree"
        aria-label="Files"
      >
        {tree.length === 0 ? (
          <div className="text-vscode-muted px-4 py-8 text-center text-[12px] leading-relaxed">
            <p className="mb-2 font-medium text-[13px] text-[#cccccc]">
              No files yet
            </p>
            <p>
              Use <span className="text-vscode-accent">New File</span> or{' '}
              <span className="text-vscode-accent">New Folder</span> to get
              started.
            </p>
          </div>
        ) : (
          tree.map((node) => <TreeNode key={node.id} node={node} depth={0} />)
        )}
      </div>
    </aside>
  )
}
