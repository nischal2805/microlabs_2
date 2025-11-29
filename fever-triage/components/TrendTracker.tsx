'use client';

import { useState, useEffect } from 'react';

interface AssessmentEntry {
  id: string;
  timestamp: string;
  patientData: {
    temperature: number;
    duration_hours: number;
    age: number;
    symptoms: string[];
  };
  assessment: {
    severity: string;
    diagnosisSuggestions: string[];
    redFlags: string[];
  };
}

interface TemperatureReading {
  date: string;
  time: string;
  temperature: number;
  notes?: string;
}

export default function TrendTracker() {
  const [assessmentHistory, setAssessmentHistory] = useState<AssessmentEntry[]>([]);
  const [temperatureReadings, setTemperatureReadings] = useState<TemperatureReading[]>([]);
  const [showAddTemp, setShowAddTemp] = useState(false);
  const [newTemp, setNewTemp] = useState('');
  const [tempNotes, setTempNotes] = useState('');

  useEffect(() => {
    // Load assessment history
    try {
      const history = JSON.parse(localStorage.getItem('assessmentHistory') || '[]');
      setAssessmentHistory(history);
    } catch (e) {
      console.error('Error loading assessment history:', e);
    }

    // Load temperature readings
    try {
      const temps = JSON.parse(localStorage.getItem('temperature_history') || '[]');
      setTemperatureReadings(temps);
    } catch (e) {
      console.error('Error loading temperature history:', e);
    }
  }, []);

  const addTemperatureReading = () => {
    if (!newTemp || parseFloat(newTemp) < 95 || parseFloat(newTemp) > 110) {
      alert('Please enter a valid temperature between 95 and 110 degrees F');
      return;
    }

    const now = new Date();
    const reading: TemperatureReading = {
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      temperature: parseFloat(newTemp),
      notes: tempNotes.trim() || undefined
    };

    const updatedReadings = [reading, ...temperatureReadings].slice(0, 50);
    setTemperatureReadings(updatedReadings);
    localStorage.setItem('temperature_history', JSON.stringify(updatedReadings));
    
    setNewTemp('');
    setTempNotes('');
    setShowAddTemp(false);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toUpperCase()) {
      case 'LOW': return 'bg-green-100 text-green-800 border-green-300';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'HIGH': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'CRITICAL': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTemperatureColor = (temp: number) => {
    if (temp < 99) return 'text-green-600';
    if (temp < 101) return 'text-yellow-600';
    if (temp < 103) return 'text-orange-600';
    return 'text-red-600';
  };

  const getTrendAnalysis = () => {
    if (temperatureReadings.length < 2) return null;

    const recent = temperatureReadings.slice(0, 5);
    const avgRecent = recent.reduce((sum, r) => sum + r.temperature, 0) / recent.length;
    const latestTemp = recent[0].temperature;
    const previousTemp = recent[1]?.temperature;

    let trend = 'stable';
    let message = '';

    if (latestTemp > previousTemp + 0.5) {
      trend = 'rising';
      message = 'Temperature appears to be rising. Continue monitoring closely.';
    } else if (latestTemp < previousTemp - 0.5) {
      trend = 'falling';
      message = 'Temperature appears to be decreasing. This is a positive sign.';
    } else {
      message = 'Temperature has been relatively stable.';
    }

    return { trend, message, avgRecent: avgRecent.toFixed(1), latest: latestTemp };
  };

  const getAssessmentTrendAnalysis = () => {
    if (assessmentHistory.length < 2) return null;

    const severityOrder = { 'LOW': 1, 'MEDIUM': 2, 'HIGH': 3, 'CRITICAL': 4 };
    const recent = assessmentHistory.slice(0, 3);
    
    const latestSeverity = severityOrder[recent[0].assessment.severity as keyof typeof severityOrder] || 2;
    const previousSeverity = severityOrder[recent[1].assessment.severity as keyof typeof severityOrder] || 2;

    if (latestSeverity > previousSeverity) {
      return {
        trend: 'worsening',
        message: 'Condition appears to be worsening compared to previous assessment. Consider seeking medical attention.',
        color: 'text-red-700'
      };
    } else if (latestSeverity < previousSeverity) {
      return {
        trend: 'improving',
        message: 'Condition appears to be improving compared to previous assessment.',
        color: 'text-green-700'
      };
    }
    return {
      trend: 'stable',
      message: 'Condition severity has remained stable.',
      color: 'text-gray-700'
    };
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all history? This cannot be undone.')) {
      localStorage.removeItem('assessmentHistory');
      localStorage.removeItem('temperature_history');
      setAssessmentHistory([]);
      setTemperatureReadings([]);
    }
  };

  const trendAnalysis = getTrendAnalysis();
  const assessmentTrend = getAssessmentTrendAnalysis();

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Symptom and Temperature History</h2>
        {(assessmentHistory.length > 0 || temperatureReadings.length > 0) && (
          <button
            onClick={clearHistory}
            className="text-sm text-red-600 hover:text-red-700 underline"
          >
            Clear All History
          </button>
        )}
      </div>

      {/* Temperature Tracking Section */}
      <div className="border rounded-lg p-6 bg-blue-50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-800">Temperature Tracking</h3>
          <button
            onClick={() => setShowAddTemp(!showAddTemp)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 transition-colors"
          >
            {showAddTemp ? 'Cancel' : 'Add Reading'}
          </button>
        </div>

        {/* Add Temperature Form */}
        {showAddTemp && (
          <div className="mb-6 p-4 bg-white rounded-lg border">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Temperature (degrees F)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="95"
                  max="110"
                  value={newTemp}
                  onChange={(e) => setNewTemp(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 101.5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={tempNotes}
                  onChange={(e) => setTempNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="After medication, morning reading..."
                />
              </div>
            </div>
            <button
              onClick={addTemperatureReading}
              className="mt-4 bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              Save Reading
            </button>
          </div>
        )}

        {/* Temperature Trend Analysis */}
        {trendAnalysis && (
          <div className="mb-4 p-4 bg-white rounded-lg border-l-4 border-blue-500">
            <h4 className="font-semibold text-gray-800 mb-2">Temperature Trend</h4>
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className={`text-2xl font-bold ${getTemperatureColor(trendAnalysis.latest)}`}>
                  {trendAnalysis.latest} F
                </div>
                <div className="text-xs text-gray-500">Latest</div>
              </div>
              <div className="text-center px-4 border-l border-r">
                <div className="text-lg font-semibold text-gray-600">
                  {trendAnalysis.avgRecent} F
                </div>
                <div className="text-xs text-gray-500">5-reading avg</div>
              </div>
              <div className="flex-1">
                <div className={`flex items-center ${
                  trendAnalysis.trend === 'rising' ? 'text-red-600' :
                  trendAnalysis.trend === 'falling' ? 'text-green-600' : 'text-gray-600'
                }`}>
                  {trendAnalysis.trend === 'rising' && (
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                  )}
                  {trendAnalysis.trend === 'falling' && (
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  )}
                  {trendAnalysis.trend === 'stable' && (
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" />
                    </svg>
                  )}
                  <span className="text-sm">{trendAnalysis.message}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Temperature History */}
        {temperatureReadings.length > 0 ? (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {temperatureReadings.map((reading, index) => (
              <div
                key={`${reading.date}-${reading.time}-${index}`}
                className="flex items-center justify-between p-3 bg-white rounded-lg border"
              >
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-500">
                    {reading.date} {reading.time}
                  </div>
                  <div className={`font-semibold ${getTemperatureColor(reading.temperature)}`}>
                    {reading.temperature} F
                  </div>
                  {index > 0 && temperatureReadings[index - 1] && (
                    <span className="text-sm">
                      {reading.temperature > temperatureReadings[index - 1].temperature ? (
                        <span className="text-green-600">(decreased from previous)</span>
                      ) : reading.temperature < temperatureReadings[index - 1].temperature ? (
                        <span className="text-red-600">(increased from previous)</span>
                      ) : (
                        <span className="text-gray-500">(same as previous)</span>
                      )}
                    </span>
                  )}
                </div>
                {reading.notes && (
                  <div className="text-sm text-gray-600 italic">
                    {reading.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No temperature readings recorded yet.</p>
            <p className="text-sm mt-2">Add your first reading to start tracking.</p>
          </div>
        )}
      </div>

      {/* Assessment History Section */}
      <div className="border rounded-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Assessment History</h3>

        {/* Assessment Trend */}
        {assessmentTrend && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500">
            <h4 className="font-semibold text-gray-800 mb-2">Condition Trend</h4>
            <p className={assessmentTrend.color}>{assessmentTrend.message}</p>
          </div>
        )}

        {assessmentHistory.length > 0 ? (
          <div className="space-y-4">
            {assessmentHistory.map((entry, index) => (
              <div
                key={entry.id}
                className={`p-4 rounded-lg border ${getSeverityColor(entry.assessment.severity)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-xs text-gray-500">{formatDate(entry.timestamp)}</span>
                    <div className="mt-1">
                      <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${getSeverityColor(entry.assessment.severity)}`}>
                        {entry.assessment.severity} SEVERITY
                      </span>
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <div className="font-medium">{entry.patientData.temperature} F</div>
                    <div className="text-gray-500">Age: {entry.patientData.age}</div>
                  </div>
                </div>
                
                {entry.patientData.symptoms.length > 0 && (
                  <div className="mt-2">
                    <span className="text-xs font-medium text-gray-600">Symptoms: </span>
                    <span className="text-xs text-gray-700">
                      {entry.patientData.symptoms.slice(0, 5).join(', ')}
                      {entry.patientData.symptoms.length > 5 && ` +${entry.patientData.symptoms.length - 5} more`}
                    </span>
                  </div>
                )}

                {entry.assessment.redFlags && entry.assessment.redFlags.length > 0 && (
                  <div className="mt-2 p-2 bg-red-50 rounded text-sm text-red-700">
                    <span className="font-medium">Red Flags: </span>
                    {entry.assessment.redFlags.join(', ')}
                  </div>
                )}

                {index < assessmentHistory.length - 1 && (
                  <div className="mt-2 text-xs text-gray-500">
                    {(() => {
                      const prevEntry = assessmentHistory[index + 1];
                      const tempDiff = entry.patientData.temperature - prevEntry.patientData.temperature;
                      if (Math.abs(tempDiff) < 0.5) return 'Temperature stable since previous assessment';
                      return tempDiff > 0 
                        ? `Temperature increased by ${tempDiff.toFixed(1)} F since previous assessment`
                        : `Temperature decreased by ${Math.abs(tempDiff).toFixed(1)} F since previous assessment`;
                    })()}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No assessment history available.</p>
            <p className="text-sm mt-2">Complete an assessment to start tracking your history.</p>
          </div>
        )}
      </div>

      {/* Guidance for Parents */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-800 mb-3">Understanding Fever Trends</h3>
        <div className="text-sm text-blue-900 space-y-2">
          <p>
            <strong>Rising temperature:</strong> If fever is consistently increasing over several hours, 
            consider seeking medical evaluation, especially for children under 3 months.
          </p>
          <p>
            <strong>Falling temperature:</strong> A decreasing fever is usually a positive sign that 
            the body is fighting off infection. Continue supportive care.
          </p>
          <p>
            <strong>Fever lasting more than 3 days:</strong> Even if temperature is stable, 
            prolonged fever should be evaluated by a healthcare provider.
          </p>
          <p>
            <strong>Worsening severity:</strong> If assessment severity increases between visits, 
            this may indicate the condition is progressing and needs medical attention.
          </p>
        </div>
      </div>
    </div>
  );
}
