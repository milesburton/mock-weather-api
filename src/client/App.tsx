import { Header } from "./components/Header";
import { ActivityTable } from "./components/ActivityTable";
import { Footer } from "./components/Footer";
import { useActivity } from "./hooks/use-activity";
import { useVersion } from "./hooks/use-version";

export default function App() {
  const activity = useActivity();
  const version = useVersion();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <Header />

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
            <ActivityTable activity={activity} />
          </div>
        </div>

        <Footer activityCount={activity.length} version={version} />
      </main>
    </div>
  );
}
