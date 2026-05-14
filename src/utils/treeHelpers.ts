import type { FileNode } from '../types/explorer'

export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function collectNamesInFolder(
  tree: FileNode[],
  parentId: string | null,
): string[] {
  if (parentId === null) {
    return tree.map((n) => n.name)
  }

  const folder = findNodeById(tree, parentId)
  if (!folder || folder.node.type !== 'folder') {
    return []
  }
  return (folder.node.children ?? []).map((c) => c.name)
}

export function uniqueNameInFolder(
  tree: FileNode[],
  parentId: string | null,
  base: string,
): string {
  const existing = new Set(
    collectNamesInFolder(tree, parentId).map((n) => n.toLowerCase()),
  )
  let candidate = base
  let i = 1
  while (existing.has(candidate.toLowerCase())) {
    candidate = `${base} (${i})`
    i += 1
  }
  return candidate
}

export interface FoundNode {
  node: FileNode
  parentId: string | null
  parentList: FileNode[]
  index: number
}

export function findNodeById(
  tree: FileNode[],
  id: string,
  parentId: string | null = null,
): FoundNode | null {
  for (let i = 0; i < tree.length; i += 1) {
    const node = tree[i]
    if (node.id === id) {
      return { node, parentId, parentList: tree, index: i }
    }
    if (node.type === 'folder' && node.children?.length) {
      const found = findNodeById(node.children, id, node.id)
      if (found) return found
    }
  }
  return null
}

export function addNode(
  tree: FileNode[],
  parentId: string | null,
  newNode: FileNode,
): FileNode[] {
  if (parentId === null) {
    return [...tree, newNode]
  }
  return tree.map((n) => {
    if (n.id === parentId && n.type === 'folder') {
      const children = n.children ?? []
      return { ...n, children: [...children, newNode] }
    }
    if (n.type === 'folder' && n.children?.length) {
      return { ...n, children: addNode(n.children, parentId, newNode) }
    }
    return n
  })
}

export function removeNodeById(tree: FileNode[], id: string): FileNode[] {
  return tree
    .filter((n) => n.id !== id)
    .map((n) =>
      n.type === 'folder' && n.children?.length
        ? { ...n, children: removeNodeById(n.children, id) }
        : n,
    )
}

export function renameNodeById(
  tree: FileNode[],
  id: string,
  newName: string,
): FileNode[] {
  return tree.map((n) => {
    if (n.id === id) {
      return { ...n, name: newName }
    }
    if (n.type === 'folder' && n.children?.length) {
      return { ...n, children: renameNodeById(n.children, id, newName) }
    }
    return n
  })
}

/** True if another sibling (same parent folder) already uses this name (case-insensitive). */
export function hasDuplicateSiblingName(
  tree: FileNode[],
  parentId: string | null,
  name: string,
  excludeId: string,
): boolean {
  const list: FileNode[] =
    parentId === null
      ? tree
      : (findNodeById(tree, parentId)?.node.children ?? [])
  const trimmed = name.trim()
  if (!trimmed) return false
  const lower = trimmed.toLowerCase()
  return list.some(
    (n) => n.id !== excludeId && n.name.trim().toLowerCase() === lower,
  )
}

export function getParentId(tree: FileNode[], nodeId: string): string | null {
  return findNodeById(tree, nodeId)?.parentId ?? null
}
