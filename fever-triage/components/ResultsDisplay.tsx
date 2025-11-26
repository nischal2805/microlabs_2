'use client';

import { useState, useEffect } from 'react';
import { ComprehensiveTriageResponse, analyzeSymptomTrend, SymptomTrendResponse, SymptomHistoryEntry } from '@/lib/api';
import { getSymptomHistory, addSymptomEntry, getUserId } from '@/lib/symptomHistory';
import { SymptomHistoryEntry as LocalHistoryEntry } from '@/lib/symptomHistory';

interface ResultsDisplayProps {
  results: ComprehensiveTriageResponse;
  onStartNewAssessment: () => void;
  patientAge?: number;
  submittedSymptoms?: string[];
  submittedTemperature?: number;
}

const severityConfig = {
  LOW: {
    bgColor: 'bg-green-500',
    textColor: 'text-white',
    borderColor: 'border-green-600',
    title: 'LOW SEVERITY',
    icon: '[OK]'
  },
  MEDIUM: {
    bgColor: 'bg-yellow-500',
    textColor: 'text-white',
    borderColor: 'border-yellow-600',
    title: 'MEDIUM SEVERITY',
    icon: '[!]'
  },
  HIGH: {
    bgColor: 'bg-orange-500',
    textColor: 'text-white',
    borderColor: 'border-orange-600',
    title: 'HIGH SEVERITY',
    icon: '[!!]'
  },
  CRITICAL: {
    bgColor: 'bg-red-600',
    textColor: 'text-white',
    borderColor: 'border-red-700',
    title: 'CRITICAL - SEEK CARE NOW',
    icon: '[!!!]'
  }
};

