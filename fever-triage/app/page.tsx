"use client";

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import SymptomForm from '@/components/SymptomForm';
import ResultsDisplay from '@/components/ResultsDisplay';
import DemoCases from '@/components/DemoCases';
import Chatbot from '@/components/Chatbot';
import UserProfile from '@/components/UserProfile';
import GoogleMapsLoader from '@/components/GoogleMapsLoader';
import FindDoctors from '@/components/FindDoctors';
import DailyAnalytics from '@/components/DailyAnalytics';
import TrendTracker from '@/components/TrendTracker';
import { PatientData, ComprehensiveTriageResponse, submitComprehensiveTriageAssessment, APIError } from '@/lib/api';

export default function Home() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState<'form' | 'results' | 'findDoctors' | 'analytics' | 'trends'>('form');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ComprehensiveTriageResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [demoData, setDemoData] = useState<Partial<PatientData> | null>(null);
  const [showChatbot, setShowChatbot] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false);
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  useEffect(() => {
    // Check for URL parameter to show find doctors
    const findDoctorsParam = searchParams?.get('findDoctors');
    if (findDoctorsParam === 'true') {
      setCurrentStep('findDoctors');
    }

    // Check if user profile exists
    const savedProfile = localStorage.getItem('userProfile');
    const profileSkipped = localStorage.getItem('profileSkipped');
    const disclaimerAck = localStorage.getItem('disclaimerAccepted');
    
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    } else if (!profileSkipped) {
      setShowProfileSetup(true);
    }
    
    if (disclaimerAck === 'true') {
      setDisclaimerAccepted(true);
    }
  }, [searchParams]);

  // Temporarily bypass Firebase auth to test core functionality
  const user = { uid: "demo-user", email: "demo@example.com", displayName: "Demo User" };
  const logout = () => console.log("Demo logout");
  const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Get user location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          console.log('Location obtained:', position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.warn('Location access denied or failed:', error.message);
          setLocationError('Location access not available - continuing without location context');
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    } else {
      setLocationError('Geolocation not supported by this browser');
    }
  }, []);

  const handleFormSubmit = async (patientData: PatientData, photo?: File) => {
    setLoading(true);
    setError(null);

    try {
      console.log('Using comprehensive assessment with location context');
      const assessment = await submitComprehensiveTriageAssessment(
        patientData, 
        photo, 
        userLocation || undefined
      );
      setResults(assessment);
      
      // Save assessment to history for trend tracking
      saveAssessmentToHistory(patientData, assessment);
      
      setCurrentStep("results");
    } catch (err) {
      if (err instanceof APIError) {
        setError(`Assessment failed: ${err.message}`);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
      console.error("Triage assessment error:", err);
    } finally {
      setLoading(false);
    }
  };

  const saveAssessmentToHistory = (patientData: PatientData, assessment: ComprehensiveTriageResponse) => {
    try {
      const history = JSON.parse(localStorage.getItem('assessmentHistory') || '[]');
      const newEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        patientData,
        assessment: {
          severity: assessment.severity,
          diagnosisSuggestions: assessment.diagnosis_suggestions,
          redFlags: assessment.red_flags
        }
      };
      history.unshift(newEntry);
      // Keep only last 20 assessments
      localStorage.setItem('assessmentHistory', JSON.stringify(history.slice(0, 20)));
    } catch (e) {
      console.error('Error saving assessment history:', e);
    }
  };

  const handleStartNewAssessment = () => {
    setCurrentStep("form");
    setResults(null);
    setError(null);
    setDemoData(null);
    setShowChatbot(false);
  };

  const handleShowChatbot = () => {
    setShowChatbot(true);
  };

  const handleSelectDemoCase = (data: PatientData) => {
    setDemoData(data);
    setError(null);
  };

  const handleProfileComplete = (profile: any) => {
    setShowProfileSetup(false);
  };

  const handleProfileSkip = () => {
    setShowProfileSetup(false);
  };

  const handleAcceptDisclaimer = () => {
    setDisclaimerAccepted(true);
    localStorage.setItem('disclaimerAccepted', 'true');
  };

  return (
    <GoogleMapsLoader>
      {(loaded) => {
        setGoogleMapsLoaded(loaded);
        return (
          <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="container mx-auto px-4 py-8">
              {/* Header */}
              <header className="text-center mb-8">
                {/* User Info and Logout */}
                <div className="flex justify-end mb-4">
                  <div className="flex items-center space-x-4">
                    {(userProfile || user?.displayName) && (
                      <div className="flex items-center space-x-2 bg-white/80 px-4 py-2 rounded-lg shadow-sm">
                        <span className="text-sm text-gray-600">Welcome,</span>
                        <span className="text-sm font-semibold text-blue-900">
                          {userProfile?.name ||
                            user?.displayName ||
                            user?.email?.split("@")[0] ||
                            "User"}
                        </span>
                      </div>
                    )}
                    <button
                      onClick={logout}
                      className="text-sm text-gray-600 hover:text-gray-800 px-4 py-2 rounded-md hover:bg-white/50 transition-colors flex items-center space-x-2"
                    >
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-blue-900 mb-4">
                  Pediatric Fever Triage System
                </h1>
                <p className="text-lg text-blue-700 max-w-2xl mx-auto leading-relaxed">
                  AI-powered fever assessment designed for children and families. 
                  Get guidance on when to seek care based on symptoms and age-appropriate protocols.
                </p>

                {/* Navigation */}
                <div className="flex justify-center flex-wrap gap-2 mt-6">
                  <button
                    onClick={() => setCurrentStep("form")}
                    className={`px-4 py-2 rounded-md font-medium transition-colors ${
                      currentStep === "form"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-blue-600 border border-blue-600 hover:bg-blue-50"
                    }`}
                  >
                    Assessment
                  </button>
                  <button
                    onClick={() => setCurrentStep('trends')}
                    className={`px-4 py-2 rounded-md font-medium transition-colors ${
                      currentStep === 'trends'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    Symptom History
                  </button>
                  <button
                    onClick={() => setCurrentStep('findDoctors')}
                    className={`px-4 py-2 rounded-md font-medium transition-colors ${
                      currentStep === 'findDoctors'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    Find Doctors
                  </button>
                  <button
                    onClick={() => setCurrentStep('analytics')}
                    className={`px-4 py-2 rounded-md font-medium transition-colors ${
                      currentStep === 'analytics'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    Daily Analytics
                  </button>
                  {results && (
                    <button
                      onClick={() => setCurrentStep("results")}
                      className={`px-4 py-2 rounded-md font-medium transition-colors ${
                        currentStep === "results"
                          ? "bg-blue-600 text-white"
                          : "bg-white text-blue-600 border border-blue-600 hover:bg-blue-50"
                      }`}
                    >
                      Results
                    </button>
                  )}
                </div>
              </header>

              {/* STRONG MEDICAL DISCLAIMER - Always visible */}
              <div className="bg-amber-50 border-2 border-amber-400 p-6 rounded-lg shadow-md mb-8 max-w-4xl mx-auto">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-amber-800 mb-2">
                      Important Medical Disclaimer
                    </h3>
                    <div className="text-amber-900 text-sm leading-relaxed space-y-2">
                      <p>
                        <strong>This tool provides TRIAGE GUIDANCE ONLY and is NOT a substitute for professional medical diagnosis, advice, or treatment.</strong>
                      </p>
                      <p>
                        The AI assessment is designed to help you understand the urgency of symptoms and when to seek medical care. 
                        It does not diagnose conditions or recommend specific treatments.
                      </p>
                      <p className="font-semibold">
                        Always consult a qualified healthcare provider for medical concerns, especially for:
                      </p>
                      <ul className="list-disc list-inside ml-2">
                        <li>Infants under 3 months with any fever</li>
                        <li>High fevers (above 104 degrees F / 40 degrees C)</li>
                        <li>Difficulty breathing, seizures, or severe lethargy</li>
                        <li>Symptoms lasting more than 3 days</li>
                        <li>Any situation where you feel your child needs immediate medical attention</li>
                      </ul>
                      <p className="mt-2 font-semibold text-red-700">
                        In case of emergency, call your local emergency services (911 in the US) immediately.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="max-w-6xl mx-auto">
                {currentStep === "form" ? (
                  <div className="bg-white rounded-lg shadow-lg p-8">
                    {/* Demo Cases */}
                    <DemoCases
                      onSelectCase={handleSelectDemoCase}
                      disabled={loading}
                    />

                    {/* Error Display */}
                    {error && (
                      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md mb-6">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm text-red-700">{error}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Symptom Form */}
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                        Patient Assessment Form
                      </h2>
                      <SymptomForm
                        onSubmit={handleFormSubmit}
                        loading={loading}
                        initialData={demoData || undefined}
                      />
                    </div>
                  </div>
                ) : currentStep === 'findDoctors' ? (
                  <FindDoctors googleMapsLoaded={loaded} />
                ) : currentStep === 'analytics' ? (
                  <DailyAnalytics googleMapsLoaded={loaded} />
                ) : currentStep === 'trends' ? (
                  <TrendTracker />
                ) : (
                  <div className="bg-white rounded-lg shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                      AI Triage Assessment Results
                    </h2>
                    {results && (
                      <div>
                        <ResultsDisplay
                          results={results}
                          onStartNewAssessment={handleStartNewAssessment}
                        />

                        {/* Post-Assessment Actions */}
                        <div className="mt-8 text-center space-x-4">
                          <button
                            onClick={handleShowChatbot}
                            className="bg-green-600 text-white px-4 py-2 rounded-md font-medium hover:bg-green-700 transition-colors"
                          >
                            Ask Follow-up Questions
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Chatbot */}
              {showChatbot && (
                <Chatbot
                  assessmentContext={
                    results
                      ? `Recent assessment: ${
                          results.severity
                        } severity - ${results.recommended_action.slice(0, 100)}...`
                      : undefined
                  }
                  onClose={() => setShowChatbot(false)}
                />
              )}

              {/* User Profile Setup */}
              {showProfileSetup && (
                <UserProfile
                  onProfileComplete={handleProfileComplete}
                  onSkip={handleProfileSkip}
                />
              )}

              {/* Footer */}
              <footer className="text-center mt-12 text-gray-600">
                <div className="max-w-2xl mx-auto">
                  <p className="text-sm mb-4">
                    Powered by AI - Built for healthcare guidance and educational use
                  </p>
                  <div className="flex justify-center flex-wrap gap-4 text-xs">
                    <span>Evidence-based protocols</span>
                    <span>|</span>
                    <span>Pediatric-focused</span>
                    <span>|</span>
                    <span>Safety-first approach</span>
                    <span>|</span>
                    <span>Temperature tracking</span>
                    <span>|</span>
                    <span>Trend analysis</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    This system follows WHO IMCI and AAP pediatric triage guidelines.
                    Not intended for use in medical emergencies.
                  </p>
                </div>
              </footer>
            </div>
          </div>
        );
      }}
    </GoogleMapsLoader>
  );
}
