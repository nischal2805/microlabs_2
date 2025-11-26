'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { PatientData, transcribeAudio } from '@/lib/api';
import PhotoUpload from './PhotoUpload';

interface SymptomFormProps {
  onSubmit: (data: PatientData, photo?: File) => void;
  loading?: boolean;
  initialData?: Partial<PatientData>;
}

interface SymptomItem {
  id: string;
  label: string;
  category: string;
}

const SYMPTOM_CATEGORIES = [
  { id: 'pain', label: 'Pain and Aches', color: 'red' },
  { id: 'respiratory', label: 'Breathing and Nose', color: 'blue' },
  { id: 'digestive', label: 'Stomach Problems', color: 'green' },
  { id: 'general', label: 'Other Symptoms', color: 'yellow' },
  { id: 'behavioral', label: 'Behavior Changes', color: 'purple' }
];

// Simplified symptom language for parents
const AVAILABLE_SYMPTOMS: SymptomItem[] = [
  // Pain and Aches
  { id: 'body_pain', label: 'Body pain or aching all over', category: 'pain' },
  { id: 'headache', label: 'Headache', category: 'pain' },
  { id: 'stomach_pain', label: 'Stomach or tummy pain', category: 'pain' },
  { id: 'ear_pain', label: 'Ear pain', category: 'pain' },
  { id: 'sore_throat', label: 'Sore throat or pain when swallowing', category: 'pain' },
  { id: 'chest_pain', label: 'Chest pain or discomfort', category: 'pain' },
  
  // Breathing and Nose
  { id: 'cough', label: 'Coughing', category: 'respiratory' },
  { id: 'runny_nose', label: 'Runny or stuffy nose', category: 'respiratory' },
  { id: 'difficulty_breathing', label: 'Trouble breathing or fast breathing', category: 'respiratory' },
  { id: 'wheezing', label: 'Wheezing or whistling sound when breathing', category: 'respiratory' },
  
  // Stomach Problems
  { id: 'vomiting', label: 'Throwing up or vomiting', category: 'digestive' },
  { id: 'nausea', label: 'Feeling sick to stomach', category: 'digestive' },
  { id: 'diarrhea', label: 'Loose or watery poop', category: 'digestive' },
  { id: 'loss_of_appetite', label: 'Not wanting to eat or drink', category: 'digestive' },
  
  // Other Symptoms
  { id: 'chills', label: 'Feeling cold or having chills', category: 'general' },
  { id: 'shivering', label: 'Shivering or shaking', category: 'general' },
  { id: 'weakness', label: 'Feeling weak or very tired', category: 'general' },
  { id: 'rash', label: 'Rash or spots on skin', category: 'general' },
  { id: 'sweating', label: 'Sweating a lot', category: 'general' },
  
  // Behavior Changes - important for children
  { id: 'not_playing', label: 'Not playing or moving around like usual', category: 'behavioral' },
  { id: 'crying_more', label: 'Crying more than usual', category: 'behavioral' },
  { id: 'drowsiness', label: 'Very sleepy or hard to wake up', category: 'behavioral' },
  { id: 'restlessness', label: 'Cannot sit still or very restless', category: 'behavioral' },
  { id: 'irritability', label: 'Cranky or gets upset easily', category: 'behavioral' },
  { id: 'clingy', label: 'Extra clingy or wants to be held', category: 'behavioral' },
  { id: 'confusion', label: 'Seems confused or not making sense', category: 'behavioral' },
  { id: 'inconsolable', label: 'Cannot be comforted or calmed down', category: 'behavioral' }
];

// Red flag symptoms that should trigger warnings
const RED_FLAG_SYMPTOM_IDS = ['difficulty_breathing', 'confusion', 'drowsiness', 'inconsolable', 'chest_pain'];

