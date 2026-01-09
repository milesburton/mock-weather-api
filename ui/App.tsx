import React from "react";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-blue-900 text-white p-4 shadow">
        <h1 className="text-2xl font-bold">Home Weather Map - API Monitor</h1>
      </header>
      <main className="max-w-2xl mx-auto mt-8 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">API Explorer (Swagger below)</h2>
        <div className="mb-8">
          <iframe
            title="Swagger UI"
            src="/swagger"
            className="w-full h-[500px] border rounded"
          />
        </div>
        <h2 className="text-xl font-semibold mb-4">Live Weather Data</h2>
        {/* Weather data and activity log will go here */}
        <div className="bg-gray-100 p-4 rounded text-sm text-gray-700">No activity yet.</div>
      </main>
    </div>
  );
}
