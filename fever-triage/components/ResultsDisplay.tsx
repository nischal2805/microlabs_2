'use client';

import { useState } from 'react';
import { DoctorSpecialtyService } from '@/lib/doctorSpecialtyService';
import { MapPin, Search } from 'lucide-react';
import { ComprehensiveTriageResponse } from '@/lib/api';

interface ResultsDisplayProps {
  results: ComprehensiveTriageResponse;
  onStartNewAssessment: () => void;
}

const severityConfig = {
  LOW: {
    bgColor: 'bg-green-500',
    textColor: 'text-white',
    title: 'LOW SEVERITY',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  },
  MEDIUM: {
    bgColor: 'bg-yellow-500',
    textColor: 'text-white',
    title: 'MEDIUM SEVERITY',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    )
  },
  HIGH: {
    bgColor: 'bg-orange-500',
    textColor: 'text-white',
    title: 'HIGH SEVERITY',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  },
  CRITICAL: {
    bgColor: 'bg-red-500',
    textColor: 'text-white',
    title: 'CRITICAL SEVERITY',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )
  }
};

export default function ResultsDisplay({ results, onStartNewAssessment }: ResultsDisplayProps) {
  const [showExplanation, setShowExplanation] = useState(false);
  
  const config = severityConfig[results.severity];

  // Analyze fever type and get doctor recommendations
  const feverAnalysis = DoctorSpecialtyService.analyzeFeverType(results);
  const searchKeywords = DoctorSpecialtyService.getSearchKeywords(feverAnalysis.feverType, feverAnalysis.isEmergency);

  const handleFindSpecializedDoctors = () => {
    // Store the fever analysis in localStorage for the FindDoctors component
    localStorage.setItem('feverAnalysis', JSON.stringify({
      feverType: feverAnalysis.feverType,
      recommendedSpecialties: feverAnalysis.recommendedSpecialties,
      searchKeywords,
      isEmergency: feverAnalysis.isEmergency,
      confidence: feverAnalysis.confidence
    }));
    
    // Redirect to find doctors page
    window.location.href = '/?findDoctors=true';
  };

  return (
    <div className="space-y-6">
      {/* Critical Condition Notice */}
      {results.severity === 'CRITICAL' && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <div className="flex items-center">
            <svg className="w-6 h-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-sm text-red-700">
                <strong>CRITICAL CONDITION DETECTED:</strong> This patient may require immediate medical evaluation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Severity Badge */}
      <div className="text-center">
        <div className={`inline-flex items-center px-8 py-4 rounded-lg shadow-lg ${config.bgColor} ${config.textColor}`}>
          <div className="mr-3">
            {config.icon}
          </div>
          <div>
            <div className="text-2xl font-bold">{config.title}</div>
          </div>
        </div>
      </div>

      {/* Recommended Action */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-md">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">
          Recommended Action
        </h3>
        <p className="text-blue-700 text-base leading-relaxed">
          {results.recommended_action}
        </p>
      </div>

      {/* Diagnosis Suggestions */}
      <div className="bg-white p-6 rounded-lg shadow-md border">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Possible Conditions
        </h3>
        <ul className="space-y-2">
          {results.diagnosis_suggestions.map((diagnosis, index) => (
            <li key={index} className="flex items-start">
              <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
              <span className="text-gray-700">{diagnosis}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Location-Based Fever Analysis */}
      {results.likely_fever_types && results.likely_fever_types.length > 0 && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-md">
          <h3 className="text-lg font-semibold text-blue-800 mb-4">
            Most Likely Fever Types in Your Area
          </h3>
          <div className="space-y-3">
            {results.likely_fever_types.map((fever, index) => (
              <div key={index} className="flex items-center justify-between bg-white rounded-lg p-3 shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-red-500' : index === 1 ? 'bg-orange-500' : 'bg-yellow-500'}`}></div>
                  <span className="font-medium text-gray-800">{fever.type}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-blue-600">
                    {Math.round(fever.likelihood * 100)}% likely
                  </div>
                  <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${Math.round(fever.likelihood * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {results.location_context && (
            <div className="mt-4 p-3 bg-blue-100 rounded-lg">
              <p className="text-sm text-blue-800">{results.location_context}</p>
            </div>
          )}
        </div>
      )}

      {/* Home Remedies */}
      {results.home_remedies && results.home_remedies.length > 0 && (
        <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-md">
          <h3 className="text-lg font-semibold text-green-800 mb-4">
            Recommended Home Care (Low-Risk Cases Only)
          </h3>
          <ul className="space-y-2">
            {results.home_remedies.map((remedy, index) => (
              <li key={index} className="flex items-start">
                <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                <span className="text-green-800 text-sm">{remedy}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Red Flags */}
      {results.red_flags.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-md">
          <h3 className="text-lg font-semibold text-yellow-800 mb-4">
            Warning Signs to Monitor
          </h3>
          <ul className="space-y-2">
            {results.red_flags.map((flag, index) => (
              <li key={index} className="flex items-start">
                <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-yellow-800">{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Clinical Explanation (Collapsible) */}
      <div className="bg-gray-50 rounded-lg shadow-md border">
        <button
          onClick={() => setShowExplanation(!showExplanation)}
          className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-100 transition-colors"
        >
          <h3 className="text-lg font-semibold text-gray-800">
            Clinical Explanation
          </h3>
          <svg 
            className={`w-5 h-5 text-gray-500 transform transition-transform ${showExplanation ? 'rotate-180' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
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
      <div className="bg-gray-100 p-6 rounded-lg border">
        <h4 className="font-semibold text-gray-800 mb-2">
          Medical Disclaimer
        </h4>
        <p className="text-sm text-gray-600 leading-relaxed">
          This AI assessment is for triage guidance only and should not replace professional medical advice. 
          Always consult with qualified healthcare providers for proper diagnosis and treatment.
          For children under 3 months with any fever, or any patient showing red flag symptoms, seek immediate medical care.
        </p>
      </div>

      {/* Smart Doctor Recommendation */}
      <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-md">
        <h3 className="text-lg font-semibold text-green-800 mb-3">
          Smart Doctor Recommendation
        </h3>
        <p className="text-green-700 mb-4">
          Based on your symptoms, we recommend finding a {feverAnalysis.recommendedSpecialties[0]?.specialty?.replace('_', ' ') || 'general practitioner'}.
          <span className="block text-sm mt-1">
            Detected fever type: <strong>{feverAnalysis.feverType.replace('_', ' ')}</strong> (Confidence: {Math.round(feverAnalysis.confidence * 100)}%)
          </span>
        </p>
        <button
          onClick={handleFindSpecializedDoctors}
          className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 px-6 rounded-md font-medium hover:bg-green-700 transition-colors"
        >
          <Search className="w-5 h-5" />
          <MapPin className="w-5 h-5" />
          Find Specialized Doctors Near Me
        </button>
      </div>

      {/* Facial Analysis Results */}
      {results.facial_analysis && (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-100 rounded-xl p-6 border border-purple-200">
          <div className="flex items-center space-x-2 mb-4">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <h3 className="text-xl font-bold text-purple-900">AI Facial Analysis Results</h3>
          </div>

          <div className="space-y-4">
            {/* Overall Appearance */}
            <div className="bg-white rounded-lg p-4 shadow-sm">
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
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-center space-x-2 mb-3">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                  <span className="text-sm font-bold text-gray-700">Detected Fatigue Signs:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.facial_analysis.fatigue_indicators.map((indicator: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 bg-yellow-50 border border-yellow-200 rounded-lg p-2"
                    >
                      <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                      <span className="text-sm text-yellow-800 font-medium">{indicator}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fever Indicators */}
            {results.facial_analysis.fever_indicators.length > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-center space-x-2 mb-3">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                  </svg>
                  <span className="text-sm font-bold text-gray-700">Detected Fever Signs:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {results.facial_analysis.fever_indicators.map((indicator: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 bg-red-50 border border-red-200 rounded-lg p-2"
                    >
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      <span className="text-sm text-red-800 font-medium">{indicator}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Recommendations */}
            {results.facial_analysis.recommendations.length > 0 && (
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-center space-x-2 mb-3">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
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
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center space-x-2 mb-3">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span className="text-sm font-bold text-gray-700">AI Combined Assessment:</span>
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-3 border-l-4 border-blue-500">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {results.combined_reasoning}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Location Context */}
      {results.location_context && !results.likely_fever_types?.length && (
        <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-6 border border-green-200 mt-6">
          <div className="text-center mb-4">
            <div className="flex items-center justify-center space-x-2 text-green-700">
              <MapPin className="w-5 h-5" />
              <span className="font-bold text-lg">Location-Based Health Insights</span>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-sm font-bold text-gray-700">Local Health Context:</span>
            </div>
            <div className="bg-green-50 rounded-lg p-3 border-l-4 border-green-500">
              <p className="text-sm text-gray-700 leading-relaxed">
                {results.location_context}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Seasonal/Time Context */}
      {results.seasonal_context && (
        <div className="bg-gradient-to-br from-yellow-50 to-orange-100 rounded-xl p-6 border border-yellow-200 mt-6">
          <div className="text-center mb-4">
            <div className="flex items-center justify-center space-x-2 text-orange-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span className="font-bold text-lg">Timing and Seasonal Insights</span>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-sm font-bold text-gray-700">Time-Based Health Context:</span>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 border-l-4 border-yellow-500">
              <p className="text-sm text-gray-700 leading-relaxed">
                {results.seasonal_context}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 pt-4">
        <button
          onClick={onStartNewAssessment}
          className="bg-blue-600 text-white py-3 px-8 rounded-md font-medium hover:bg-blue-700 transition-colors"
        >
          Start New Assessment
        </button>
      </div>
    </div>
  );
}
