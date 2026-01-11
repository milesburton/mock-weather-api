import { useEffect, useState } from "react";

type Activity = {
  time: string;
  method: string;
  path: string;
  search: string;
  headers: Record<string, string>;
  ip: string;
};

export default function App() {
  const [activity, setActivity] = useState<Activity[]>([]);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    const fetchLog = () => {
      fetch('/api/activity')
        .then(r => r.json())
        .then(setActivity)
        .catch(console.error);
    };
    fetchLog();
    const id = setInterval(fetchLog, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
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

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="bg-slate-800/50 backdrop-blur rounded-xl border border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Live API Activity</h2>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Auto-refreshing
            </div>
          </div>

          <div className="overflow-x-auto">
            {activity.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <p className="text-4xl mb-4">📋</p>
                <p>No activity yet</p>
                <p className="text-sm mt-1">Make API requests to see them here</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-900/50 text-slate-300 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="text-left px-6 py-3 font-medium">Time</th>
                    <th className="text-left px-6 py-3 font-medium">IP Address</th>
                    <th className="text-left px-6 py-3 font-medium">Method</th>
                    <th className="text-left px-6 py-3 font-medium">Path</th>
                    <th className="text-left px-6 py-3 font-medium">Query</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {activity.slice().reverse().map((a) => {
                    const rowKey = a.time + a.path;
                    const isExpanded = expandedRow === rowKey;
                    return (
                      <>
                        <tr
                          key={rowKey}
                          className="hover:bg-slate-700/30 cursor-pointer transition-colors"
                          onClick={() => setExpandedRow(isExpanded ? null : rowKey)}
                          onKeyDown={(e) => e.key === 'Enter' && setExpandedRow(isExpanded ? null : rowKey)}
                        >
                          <td className="px-6 py-3 font-mono text-slate-400">
                            {a.time.split('T')[1].replace('Z', '')}
                          </td>
                          <td className="px-6 py-3 font-mono text-slate-300">
                            {a.ip}
                          </td>
                          <td className="px-6 py-3">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              a.method === 'GET' ? 'bg-green-500/20 text-green-400' :
                              a.method === 'POST' ? 'bg-blue-500/20 text-blue-400' :
                              a.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400' :
                              a.method === 'DELETE' ? 'bg-red-500/20 text-red-400' :
                              'bg-slate-500/20 text-slate-400'
                            }`}>
                              {a.method}
                            </span>
                          </td>
                          <td className="px-6 py-3 font-mono">{a.path}</td>
                          <td className="px-6 py-3 font-mono text-slate-400 truncate max-w-xs">
                            {a.search || '-'}
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr key={`${rowKey}-headers`}>
                            <td colSpan={5} className="px-6 py-4 bg-slate-900/50">
                              <div className="text-xs">
                                <span className="text-slate-400 font-medium uppercase tracking-wider">Request Headers</span>
                                <pre className="mt-2 p-4 bg-slate-950 rounded-lg overflow-x-auto text-slate-300 font-mono">
                                  {JSON.stringify(a.headers, null, 2)}
                                </pre>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="mt-6 text-center text-slate-500 text-sm">
          Showing last {activity.length} of 100 requests
        </div>
      </main>
    </div>
  );
}
