import { Explorer } from './components/Explorer/Explorer'

function App() {
  return (
    <div className="bg-vscode-bg flex h-full min-h-0 w-full">
      <Explorer />
      <main className="text-vscode-muted flex min-w-0 flex-1 flex-col items-center justify-center gap-2 p-8 text-[13px]">
        <p className="text-vscode-fg/80 max-w-sm text-center font-medium">
          VS Code–style file tree
        </p>
        <p className="max-w-sm text-center leading-relaxed opacity-80">
          State persists in{' '}
          <code className="bg-vscode-input rounded px-1 py-0.5 text-[12px]">
            localStorage
          </code>
          . Use the sidebar to create, rename, and delete files and folders.
        </p>
      </main>
    </div>
  )
}

export default App
