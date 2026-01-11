export function Header() {
  return (
    <header className="bg-slate-950/50 backdrop-blur border-b border-slate-700 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Home Weather Map</h1>
          <p className="text-slate-400 text-sm">API Monitor &amp; Debugger</p>
        </div>
        <a
          href="/swagger"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          Swagger API
        </a>
      </div>
    </header>
  );
}
