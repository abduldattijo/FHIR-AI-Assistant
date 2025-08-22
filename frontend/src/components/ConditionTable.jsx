import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Activity, FileText, Calendar, TrendingUp } from 'lucide-react';

const ConditionTable = ({ conditions = [], observations = [] }) => {
  const [sortField, setSortField] = useState('type');
  const [sortDirection, setSortDirection] = useState('asc');
  const [filter, setFilter] = useState('all'); // 'all', 'conditions', 'observations'

  // Combine conditions and observations into a unified data structure
  const combinedData = useMemo(() => {
    const conditionRecords = conditions.map(condition => ({
      ...condition,
      type: 'condition',
      name: condition.condition,
      value: condition.status || 'Active',
      date: condition.recorded_date,
      icon: FileText,
      bgColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200'
    }));

    const observationRecords = observations.map(observation => ({
      ...observation,
      type: 'observation',
      name: observation.observation,
      value: observation.value,
      date: observation.effective_date,
      icon: TrendingUp,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200'
    }));

    return [...conditionRecords, ...observationRecords];
  }, [conditions, observations]);

  const filteredData = useMemo(() => {
    if (filter === 'conditions') {
      return combinedData.filter(item => item.type === 'condition');
    }
    if (filter === 'observations') {
      return combinedData.filter(item => item.type === 'observation');
    }
    return combinedData;
  }, [combinedData, filter]);

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      // Handle null/undefined values
      if (aVal == null) aVal = '';
      if (bVal == null) bVal = '';

      // Convert to strings for comparison
      aVal = String(aVal).toLowerCase();
      bVal = String(bVal).toLowerCase();

      if (sortDirection === 'asc') {
        return aVal.localeCompare(bVal, undefined, { numeric: true });
      } else {
        return bVal.localeCompare(aVal, undefined, { numeric: true });
      }
    });
  }, [filteredData, sortField, sortDirection]);

  if (combinedData.length === 0) {
    return (
      <div className="text-center py-12">
        <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">No medical records found</p>
        <p className="text-gray-400 text-sm">Conditions and observations will appear here</p>
      </div>
    );
  }

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) {
      return <ChevronUp className="h-4 w-4 text-gray-400" />;
    }
    return sortDirection === 'asc'
      ? <ChevronUp className="h-4 w-4 text-blue-600" />
      : <ChevronDown className="h-4 w-4 text-blue-600" />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (type, value, status) => {
    if (type === 'condition') {
      const statusColors = {
        'active': 'bg-red-100 text-red-800',
        'resolved': 'bg-green-100 text-green-800',
        'inactive': 'bg-gray-100 text-gray-800',
        'unknown': 'bg-gray-100 text-gray-800'
      };
      const statusKey = status?.toLowerCase() || 'unknown';
      return (
        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColors[statusKey] || statusColors.unknown}`}>
          {status || 'Unknown'}
        </span>
      );
    }

    // For observations, show the value
    return (
      <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
        {value || 'No value'}
      </span>
    );
  };

  const conditionCount = combinedData.filter(item => item.type === 'condition').length;
  const observationCount = combinedData.filter(item => item.type === 'observation').length;

  return (
    <div className="space-y-4">
      {/* Filters and Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-gray-600" />
            <span className="text-sm text-gray-600">
              {sortedData.length} record{sortedData.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Filter Buttons */}
          <div className="flex rounded-lg overflow-hidden border border-gray-200">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 text-xs font-medium transition-colors ${
                filter === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All ({combinedData.length})
            </button>
            <button
              onClick={() => setFilter('conditions')}
              className={`px-3 py-1 text-xs font-medium transition-colors border-l border-gray-200 ${
                filter === 'conditions' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Conditions ({conditionCount})
            </button>
            <button
              onClick={() => setFilter('observations')}
              className={`px-3 py-1 text-xs font-medium transition-colors border-l border-gray-200 ${
                filter === 'observations' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Observations ({observationCount})
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden border border-gray-200 rounded-lg">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Type</span>
                    {getSortIcon('type')}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Description</span>
                    {getSortIcon('name')}
                  </div>
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Value/Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('patient_id')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Patient</span>
                    {getSortIcon('patient_id')}
                  </div>
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    {getSortIcon('date')}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedData.map((record, index) => {
                const IconComponent = record.icon;
                return (
                  <tr
                    key={record.id || `${record.type}-${index}`}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`flex-shrink-0 h-8 w-8 rounded-lg ${record.bgColor} ${record.borderColor} border flex items-center justify-center`}>
                          <IconComponent className={`h-4 w-4 ${record.textColor}`} />
                        </div>
                        <div className="ml-3">
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            record.type === 'condition' 
                              ? 'bg-red-100 text-red-800' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {record.type === 'condition' ? 'Condition' : 'Observation'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {record.name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(record.type, record.value, record.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                      {record.patient_id || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        {formatDate(record.date)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Statistics */}
      {sortedData.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Records:</span>
              <span className="ml-2 font-medium text-gray-900">{combinedData.length}</span>
            </div>
            <div>
              <span className="text-gray-600">Conditions:</span>
              <span className="ml-2 font-medium text-red-700">{conditionCount}</span>
            </div>
            <div>
              <span className="text-gray-600">Observations:</span>
              <span className="ml-2 font-medium text-blue-700">{observationCount}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConditionTable;