import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const ResultsCharts = ({ patients }) => {
  if (!patients || patients.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No patient data available for visualization
      </div>
    );
  }

  // Process age data for age distribution chart
  const ageData = patients
    .filter(p => p.age !== null && p.age !== undefined)
    .map(p => p.age);

  const ageRanges = ['0-20', '21-40', '41-60', '61-80', '81+'];
  const ageCounts = ageRanges.map(range => {
    const [min, max] = range === '81+' ? [81, 150] : range.split('-').map(Number);
    return ageData.filter(age => age >= min && age <= max).length;
  });

  // Process gender data
  const genderData = patients.reduce((acc, patient) => {
    const gender = patient.gender || 'unknown';
    acc[gender] = (acc[gender] || 0) + 1;
    return acc;
  }, {});

  // Age Distribution Chart
  const ageChartData = {
    labels: ageRanges,
    datasets: [
      {
        label: 'Number of Patients',
        data: ageCounts,
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(139, 92, 246, 1)',
        ],
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  };

  const ageChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Age Distribution',
        font: {
          size: 16,
          weight: 'bold',
        },
        color: '#374151',
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          color: '#6B7280',
        },
        grid: {
          color: '#E5E7EB',
        },
      },
      x: {
        ticks: {
          color: '#6B7280',
        },
        grid: {
          display: false,
        },
      },
    },
  };

  // Gender Distribution Chart
  const genderChartData = {
    labels: Object.keys(genderData).map(gender =>
      gender.charAt(0).toUpperCase() + gender.slice(1)
    ),
    datasets: [
      {
        label: 'Patients by Gender',
        data: Object.values(genderData),
        backgroundColor: [
          'rgba(236, 72, 153, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(156, 163, 175, 0.8)',
        ],
        borderColor: [
          'rgba(236, 72, 153, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(156, 163, 175, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const genderChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
          },
          color: '#374151',
        },
      },
      title: {
        display: true,
        text: 'Gender Distribution',
        font: {
          size: 16,
          weight: 'bold',
        },
        color: '#374151',
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = Math.round((context.parsed / total) * 100);
            return `${context.label}: ${context.parsed} (${percentage}%)`;
          },
        },
      },
    },
  };

  // Statistics for display
  const stats = {
    totalPatients: patients.length,
    averageAge: ageData.length > 0 ? Math.round(ageData.reduce((a, b) => a + b, 0) / ageData.length) : 'N/A',
    ageRange: ageData.length > 0 ? `${Math.min(...ageData)} - ${Math.max(...ageData)}` : 'N/A',
    genderBreakdown: genderData,
  };

  return (
    <div className="space-y-8">
      {/* Summary Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-900">{stats.totalPatients}</div>
          <div className="text-blue-700 text-sm">Total Patients</div>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-900">{stats.averageAge}</div>
          <div className="text-green-700 text-sm">Average Age</div>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-purple-900">{stats.ageRange}</div>
          <div className="text-purple-700 text-sm">Age Range</div>
        </div>
        <div className="bg-pink-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-pink-900">
            {Object.keys(stats.genderBreakdown).length}
          </div>
          <div className="text-pink-700 text-sm">Gender Groups</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Age Distribution Chart */}
        <div className="bg-white">
          <div className="h-80">
            <Bar data={ageChartData} options={ageChartOptions} />
          </div>
        </div>

        {/* Gender Distribution Chart */}
        <div className="bg-white">
          <div className="h-80">
            <Pie data={genderChartData} options={genderChartOptions} />
          </div>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Age Groups */}
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Age Groups</h4>
            <div className="space-y-2">
              {ageRanges.map((range, idx) => (
                <div key={range} className="flex justify-between items-center">
                  <span className="text-gray-600">{range} years</span>
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-12 h-4 rounded"
                      style={{
                        backgroundColor: ageChartData.datasets[0].backgroundColor[idx],
                        width: `${Math.max(8, (ageCounts[idx] / Math.max(...ageCounts)) * 48)}px`
                      }}
                    />
                    <span className="text-sm font-medium text-gray-900 w-8 text-right">
                      {ageCounts[idx]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gender Groups */}
          <div>
            <h4 className="font-medium text-gray-700 mb-3">Gender Distribution</h4>
            <div className="space-y-2">
              {Object.entries(stats.genderBreakdown).map(([gender, count], idx) => (
                <div key={gender} className="flex justify-between items-center">
                  <span className="text-gray-600 capitalize">{gender}</span>
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-12 h-4 rounded"
                      style={{
                        backgroundColor: genderChartData.datasets[0].backgroundColor[idx],
                        width: `${Math.max(8, (count / Math.max(...Object.values(stats.genderBreakdown))) * 48)}px`
                      }}
                    />
                    <span className="text-sm font-medium text-gray-900 w-8 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsCharts;