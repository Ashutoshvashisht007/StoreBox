import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FileNode } from '../types/explorer'
import {
  addNode,
  findNodeById,
  generateId,
  getParentId,
  hasDuplicateSiblingName,
  removeNodeById,
  renameNodeById,
  uniqueNameInFolder,
} from '../utils/treeHelpers'

const STORAGE_KEY = 'storebox-explorer'

export interface ExplorerState {
  tree: FileNode[]
  selectedId: string | null
  expandedById: Record<string, boolean>
  renamingId: string | null
  renameHint: string | null

  createFile: (parentId: string | null) => void
  createFolder: (parentId: string | null) => void
  deleteNode: (id: string) => void
  selectNode: (id: string | null) => void
  toggleFolder: (id: string) => void
  startRename: (id: string) => void
  cancelRename: () => void
  finishRename: (rawName: string) => void
  clearRenameHint: () => void
}

function expandPathToRoot(
  tree: FileNode[],
  nodeId: string,
  expanded: Record<string, boolean>,
): Record<string, boolean> {
  let next = { ...expanded }
  let current: string | null = nodeId
  while (current) {
    const parent = getParentId(tree, current)
    if (parent) {
      next = { ...next, [parent]: true }
    }
    current = parent
  }
  return next
}

export const useExplorerStore = create<ExplorerState>()(
  persist(
    (set, get) => ({
      tree: [],
      selectedId: null,
      expandedById: {},
      renamingId: null,
      renameHint: null,

      clearRenameHint: () => set({ renameHint: null }),

      createFile: (parentId) => {
        const { tree, expandedById } = get()
        const name = uniqueNameInFolder(tree, parentId, 'Untitled')
        const id = generateId()
        const node: FileNode = { id, name, type: 'file' }
        const nextExpanded = { ...expandedById }
        if (parentId) {
          nextExpanded[parentId] = true
        }
        set({
          tree: addNode(tree, parentId, node),
          selectedId: id,
          renamingId: id,
          renameHint: null,
          expandedById: nextExpanded,
        })
      },

      createFolder: (parentId) => {
        const { tree, expandedById } = get()
        const name = uniqueNameInFolder(tree, parentId, 'New Folder')
        const id = generateId()
        const node: FileNode = { id, name, type: 'folder', children: [] }
        const nextExpanded = { ...expandedById, [id]: true }
        if (parentId) {
          nextExpanded[parentId] = true
        }
        set({
          tree: addNode(tree, parentId, node),
          selectedId: id,
          renamingId: id,
          renameHint: null,
          expandedById: nextExpanded,
        })
      },

      deleteNode: (id) => {
        const { tree, selectedId, renamingId, expandedById } = get()
        const nextTree = removeNodeById(tree, id)
        const nextExpanded = { ...expandedById }
        delete nextExpanded[id]
        set({
          tree: nextTree,
          selectedId: selectedId === id ? null : selectedId,
          renamingId: renamingId === id ? null : renamingId,
          expandedById: nextExpanded,
        })
      },

      selectNode: (id) => {
        set({ selectedId: id })
      },

      toggleFolder: (id) => {
        const found = findNodeById(get().tree, id)
        if (!found || found.node.type !== 'folder') return
        const open = !!get().expandedById[id]
        set({
          expandedById: { ...get().expandedById, [id]: !open },
          selectedId: id,
        })
      },

      startRename: (id) => {
        set({
          renamingId: id,
          selectedId: id,
          renameHint: null,
          expandedById: expandPathToRoot(get().tree, id, get().expandedById),
        })
      },

      cancelRename: () => set({ renamingId: null, renameHint: null }),

      finishRename: (rawName) => {
        const id = get().renamingId
        if (!id) return
        const name = rawName.trim()
        if (!name) {
          set({ renameHint: 'Name cannot be empty' })
          return
        }
        const { tree } = get()
        const parentId = getParentId(tree, id)
        if (hasDuplicateSiblingName(tree, parentId, name, id)) {
          set({ renameHint: 'A file or folder with this name already exists' })
          return
        }
        set({
          tree: renameNodeById(tree, id, name),
          renamingId: null,
          renameHint: null,
        })
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (s) => ({
        tree: s.tree,
        selectedId: s.selectedId,
        expandedById: s.expandedById,
      }),
    },
  ),
)
