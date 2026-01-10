import React, { useEffect, useState } from "react";

type Activity = {
  time: string;
  method: string;
  path: string;
  search: string;
};

export default function App() {
  const [tab, setTab] = useState<'monitor' | 'swagger'>('monitor');
  const [activity, setActivity] = useState<Activity[]>([]);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (tab !== 'monitor') return;
    const fetchLog = () => {
      fetch('/api/activity')
        .then(r => {
          if (!r.ok) throw new Error('API not available');
          return r.json();
        })
        .then(data => {
          setActivity(data);
          setIsLive(true);
        })
        .catch(() => {
          setIsLive(false);
        });
    };
    fetchLog();
    const id = setInterval(fetchLog, 2000);
    return () => clearInterval(id);
  }, [tab]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-blue-900 text-white p-4 shadow">
        <h1 className="text-2xl font-bold">Home Weather Map - API Monitor</h1>
      </header>
      <main className="max-w-2xl mx-auto mt-8 p-6 bg-white rounded-lg shadow">
        <div className="flex gap-4 mb-6">
          <button
            className={`px-4 py-2 rounded-t ${tab === 'monitor' ? 'bg-blue-900 text-white' : 'bg-gray-200 text-gray-700'}`}
            onClick={() => setTab('monitor')}
          >
            Monitor
          </button>
          <button
            className={`px-4 py-2 rounded-t ${tab === 'swagger' ? 'bg-blue-900 text-white' : 'bg-gray-200 text-gray-700'}`}
            onClick={() => setTab('swagger')}
          >
            Swagger
          </button>
        </div>
        {tab === 'monitor' ? (
          <div>
            <h2 className="text-xl font-semibold mb-4">Live API Activity</h2>
            {!isLive && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded text-sm">
                <p className="font-semibold text-yellow-800">Demo Mode - API Not Running</p>
                <p className="text-yellow-700 mt-1">
                  This is a static preview. To see live monitoring, run the server locally:
                </p>
                <code className="block mt-2 p-2 bg-yellow-100 rounded text-xs">
                  bun run dev
                </code>
              </div>
            )}
            <div className="bg-gray-100 p-4 rounded text-sm text-gray-700 h-80 overflow-y-auto">
              {activity.length === 0 ? (
                <div>No activity yet.</div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr>
                      <th className="text-left">Time</th>
                      <th className="text-left">Method</th>
                      <th className="text-left">Path</th>
                      <th className="text-left">Query</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activity.slice().reverse().map((a, i) => (
                      <tr key={i}>
                        <td>{a.time.split('T')[1].replace('Z','')}</td>
                        <td className="font-bold">{a.method}</td>
                        <td>{a.path}</td>
                        <td>{a.search}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-xl font-semibold mb-4">Swagger API Explorer</h2>
            {!isLive && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded text-sm">
                <p className="font-semibold text-yellow-800">Demo Mode - API Not Running</p>
                <p className="text-yellow-700 mt-1">
                  Swagger UI is only available when running the server locally.
                </p>
              </div>
            )}
            {isLive && (
              <iframe
                title="Swagger UI"
                src="/swagger"
                className="w-full h-[500px] border rounded"
              />
            )}
            <div className="text-xs text-gray-500 mt-2">
              Use Swagger to make live API queries. All requests will appear in the Monitor tab.
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
