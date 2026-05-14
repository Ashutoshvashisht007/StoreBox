import { ChevronRight, File, Folder } from 'lucide-react'
import type { FileNode } from '../../types/explorer'
import { useExplorerStore } from '../../store/explorerStore'
import { NodeActions } from './NodeActions'
import { RenameInput } from './RenameInput'

interface TreeNodeProps {
  node: FileNode
  depth: number
}

export function TreeNode({ node, depth }: TreeNodeProps) {
  const selectedId = useExplorerStore((s) => s.selectedId)
  const renamingId = useExplorerStore((s) => s.renamingId)
  const expandedById = useExplorerStore((s) => s.expandedById)
  const toggleFolder = useExplorerStore((s) => s.toggleFolder)
  const selectNode = useExplorerStore((s) => s.selectNode)
  const createFile = useExplorerStore((s) => s.createFile)
  const createFolder = useExplorerStore((s) => s.createFolder)
  const deleteNode = useExplorerStore((s) => s.deleteNode)
  const startRename = useExplorerStore((s) => s.startRename)

  const isFolder = node.type === 'folder'
  const isOpen = isFolder && !!expandedById[node.id]
  const isSelected = selectedId === node.id
  const isRenaming = renamingId === node.id
  const pad = 8 + depth * 14

  const onRowClick = (e: React.MouseEvent) => {
    if (isRenaming) return
    if (isFolder) {
      e.stopPropagation()
      toggleFolder(node.id)
      return
    }
    selectNode(node.id)
  }

  return (
    <div className="select-none">
      <div
        role="treeitem"
        aria-expanded={isFolder ? isOpen : undefined}
        className={`group border-vscode-border/50 relative flex cursor-pointer items-center gap-0.5 border-l border-transparent py-0.5 pr-2 transition-colors duration-100 ${
          isSelected
            ? 'bg-vscode-list-active text-vscode-list-active-fg'
            : 'hover:bg-vscode-list-hover text-vscode-fg'
        }`}
        style={{ paddingLeft: pad }}
        onClick={onRowClick}
      >
        {isFolder ? (
          <span
            className="text-vscode-muted flex size-4 shrink-0 items-center justify-center"
            aria-hidden
          >
            <ChevronRight
              className={`size-3.5 transition-transform duration-150 ${
                isOpen ? 'rotate-90' : ''
              }`}
              strokeWidth={1.75}
            />
          </span>
        ) : (
          <span className="inline-block w-4 shrink-0" aria-hidden />
        )}

        {isFolder ? (
          <Folder
            className="text-vscode-folder shrink-0"
            strokeWidth={1.5}
            size={16}
            aria-hidden
          />
        ) : (
          <File
            className="text-vscode-file shrink-0"
            strokeWidth={1.5}
            size={16}
            aria-hidden
          />
        )}

        {isRenaming ? (
          <RenameInput
            key={node.id}
            nodeId={node.id}
            initialName={node.name}
          />
        ) : (
          <span className="min-w-0 flex-1 truncate text-[13px] leading-5">
            {node.name}
          </span>
        )}

        {!isRenaming ? (
          <NodeActions
            node={node}
            onAddFile={() => createFile(node.id)}
            onAddFolder={() => createFolder(node.id)}
            onRename={() => startRename(node.id)}
            onDelete={() => deleteNode(node.id)}
          />
        ) : null}
      </div>

      {isFolder && isOpen ? (
        <div role="group">
          {(node.children ?? []).map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  )
}