export default function ResultsDisplay({ 
  results, 
  onStartNewAssessment, 
  patientAge,
  submittedSymptoms,
  submittedTemperature
}: ResultsDisplayProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  const [trendAnalysis, setTrendAnalysis] = useState<SymptomTrendResponse | null>(null);
  const [historyEntries, setHistoryEntries] = useState<LocalHistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isLoadingTrend, setIsLoadingTrend] = useState(false);
  
  const config = severityConfig[results.severity];
  const confidencePercentage = Math.round(results.confidence_score * 100);

  // Save current assessment to history and analyze trends on mount
  useEffect(() => {
    const saveAndAnalyze = async () => {
      // Save current entry to history
      if (submittedSymptoms && submittedTemperature) {
        addSymptomEntry({
          symptoms: submittedSymptoms,
          temperature: submittedTemperature,
          severity: results.severity
        });
      }

      // Get history entries for display
      const history = getSymptomHistory();
      setHistoryEntries(history);

      // Analyze trends if we have enough history
      if (history.length >= 2 && submittedSymptoms) {
        setIsLoadingTrend(true);
        try {
          // Convert local history entries to API format
          const apiEntries: SymptomHistoryEntry[] = history.map(h => ({
            timestamp: h.timestamp,
            temperature: h.temperature,
            symptoms: h.symptoms,
            severity: h.severity
          }));
          const trend = await analyzeSymptomTrend(getUserId(), apiEntries);
          setTrendAnalysis(trend);
        } catch (error) {
          console.error('Failed to analyze trends:', error);
        } finally {
          setIsLoadingTrend(false);
        }
      }
    };

    saveAndAnalyze();
  }, [results, submittedSymptoms, submittedTemperature]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return '[DOWN]';
      case 'worsening': return '[UP]';
      case 'stable': return '[--]';
      default: return '[?]';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-green-600 bg-green-50 border-green-200';
      case 'worsening': return 'text-red-600 bg-red-50 border-red-200';
      case 'stable': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Critical Condition Notice */}
      {results.severity === 'CRITICAL' && (
        <div className="bg-red-100 border-2 border-red-500 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              !
            </div>
            <div>
              <p className="font-bold text-red-800 text-lg">CRITICAL CONDITION DETECTED</p>
              <p className="text-red-700 mt-1">
                This assessment indicates your child may need immediate medical attention. 
                Please contact emergency services or go to the nearest emergency room right away.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Severity Badge */}
      <div className="text-center">
        <div className={`inline-flex items-center px-8 py-4 rounded-xl shadow-lg border-2 ${config.bgColor} ${config.textColor} ${config.borderColor}`}>
          <div>
            <div className="text-sm font-medium opacity-90">{config.icon}</div>
            <div className="text-2xl font-bold">{config.title}</div>
            <div className="text-sm opacity-90 mt-1">Assessment Confidence: {confidencePercentage}%</div>
          </div>
        </div>
      </div>

      {/* Trend Analysis Section */}
      {isLoadingTrend && (
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-center">
          <div className="animate-spin inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mb-2"></div>
          <p className="text-gray-600 text-sm">Analyzing symptom trends...</p>
        </div>
      )}

      {trendAnalysis && !isLoadingTrend && (
        <div className={`p-5 rounded-lg border-2 ${getTrendColor(trendAnalysis.trend)}`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <span className="font-mono">{getTrendIcon(trendAnalysis.trend)}</span>
              Symptom Trend Analysis
            </h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getTrendColor(trendAnalysis.trend)}`}>
              {trendAnalysis.trend}
            </span>
          </div>
          <p className="text-sm mb-3">{trendAnalysis.summary}</p>
          
          {trendAnalysis.recommendations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-current border-opacity-20">
              <p className="text-sm font-semibold mb-2">Trend-Based Recommendations:</p>
              <ul className="space-y-1">
                {trendAnalysis.recommendations.map((rec, index) => (
                  <li key={index} className="text-sm flex items-start gap-2">
                    <span className="font-bold">-</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {trendAnalysis.pattern_detected && (
            <div className="mt-3 p-2 bg-white bg-opacity-50 rounded border">
              <p className="text-xs font-medium">Pattern Detected: {trendAnalysis.pattern_detected}</p>
            </div>
          )}
        </div>
      )}

      {/* Assessment History Toggle */}
      {historyEntries.length > 1 && (
        <div className="bg-gray-50 rounded-lg border border-gray-200">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-100 transition-colors"
          >
            <h3 className="text-sm font-semibold text-gray-700">
              Previous Assessments ({historyEntries.length - 1} on record)
            </h3>
            <span className={`transform transition-transform text-gray-500 ${showHistory ? 'rotate-180' : ''}`}>
              V
            </span>
          </button>
          {showHistory && (
            <div className="px-4 pb-4 border-t border-gray-200">
              <div className="space-y-2 mt-3 max-h-48 overflow-y-auto">
                {historyEntries.slice(0, -1).reverse().map((entry, index) => (
                  <div key={entry.id} className="flex items-center justify-between p-2 bg-white rounded border text-sm">
                    <div>
                      <span className="text-gray-500">{formatDate(entry.timestamp)}</span>
                      <span className="mx-2 text-gray-300">|</span>
                      <span className="text-gray-700">{entry.temperature}F</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      entry.severity === 'LOW' ? 'bg-green-100 text-green-700' :
                      entry.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                      entry.severity === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {entry.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recommended Action */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">
          Recommended Next Steps
        </h3>
        <p className="text-blue-700 text-base leading-relaxed">
          {results.recommended_action}
        </p>
      </div>

      {/* Diagnosis Suggestions */}
      <div className="bg-white p-6 rounded-lg shadow-md border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Possible Conditions to Discuss with Doctor
        </h3>
        <ul className="space-y-2">
          {results.diagnosis_suggestions.map((diagnosis, index) => (
            <li key={index} className="flex items-start">
              <span className="text-blue-500 mr-2 mt-1 font-bold">-</span>
              <span className="text-gray-700">{diagnosis}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-gray-500 italic">
          These are possibilities only, not diagnoses. Only a doctor can diagnose your child.
        </p>
      </div>

      {/* Red Flags */}
      {results.red_flags.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-400 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-amber-800 mb-4 flex items-center gap-2">
            <span className="w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center text-white text-sm font-bold">!</span>
            Warning Signs to Watch For
          </h3>
          <ul className="space-y-2">
            {results.red_flags.map((flag, index) => (
              <li key={index} className="flex items-start">
                <span className="text-amber-600 mr-2 mt-1 font-bold">-</span>
                <span className="text-amber-800">{flag}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-amber-700">
            If you notice any of these signs, seek medical attention promptly.
          </p>
        </div>
      )}

      {/* Clinical Explanation (Collapsible) */}
      <div className="bg-gray-50 rounded-lg shadow-md border-2 border-gray-200">
        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-100 transition-colors"
        >
          <h3 className="text-lg font-semibold text-gray-800">
            Detailed Explanation
          </h3>
          <span className={`transform transition-transform font-bold text-gray-500 ${showExplanation ? 'rotate-180' : ''}`}>
            V
          </span>
        </button>
        {showExplanation && (
          <div className="px-6 pb-6 border-t border-gray-200">
            <p className="text-gray-700 leading-relaxed mt-4">
              {results.clinical_explanation}
            </p>
          </div>
        )}
      </div>

      {/* Medical Disclaimer */}
      <div className="bg-gray-100 p-6 rounded-lg border-2 border-gray-300">
        <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
          <span className="w-5 h-5 bg-gray-600 rounded-full flex items-center justify-center text-white text-xs font-bold">i</span>
          Important Medical Disclaimer
        </h4>
        <p className="text-sm text-gray-600 leading-relaxed">
          This AI assessment is for <strong>informational purposes only</strong> and is NOT a medical diagnosis. 
          It should never replace professional medical advice, examination, or treatment. 
          Always consult with a qualified healthcare provider (pediatrician, nurse, or doctor) for any health concerns about your child.
          <strong> In an emergency, call emergency services immediately.</strong>
        </p>
      </div>

      {/* Facial Analysis Results */}
      {results.facial_analysis && (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border-2 border-purple-200">
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-purple-900">AI Photo Analysis Results</h3>
          </div>

          <div className="space-y-4">
            {/* Confidence Score */}
            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-gray-700 flex items-center space-x-1">
                  <span>Analysis Confidence:</span>
                </span>
                <span className="text-lg font-bold text-purple-600">
                  {Math.round(results.facial_analysis.confidence_score * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.round(results.facial_analysis.confidence_score * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Overall Appearance */}
            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
              <div className="flex items-center space-x-2 mb-3">
                <span className="text-sm font-bold text-gray-700">Overall Health Appearance:</span>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 border-l-4 border-purple-500">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {results.facial_analysis.overall_health_appearance}
                </p>
              </div>
            </div>

            {/* Fatigue Indicators */}
            {results.facial_analysis.fatigue_indicators.length > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="text-sm font-bold text-gray-700">Detected Tiredness Signs:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.facial_analysis.fatigue_indicators.map((indicator: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 bg-yellow-50 border border-yellow-200 rounded-lg p-2"
                    >
                      <span className="w-2 h-2 bg-yellow-500 rounded-full flex-shrink-0"></span>
                      <span className="text-sm text-yellow-800 font-medium">{indicator}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fever Indicators */}
            {results.facial_analysis.fever_indicators.length > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="text-sm font-bold text-gray-700">Detected Fever Signs:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.facial_analysis.fever_indicators.map((indicator: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 bg-red-50 border border-red-200 rounded-lg p-2"
                    >
                      <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></span>
                      <span className="text-sm text-red-800 font-medium">{indicator}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Recommendations */}
            {results.facial_analysis.recommendations.length > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="text-sm font-bold text-gray-700">Photo-Based Recommendations:</span>
                </div>
                <div className="space-y-2">
                  {results.facial_analysis.recommendations.map((rec: string, index: number) => (
                    <div key={index} className="flex items-start space-x-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0">
                        {index + 1}
                      </div>
                      <p className="text-sm text-blue-800 leading-relaxed flex-1">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Combined Reasoning */}
            <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-100">
              <div className="flex items-center space-x-2 mb-3">
                <span className="text-sm font-bold text-gray-700">AI Combined Assessment:</span>
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-3 border-l-4 border-purple-500">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {results.combined_reasoning}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center pt-4">
        <button
          onClick={onStartNewAssessment}
          className="bg-blue-600 text-white py-3 px-8 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
        >
          Start New Assessment
        </button>
      </div>
    </div>
  );
}
