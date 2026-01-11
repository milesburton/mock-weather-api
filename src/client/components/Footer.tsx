import type { Version } from "../types";

type Props = {
  activityCount: number;
  version: Version | null;
};

export function Footer({ activityCount, version }: Props) {
  return (
    <div className="mt-6 flex items-center justify-between text-slate-500 text-sm">
      <span>Showing last {activityCount} of 100 requests</span>
      {version && (
        <div className="flex items-center gap-3">
          <span className="text-slate-600">v{version.version}</span>
          <span className="px-2 py-1 bg-slate-800/50 rounded font-mono text-xs">
            {version.commit}
          </span>
          <span className="text-slate-600 text-xs">
            {new Date(version.buildTime).toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );
}
