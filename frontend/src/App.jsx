import React, { useState } from 'react';
import { Activity, Users, FileText, BarChart3 } from 'lucide-react';
import QueryInput from './components/QueryInput';
import ResultsCharts from './components/ResultsCharts';
import PatientTable from './components/PatientTable';
import ConditionTable from './components/ConditionTable';
import { queryFHIR } from './utils/api';

function App() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleQuery = async (query) => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const data = await queryFHIR(query);
      setResults(data);
    } catch (err) {
      setError(err.message || 'Failed to process query');
      console.error('Query error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                FHIR AI Assistant
              </h1>
              <p className="text-gray-600">
                Natural language healthcare data queries powered by AI
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Query Input */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <QueryInput onQuery={handleQuery} loading={loading} />
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <div className="bg-red-100 p-2 rounded-lg">
                <FileText className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-red-900">Query Error</h3>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-xl shadow-lg p-12 mb-8">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 text-lg">Processing your query...</p>
              <p className="text-gray-500 text-sm">Connecting to FHIR server</p>
            </div>
          </div>
        )}

        {/* Results */}
        {results && !loading && (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {results.results.patient_count}
                    </p>
                    <p className="text-gray-600">Patients Found</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center space-x-3">
                  <div className="bg-purple-100 p-3 rounded-lg">
                    <BarChart3 className="h-8 w-8 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {results.results.observation_count || 0}
                    </p>
                    <p className="text-gray-600">Observations</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center space-x-3">
                  <div className="bg-orange-100 p-3 rounded-lg">
                    <Activity className="h-8 w-8 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {results.parsed.conditions.length + (results.parsed.observations?.length || 0)}
                    </p>
                    <p className="text-gray-600">Query Terms</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Patient Demographics
              </h2>
              <ResultsCharts patients={results.results.patients} />
            </div>

            {/* Query Details */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Query Analysis
              </h2>
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div>
                  <span className="font-semibold text-gray-700">Original Query:</span>
                  <span className="ml-2 text-gray-900">"{results.query}"</span>
                </div>
                {results.parsed.conditions.length > 0 && (
                  <div>
                    <span className="font-semibold text-gray-700">Conditions:</span>
                    <span className="ml-2 text-gray-900">
                      {results.parsed.conditions.join(', ')}
                    </span>
                  </div>
                )}
                {results.parsed.observations && results.parsed.observations.length > 0 && (
                  <div>
                    <span className="font-semibold text-gray-700">Observations:</span>
                    <span className="ml-2 text-gray-900">
                      {results.parsed.observations.join(', ')}
                    </span>
                  </div>
                )}
                {results.parsed.age_range && (
                  <div>
                    <span className="font-semibold text-gray-700">Age Range:</span>
                    <span className="ml-2 text-gray-900">
                      {results.parsed.age_range[0]}-{results.parsed.age_range[1]} years
                    </span>
                  </div>
                )}
                {results.parsed.gender && (
                  <div>
                    <span className="font-semibold text-gray-700">Gender:</span>
                    <span className="ml-2 text-gray-900 capitalize">
                      {results.parsed.gender}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Data Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Patients Table */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Patient Records
                </h2>
                <PatientTable patients={results.results.patients} />
              </div>

              {/* Conditions & Observations Table */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Clinical Records
                </h2>
                <ConditionTable
                  conditions={[]}
                  observations={results.results.observations || []}
                />
              </div>
            </div>
          </div>
        )}

        {/* Welcome Message */}
        {!results && !loading && !error && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="bg-blue-100 p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
              <Activity className="h-10 w-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Welcome to FHIR AI Assistant
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Ask natural language questions about healthcare data and get insights from real FHIR resources.
              Try queries like "Show me diabetic patients over 50" or "Find female patients with hypertension".
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                "Show diabetic patients over 50",
                "Find female patients with hypertension",
                "List patients under 30",
                "Get blood pressure readings"
              ].map((example, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuery(example)}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-sm transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;