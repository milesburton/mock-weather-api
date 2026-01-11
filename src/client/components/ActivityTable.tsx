import { useState } from "react";
import type { Activity } from "../types";

type Props = {
  activity: Activity[];
};

export function ActivityTable({ activity }: Props) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  if (activity.length === 0) {
    return (
      <div className="p-12 text-center text-slate-400">
        <p className="text-4xl mb-4">📋</p>
        <p>No activity yet</p>
        <p className="text-sm mt-1">Make API requests to see them here</p>
      </div>
    );
  }

  return (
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
  );
}