export default function SymptomForm({ onSubmit, loading = false, initialData }: SymptomFormProps) {
  const [formData, setFormData] = useState<PatientData>({
    temperature: initialData?.temperature || 0,
    duration_hours: initialData?.duration_hours || 0,
    age: initialData?.age || 0,
    symptoms: initialData?.symptoms || [],
    medical_history: initialData?.medical_history || ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [capturedPhoto, setCapturedPhoto] = useState<File | null>(null);
  const [parentExplanation, setParentExplanation] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [symptomSearch, setSymptomSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState<boolean>(true);
  const [hasRedFlags, setHasRedFlags] = useState<boolean>(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Check for red flags when symptoms change
  useEffect(() => {
    const selectedRedFlags = formData.symptoms.filter(s => RED_FLAG_SYMPTOM_IDS.includes(s));
    setHasRedFlags(selectedRedFlags.length > 0);
  }, [formData.symptoms]);

  // Filter symptoms based on search and category
  const filteredSymptoms = useMemo(() => {
    return AVAILABLE_SYMPTOMS.filter(symptom => {
      const matchesSearch = symptom.label.toLowerCase().includes(symptomSearch.toLowerCase());
      const matchesCategory = !selectedCategory || symptom.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [symptomSearch, selectedCategory]);

  // Group symptoms by category
  const groupedSymptoms = useMemo(() => {
    const groups: Record<string, SymptomItem[]> = {};
    filteredSymptoms.forEach(symptom => {
      if (!groups[symptom.category]) {
        groups[symptom.category] = [];
      }
      groups[symptom.category].push(symptom);
    });
    return groups;
  }, [filteredSymptoms]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());
        await handleTranscription(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check your permissions or type your description instead.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscription = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    try {
      const result = await transcribeAudio(audioBlob);
      setParentExplanation(prev => prev + (prev ? ' ' : '') + result.text);
    } catch (error) {
      console.error('Transcription error:', error);
      alert('Could not transcribe audio. Please try typing instead.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.temperature || formData.temperature < 95 || formData.temperature > 110) {
      newErrors.temperature = 'Please enter a temperature between 95 and 110 degrees Fahrenheit';
    }

    if (!formData.duration_hours || formData.duration_hours < 1 || formData.duration_hours > 720) {
      newErrors.duration_hours = 'Please enter how many hours the fever has lasted (1-720)';
    }

    if (!formData.age || formData.age < 0 || formData.age > 12) {
      newErrors.age = 'This tool is designed for children 0-12 years old';
    }

    if (formData.symptoms.length === 0) {
      newErrors.symptoms = 'Please select at least one symptom your child is experiencing';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const enhancedData: PatientData = {
        ...formData,
        parent_explanation: parentExplanation,
        medical_history: formData.medical_history || ''
      };
      onSubmit(enhancedData, capturedPhoto || undefined);
    }
  };

  const toggleSymptom = (symptomId: string) => {
    const currentSymptoms = formData.symptoms;
    
    if (currentSymptoms.includes(symptomId)) {
      setFormData({
        ...formData,
        symptoms: currentSymptoms.filter(s => s !== symptomId)
      });
    } else {
      setFormData({
        ...formData,
        symptoms: [...currentSymptoms, symptomId]
      });
    }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({
        temperature: initialData.temperature || 0,
        duration_hours: initialData.duration_hours || 0,
        age: initialData.age || 0,
        symptoms: initialData.symptoms || [],
        medical_history: initialData.medical_history || ''
      });
    }
  }, [initialData]);

  const getCategoryStyles = (categoryId: string) => {
    const styles: Record<string, { bg: string; border: string; text: string; selectedBg: string }> = {
      pain: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', selectedBg: 'bg-red-100' },
      respiratory: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', selectedBg: 'bg-blue-100' },
      digestive: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', selectedBg: 'bg-green-100' },
      general: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', selectedBg: 'bg-yellow-100' },
      behavioral: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-800', selectedBg: 'bg-purple-100' }
    };
    return styles[categoryId] || styles.general;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Medical Disclaimer Banner */}
      {showDisclaimer && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-lg p-4 relative">
          <button
            type="button"
            onClick={() => setShowDisclaimer(false)}
            className="absolute top-2 right-2 text-amber-600 hover:text-amber-800 text-lg font-bold"
            aria-label="Dismiss disclaimer"
          >
            X
          </button>
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center text-white font-bold">
              !
            </div>
            <div>
              <h4 className="font-bold text-amber-800 mb-1">Important Medical Disclaimer</h4>
              <p className="text-sm text-amber-700">
                This tool provides <strong>guidance only</strong> to help you decide if and when to seek medical care. 
                It does <strong>NOT</strong> provide medical diagnosis or treatment recommendations. 
                Always consult a qualified healthcare provider for medical concerns. 
                <strong> In an emergency, call emergency services immediately.</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Red Flag Warning */}
      {hasRedFlags && (
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold">
              !
            </div>
            <div>
              <h4 className="font-bold text-red-800 mb-1">Warning: Concerning Symptoms Selected</h4>
              <p className="text-sm text-red-700">
                You have selected symptoms that may require urgent medical attention. 
                If your child is having difficulty breathing, is unresponsive, or showing signs of severe illness, 
                please seek emergency care immediately.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-1">
          Child Fever Assessment (Ages 0-12)
        </h3>
        <p className="text-sm text-blue-700">
          Tell us about your child's symptoms to get guidance on what to do next
        </p>
      </div>

      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Temperature */}
        <div>
          <label htmlFor="temperature" className="block text-sm font-medium text-gray-700 mb-2">
            Temperature (Fahrenheit)
          </label>
          <input
            type="number"
            id="temperature"
            step="0.1"
            min="95"
            max="110"
            placeholder="e.g., 101.5"
            value={formData.temperature || ''}
            onChange={(e) => setFormData({ ...formData, temperature: e.target.value ? parseFloat(e.target.value) : 0 })}
            className={`w-full px-3 py-3 border-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg
              ${errors.temperature ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
            disabled={loading}
          />
          {errors.temperature && <p className="mt-1 text-sm text-red-600">{errors.temperature}</p>}
        </div>

        {/* Duration */}
        <div>
          <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
            Fever Duration (hours)
          </label>
          <input
            type="number"
            id="duration"
            min="1"
            max="720"
            placeholder="e.g., 24"
            value={formData.duration_hours || ''}
            onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value ? parseInt(e.target.value) : 0 })}
            className={`w-full px-3 py-3 border-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg
              ${errors.duration_hours ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
            disabled={loading}
          />
          {errors.duration_hours && <p className="mt-1 text-sm text-red-600">{errors.duration_hours}</p>}
        </div>

        {/* Age */}
        <div>
          <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-2">
            Child's Age (years)
          </label>
          <input
            type="number"
            id="age"
            min="0"
            max="12"
            placeholder="e.g., 5"
            value={formData.age || ''}
            onChange={(e) => setFormData({ ...formData, age: e.target.value ? parseInt(e.target.value) : 0 })}
            className={`w-full px-3 py-3 border-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg
              ${errors.age ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
            disabled={loading}
          />
          {errors.age && <p className="mt-1 text-sm text-red-600">{errors.age}</p>}
        </div>
      </div>

      {/* Symptoms Selection */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <label className="block text-sm font-medium text-gray-700">
            What symptoms does your child have? 
            <span className="ml-2 text-blue-600 font-semibold">({formData.symptoms.length} selected)</span>
          </label>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search symptoms... (e.g., 'cough', 'pain', 'tired')"
            value={symptomSearch}
            onChange={(e) => setSymptomSearch(e.target.value)}
            className="w-full px-4 py-3 pl-10 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            disabled={loading}
          />
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          {symptomSearch && (
            <button
              type="button"
              onClick={() => setSymptomSearch('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              X
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
              !selectedCategory 
                ? 'bg-gray-800 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All
          </button>
          {SYMPTOM_CATEGORIES.map(cat => {
            const styles = getCategoryStyles(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-all border ${
                  selectedCategory === cat.id 
                    ? `${styles.selectedBg} ${styles.border} ${styles.text} ring-2 ring-offset-1 ring-gray-400` 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-gray-200'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Symptoms Grid */}
        <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
          {Object.entries(groupedSymptoms).map(([categoryId, symptoms]) => {
            const category = SYMPTOM_CATEGORIES.find(c => c.id === categoryId);
            const styles = getCategoryStyles(categoryId);
            return (
              <div key={categoryId}>
                <h4 className={`text-sm font-semibold mb-2 px-2 py-1 rounded ${styles.bg} ${styles.border} ${styles.text} border`}>
                  {category?.label || categoryId}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {symptoms.map((symptom) => {
                    const isSelected = formData.symptoms.includes(symptom.id);
                    const isRedFlag = RED_FLAG_SYMPTOM_IDS.includes(symptom.id);
                    return (
                      <button
                        key={symptom.id}
                        type="button"
                        onClick={() => toggleSymptom(symptom.id)}
                        disabled={loading}
                        className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 text-left
                          disabled:opacity-50 disabled:cursor-not-allowed border-2
                          ${isSelected 
                            ? 'bg-blue-500 text-white border-blue-600 shadow-md' 
                            : isRedFlag
                            ? 'bg-white text-gray-700 border-red-300 hover:bg-red-50 hover:border-red-400'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                          }`}
                      >
                        <span className="flex items-center gap-2">
                          {isSelected && <span className="font-bold">+</span>}
                          {isRedFlag && !isSelected && <span className="text-red-500 font-bold">!</span>}
                          {symptom.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
          
          {filteredSymptoms.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>No symptoms match your search.</p>
              <button
                type="button"
                onClick={() => { setSymptomSearch(''); setSelectedCategory(null); }}
                className="text-blue-600 hover:underline mt-2"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {errors.symptoms && <p className="mt-3 text-sm text-red-600">{errors.symptoms}</p>}

        {/* Selected Symptoms Summary */}
        {formData.symptoms.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm font-medium text-blue-800 mb-2">Selected symptoms:</p>
            <div className="flex flex-wrap gap-2">
              {formData.symptoms.map(symptomId => {
                const symptom = AVAILABLE_SYMPTOMS.find(s => s.id === symptomId);
                const isRedFlag = RED_FLAG_SYMPTOM_IDS.includes(symptomId);
                return (
                  <span 
                    key={symptomId}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs
                      ${isRedFlag ? 'bg-red-100 text-red-800 border border-red-300' : 'bg-blue-100 text-blue-800'}`}
                  >
                    {symptom?.label || symptomId}
                    <button
                      type="button"
                      onClick={() => toggleSymptom(symptomId)}
                      className="hover:text-blue-600 font-bold"
                    >
                      x
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Voice Input */}
      <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Tell Us More About Your Child (Optional)
            </label>
            <p className="text-xs text-gray-600 mt-1">
              Type or use voice to describe what you have noticed. English only for voice input.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleRecording}
            disabled={loading || isTranscribing}
            className={`px-4 py-2 rounded-full font-medium text-white transition-all duration-200 flex items-center gap-2
              ${isRecording 
                ? 'bg-red-500 hover:bg-red-600' 
                : isTranscribing
                ? 'bg-gray-400 cursor-wait'
                : 'bg-blue-500 hover:bg-blue-600'
              }
              disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isRecording ? (
              <>
                <span className="inline-block w-3 h-3 bg-white rounded-full animate-pulse"></span>
                Stop
              </>
            ) : isTranscribing ? (
              <>
                <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                Processing...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
                Record
              </>
            )}
          </button>
        </div>
        
        <textarea
          value={parentExplanation}
          onChange={(e) => setParentExplanation(e.target.value)}
          placeholder="Examples: 'My child woke up last night crying and felt very hot. She did not want breakfast this morning and has been lying on the couch all day. She usually loves playing but today she just wants to sleep...'"
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          disabled={loading}
        />
        
        {isRecording && (
          <div className="mt-2 flex items-center gap-2 text-red-600">
            <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            <span className="text-sm font-medium">Listening... Speak clearly in English</span>
          </div>
        )}
      </div>

      {/* Medical History */}
      <div>
        <label htmlFor="medical_history" className="block text-sm font-medium text-gray-700 mb-2">
          Known Health Conditions (Optional)
        </label>
        <textarea
          id="medical_history"
          rows={2}
          value={formData.medical_history}
          onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
          placeholder="Any allergies, ongoing health issues, medications, or recent vaccinations..."
          className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        />
      </div>

      {/* Photo Upload */}
      <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">
          Child's Photo (Optional but Helpful)
        </h4>
        <p className="text-xs text-gray-600 mb-3">
          A clear photo of your child's face can help our AI look for signs of dehydration, 
          tiredness, and other indicators that may not be obvious from symptoms alone.
        </p>
        <PhotoUpload 
          onAnalysisComplete={(analysis) => {
            console.log('Photo analysis completed:', analysis);
          }}
          onPhotoCapture={(photo) => {
            setCapturedPhoto(photo);
          }}
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className={`w-full py-4 px-4 rounded-xl font-semibold text-white text-lg transition-all duration-200 shadow-lg
          ${loading 
            ? 'bg-gray-400 cursor-not-allowed' 
            : hasRedFlags
            ? 'bg-red-600 hover:bg-red-700 hover:shadow-xl'
            : 'bg-blue-600 hover:bg-blue-700 hover:shadow-xl'
          }`}
      >
        {loading ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
            Analyzing Symptoms...
          </div>
        ) : (
          'Get Guidance on Next Steps'
        )}
      </button>
      
      {/* Bottom Disclaimer */}
      <div className="text-center space-y-2">
        <p className="text-xs text-gray-500">
          This is NOT a medical diagnosis. Always consult a doctor for medical advice.
        </p>
        <p className="text-xs text-red-600 font-medium">
          For emergencies (trouble breathing, seizures, unresponsive child), call emergency services immediately.
        </p>
      </div>
    </form>
  );
}
