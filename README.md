# StoreBox — VS Code–style file explorer

A small React + TypeScript + Vite app that mimics the **Explorer** sidebar in VS Code: nested files and folders, inline rename, hover actions, selection, expand/collapse, and **localStorage** persistence via Zustand.

## Prerequisites

- **Node.js** 20+ (LTS recommended)
- **npm** 10+

## Setup

```bash
git clone <your-repo-url>
cd StoreBox
npm install
```

## npm scripts

| Command         | Description                          |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start Vite dev server with HMR       |
| `npm run build` | Typecheck (`tsc -b`) + production build |
| `npm run preview` | Serve the `dist/` output locally |
| `npm run lint`  | Run ESLint                           |

## Project overview

- **Sidebar** with “New File” / “New Folder” at the root.
- **Recursive tree** (`TreeNode` renders children) with indentation and chevrons for folders.
- **Per-node actions** (on hover): files — rename, delete; folders — new file, new folder, rename, delete.
- **Inline rename** on create and when using Rename; **empty names** and **duplicate sibling names** (case-insensitive) are rejected with inline hints.
- **Folder click** toggles expand/collapse and selects the folder; **file click** selects the file.
- **Deleting a folder** removes the whole subtree.
- **Persistence**: `tree`, `selectedId`, and `expandedById` are saved under the key `storebox-explorer` in `localStorage` (Zustand `persist` middleware).

## Architecture

```
src/
  components/Explorer/   # UI: layout, tree row, actions, rename field
  store/explorerStore.ts   # Zustand store + persist
  types/explorer.ts        # FileNode, NodeType
  utils/treeHelpers.ts     # Immutable tree CRUD + validation helpers
  hooks/useOutsideClick.ts # Document pointer capture (hint dismissal)
  App.tsx                  # Shell: sidebar + placeholder main panel
```

- **State**: Zustand holds the tree, selection, expanded map, active rename target, and optional validation hint. Actions call **pure helpers** in `treeHelpers.ts` and write the next snapshot back to the store.
- **Rendering**: `Explorer` lists root nodes; each `TreeNode` recursively renders its children when the folder id is present in `expandedById`.
- **Rename UX**: `RenameInput` is remounted with `key={node.id}` so local input state always matches the node being edited. `finishRename` centralizes validation; `NodeActions` uses `onMouseDown` + `preventDefault` so action clicks do not steal focus before rename completes.
- **Icons**: `lucide-react` (`File`, `Folder`, toolbar and row actions).

## Tradeoffs / decisions

1. **No third-party tree component** — All expand/collapse, nesting, and actions are custom. This keeps bundle size small and behavior easy to tweak, at the cost of implementing accessibility polish (e.g. roving tabindex, full keyboard tree) yourself if you need enterprise a11y.
2. **Case-insensitive duplicate names** within a folder — Matches common desktop defaults and avoids `Readme.md` vs `readme.md` surprises in a demo; strict case-sensitive FS rules are a one-line change in `hasDuplicateSiblingName`.
3. **`expandedById` as a flat record** — Easy to persist and update without walking the tree; nested “is expanded” is keyed by node id only (no path strings).
4. **Selection + rename hints are partially ephemeral** — Only tree, selection, and expansion are persisted; `renamingId` / `renameHint` reset on reload by design.
5. **`useOutsideClick`** — Used to clear rename validation hints when clicking outside the tree scroll area (toolbar/header still counts as “outside” the tree body).

## Deployment

The app is a static SPA. After `npm run build`, deploy the `dist/` folder to Netlify, Vercel, S3, GitHub Pages, etc.

- Default Vite `base` is `/` — correct for most hosts at domain root.
- For **GitHub Pages project sites** (`username.github.io/repo/`), set `base: '/repo-name/'` in `vite.config.ts` and rebuild.

## License

Private / MIT — set as you prefer for your interview portfolio.
