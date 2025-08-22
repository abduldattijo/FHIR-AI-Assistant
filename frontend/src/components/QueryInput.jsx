import React, { useState, useRef, useEffect } from 'react';
import { Search, Sparkles, Clock } from 'lucide-react';

const QueryInput = ({ onQuery, loading }) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const inputRef = useRef(null);

  // Predefined query suggestions based on common healthcare queries
  const suggestions = [
    "Show me all diabetic patients over 50",
    "Find female patients with hypertension",
    "List patients with asthma under 40",
    "Get male patients with depression",
    "Show patients over 65",
    "Find patients with fever",
    "Show female patients under 30",
    "Get blood pressure readings for patients",
    "Show glucose levels for diabetic patients",
    "Find patients with heart disease",
    "List patients with anxiety disorders",
    "Show patients with high blood pressure",
    "Get temperature readings for patients",
    "Find patients between 30 and 60",
    "Show patients with cancer",
    "List male patients over 40",
    "Find patients with headache",
    "Show patients with cough symptoms",
    "Get cholesterol levels for patients",
    "List patients with weight measurements"
  ];

  // Recent queries (in a real app, this would come from localStorage or backend)
  const [recentQueries] = useState([
    "Show diabetic patients over 50",
    "Find female patients with hypertension",
    "List patients under 30"
  ]);

  // Filter suggestions based on current input
  const filteredSuggestions = suggestions.filter(suggestion =>
    suggestion.toLowerCase().includes(query.toLowerCase()) &&
    suggestion.toLowerCase() !== query.toLowerCase()
  ).slice(0, 8);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !loading) {
      onQuery(query.trim());
      setShowSuggestions(false);
      setActiveSuggestion(-1);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(value.length > 2);
    setActiveSuggestion(-1);
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
    onQuery(suggestion);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveSuggestion(prev =>
          prev < filteredSuggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveSuggestion(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        if (activeSuggestion >= 0) {
          e.preventDefault();
          handleSuggestionClick(filteredSuggestions[activeSuggestion]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setActiveSuggestion(-1);
        break;
      default:
        break;
    }
  };

  const handleFocus = () => {
    if (query.length > 2) {
      setShowSuggestions(true);
    }
  };

  const handleBlur = () => {
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => setShowSuggestions(false), 200);
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Main Input */}
        <div className="search-container">
          <div className="search-icon">
            <Sparkles className="h-6 w-6" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder="Ask about patients, conditions, or observations... (e.g., 'Show diabetic patients over 50')"
            className="search-input"
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="btn-primary"
          >
            <Search className="h-5 w-5" />
            <span>Search</span>
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3 items-center">
          <span className="text-sm text-gray-600 font-medium">Quick examples:</span>
          {[
            "diabetic patients over 50",
            "female patients with hypertension",
            "patients under 30",
            "blood pressure readings"
          ].map((example, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSuggestionClick(`Show ${example}`)}
              className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-full transition-all hover:-translate-y-0.5 hover:shadow-md"
              disabled={loading}
            >
              {example}
            </button>
          ))}
        </div>
      </form>

      {/* Suggestions Dropdown */}
      {showSuggestions && (filteredSuggestions.length > 0 || recentQueries.length > 0) && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-white/95 backdrop-blur-xl border border-gray-200/50 rounded-2xl shadow-2xl z-50 max-h-96 overflow-y-auto">

          {/* Filtered Suggestions */}
          {filteredSuggestions.length > 0 && (
            <div className="p-3">
              <div className="flex items-center space-x-2 px-4 py-3 text-sm font-medium text-gray-500">
                <Sparkles className="h-4 w-4" />
                <span>Suggestions</span>
              </div>
              {filteredSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={`
                    w-full text-left px-5 py-4 rounded-xl transition-all text-gray-900 hover:bg-blue-50/80 hover:text-blue-900 hover:-translate-y-0.5
                    ${idx === activeSuggestion ? 'bg-blue-50/80 border-l-4 border-blue-500 text-blue-900' : ''}
                  `}
                >
                  <span className="block font-medium">{suggestion}</span>
                </button>
              ))}
            </div>
          )}

          {/* Recent Queries */}
          {query.length <= 2 && recentQueries.length > 0 && (
            <div className="p-3 border-t border-gray-100">
              <div className="flex items-center space-x-2 px-4 py-3 text-sm font-medium text-gray-500">
                <Clock className="h-4 w-4" />
                <span>Recent</span>
              </div>
              {recentQueries.map((recent, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(recent)}
                  className="w-full text-left px-5 py-4 rounded-xl transition-all text-gray-700 hover:bg-gray-50/80 hover:text-gray-900 hover:-translate-y-0.5"
                >
                  {recent}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QueryInput;