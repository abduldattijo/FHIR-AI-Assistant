import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, User, Calendar, Users } from 'lucide-react';

const PatientTable = ({ patients }) => {
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  const sortedPatients = useMemo(() => {
    if (!patients || patients.length === 0) return [];

    const sorted = [...patients].sort((a, b) => {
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
    return sorted;
  }, [patients, sortField, sortDirection]);

  // Early return AFTER hooks
  if (!patients || patients.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">No patient records found</p>
        <p className="text-gray-400 text-sm">Try adjusting your search criteria</p>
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

  const getGenderIcon = (gender) => {
    switch (gender?.toLowerCase()) {
      case 'female':
        return '♀';
      case 'male':
        return '♂';
      default:
        return '?';
    }
  };

  const getGenderColor = (gender) => {
    switch (gender?.toLowerCase()) {
      case 'female':
        return 'text-pink-600 bg-pink-100';
      case 'male':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getAgeCategory = (age) => {
    if (age == null) return 'Unknown';
    if (age < 18) return 'Pediatric';
    if (age < 65) return 'Adult';
    return 'Senior';
  };

  const getAgeCategoryColor = (age) => {
    if (age == null) return 'text-gray-600 bg-gray-100';
    if (age < 18) return 'text-green-600 bg-green-100';
    if (age < 65) return 'text-blue-600 bg-blue-100';
    return 'text-purple-600 bg-purple-100';
  };

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-gray-600" />
          <span className="text-sm text-gray-600">
            Showing {sortedPatients.length} patient{sortedPatients.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Quick Stats */}
        <div className="flex space-x-4 text-sm">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-pink-200"></div>
            <span className="text-gray-600">
              {patients.filter(p => p.gender === 'female').length} Female
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-blue-200"></div>
            <span className="text-gray-600">
              {patients.filter(p => p.gender === 'male').length} Male
            </span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden border border-gray-200/50 rounded-2xl">
        <div className="overflow-x-auto">
          <table className="modern-table">
            <thead>
              <tr>
                <th
                  className="cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Patient Name</span>
                    {getSortIcon('name')}
                  </div>
                </th>
                <th
                  className="cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('age')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Age</span>
                    {getSortIcon('age')}
                  </div>
                </th>
                <th
                  className="cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('gender')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Gender</span>
                    {getSortIcon('gender')}
                  </div>
                </th>
                <th
                  className="cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('birthDate')}
                >
                  <div className="flex items-center space-x-1">
                    <span>Birth Date</span>
                    {getSortIcon('birthDate')}
                  </div>
                </th>
                <th>Category</th>
                <th>Patient ID</th>
              </tr>
            </thead>
            <tbody>
              {sortedPatients.map((patient, index) => (
                <tr
                  key={patient.id || index}
                  className="transition-all hover:shadow-md"
                >
                  <td>
                    <div className="flex items-center space-x-3">
                      <div className="patient-avatar">
                        {patient.name ? patient.name.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {patient.name || 'Unknown Patient'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="font-medium text-gray-900">
                      {patient.age !== null && patient.age !== undefined ? patient.age : 'Unknown'}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getGenderColor(patient.gender)}`}>
                        <span className="mr-1">{getGenderIcon(patient.gender)}</span>
                        {patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : 'Unknown'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                      {formatDate(patient.birthDate)}
                    </div>
                  </td>
                  <td>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getAgeCategoryColor(patient.age)}`}>
                      {getAgeCategory(patient.age)}
                    </span>
                  </td>
                  <td className="text-sm text-gray-500 font-mono">
                    {patient.id || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PatientTable;