'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { PatientData } from '@/lib/api';
import { 
  PediatricTriageService, 
  PediatricTriageResult 
} from '@/lib/pediatricTriageService';
import PhotoUpload from './PhotoUpload';

interface SymptomFormProps {
  onSubmit: (data: PatientData, photo?: File) => void;
  loading?: boolean;
  initialData?: Partial<PatientData>;
}

// Simplified symptom language for parents (based on pediatric guidelines)
const AVAILABLE_SYMPTOMS = [
  // General symptoms - Simple language
  { name: 'Headache', simple: 'Head hurts', category: 'General' },
  { name: 'Body Aches', simple: 'Body or muscle pain', category: 'General' },
  { name: 'Fatigue', simple: 'Very tired, no energy', category: 'General' },
  { name: 'Chills', simple: 'Feeling cold, shivering', category: 'General' },
  { name: 'Night Sweats', simple: 'Sweating at night', category: 'General' },
  { name: 'Weakness', simple: 'Feeling weak', category: 'General' },
  
  // Behavior changes (important for pediatric)
  { name: 'Lethargy', simple: 'Very sleepy, hard to wake', category: 'Behavior', isRedFlag: false },
  { name: 'Irritability', simple: 'Very cranky or fussy', category: 'Behavior' },
  { name: 'Confusion', simple: 'Acting confused or strange', category: 'Emergency', isRedFlag: true },
  { name: 'Not Playing', simple: 'Not wanting to play', category: 'Behavior' },
  { name: 'Inconsolable Crying', simple: 'Cannot stop crying', category: 'Behavior', isRedFlag: false },
  
  // Breathing symptoms
  { name: 'Cough', simple: 'Coughing', category: 'Breathing' },
  { name: 'Sore Throat', simple: 'Throat hurts', category: 'Breathing' },
  { name: 'Difficulty Breathing', simple: 'Trouble breathing', category: 'Emergency', isRedFlag: true },
  { name: 'Rapid Breathing', simple: 'Breathing fast', category: 'Breathing' },
  { name: 'Chest Pain', simple: 'Chest hurts', category: 'Breathing' },
  { name: 'Productive Cough', simple: 'Coughing up mucus', category: 'Breathing' },
  { name: 'Wheezing', simple: 'Whistling sound when breathing', category: 'Breathing' },
  { name: 'Runny Nose', simple: 'Runny or stuffy nose', category: 'Breathing' },
  
  // Stomach symptoms  
  { name: 'Nausea', simple: 'Feeling sick to stomach', category: 'Stomach' },
  { name: 'Vomiting', simple: 'Throwing up', category: 'Stomach' },
  { name: 'Diarrhea', simple: 'Loose or watery stools', category: 'Stomach' },
  { name: 'Stomach Pain', simple: 'Tummy hurts', category: 'Stomach' },
  { name: 'Abdominal Pain', simple: 'Belly pain', category: 'Stomach' },
  { name: 'Loss of Appetite', simple: 'Not hungry, will not eat', category: 'Stomach' },
  
  // Dehydration signs (critical for children)
  { name: 'Dehydration Signs', simple: 'Signs of not enough fluids', category: 'Dehydration' },
  { name: 'Dry Mouth', simple: 'Dry lips or mouth', category: 'Dehydration' },
  { name: 'Reduced Urination', simple: 'Not peeing much', category: 'Dehydration' },
  { name: 'No Tears', simple: 'No tears when crying', category: 'Dehydration' },
  { name: 'Sunken Eyes', simple: 'Eyes look sunken', category: 'Dehydration' },
  
  // Skin symptoms
  { name: 'Skin Rash', simple: 'Rash or spots on skin', category: 'Skin' },
  { name: 'Itchy Blisters', simple: 'Itchy bumps or blisters', category: 'Skin' },
  { name: 'Easy Bruising', simple: 'Bruises easily', category: 'Skin' },
  { name: 'Flushed Skin', simple: 'Red or flushed face', category: 'Skin' },
  { name: 'Pale Skin', simple: 'Looking pale or washed out', category: 'Skin' },
  
  // Pain symptoms
  { name: 'Ear Pain', simple: 'Ear hurts', category: 'Pain' },
  { name: 'Severe Joint Pain', simple: 'Joints hurt badly', category: 'Pain' },
  { name: 'Muscle Pain', simple: 'Muscles hurt', category: 'Pain' },
  { name: 'Stiff Neck', simple: 'Neck is stiff or hurts', category: 'Emergency', isRedFlag: true },
  
  // Serious warning signs (Red Flags)
  { name: 'Seizure', simple: 'Seizure or fit', category: 'Emergency', isRedFlag: true },
  { name: 'Persistent Vomiting', simple: 'Cannot keep anything down', category: 'Emergency', isRedFlag: true },
  { name: 'Blue Lips', simple: 'Lips or skin turning blue', category: 'Emergency', isRedFlag: true },
  { name: 'Rapid Heartbeat', simple: 'Heart beating very fast', category: 'Emergency', isRedFlag: true },
  { name: 'Low Blood Pressure', simple: 'Feeling faint or dizzy', category: 'Emergency', isRedFlag: true },
  
  // Disease-specific symptoms
  { name: 'Dizziness', simple: 'Feeling dizzy', category: 'General' },
  { name: 'Shivering Episodes', simple: 'Shaking or shivering episodes', category: 'General' },
  { name: 'Sweating After Fever', simple: 'Sweating after fever breaks', category: 'General' },
  { name: 'Cyclical Fever Pattern', simple: 'Fever comes and goes', category: 'General' },
  { name: 'Gradually Rising Fever', simple: 'Fever getting higher over time', category: 'General' },
  { name: 'Heavy Sweating', simple: 'Sweating a lot', category: 'General' },
  { name: 'Heat Exhaustion', simple: 'Overheated, heat-related symptoms', category: 'General' },
];

const FOOD_OPTIONS = [
  { name: 'No appetite', simple: 'Not eating' },
  { name: 'Normal appetite', simple: 'Eating normally' },
  { name: 'Ate street food', simple: 'Ate outside/street food' },
  { name: 'Drank tap water', simple: 'Drank tap/unfiltered water' },
  { name: 'Ate outside food', simple: 'Ate restaurant food' },
  { name: 'Only liquids', simple: 'Only drinking fluids' },
  { name: 'Skipped meals', simple: 'Missed meals' },
  { name: 'Ate raw food', simple: 'Ate raw/uncooked food' },
];

const SYMPTOM_CATEGORIES = ['All', 'General', 'Behavior', 'Breathing', 'Stomach', 'Dehydration', 'Skin', 'Pain', 'Emergency'];

export default function SymptomForm({ onSubmit, loading = false, initialData }: SymptomFormProps) {
  const [formData, setFormData] = useState<PatientData>({
    temperature: initialData?.temperature || 0,
    duration_hours: initialData?.duration_hours || 0,
    age: initialData?.age || 0,
    symptoms: initialData?.symptoms || [],
    medical_history: initialData?.medical_history || ''
  });

  const [foodHistory, setFoodHistory] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [capturedPhoto, setCapturedPhoto] = useState<File | null>(null);
  
  // Symptom search
  const [symptomSearch, setSymptomSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Voice input
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const recognitionRef = useRef<any>(null);
  
  // Pediatric assessment
  const [pediatricAssessment, setPediatricAssessment] = useState<PediatricTriageResult | null>(null);
  const [parentConcernLevel, setParentConcernLevel] = useState<'mild' | 'moderate' | 'high' | 'very_high'>('mild');
  
  // Age input in months for infants
  const [ageUnit, setAgeUnit] = useState<'years' | 'months'>('years');
  const [ageInMonths, setAgeInMonths] = useState<number>(0);

  // Check for voice input support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setVoiceSupported(true);
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';
        
        recognitionRef.current.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          setAdditionalInfo(prev => prev + ' ' + transcript);
        };
        
        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
        };
        
        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  // Perform pediatric assessment when relevant data changes
  useEffect(() => {
    const ageInYears = ageUnit === 'months' ? ageInMonths / 12 : formData.age;
    
    if (ageInYears > 0 && ageInYears < 12 && formData.symptoms.length > 0) {
      const assessment = PediatricTriageService.assessPediatricPatient({
        age: ageInYears,
        temperature: formData.temperature,
        durationHours: formData.duration_hours,
        symptoms: formData.symptoms,
        parentConcernLevel,
        additionalInfo
      });
      setPediatricAssessment(assessment);
    } else {
      setPediatricAssessment(null);
    }
  }, [formData.age, formData.symptoms, formData.temperature, formData.duration_hours, parentConcernLevel, ageUnit, ageInMonths, additionalInfo]);

  const toggleVoiceInput = useCallback(() => {
    if (!recognitionRef.current) return;
    
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error('Failed to start speech recognition:', error);
      }
    }
  }, [isListening]);

  const toggleFoodHistory = (food: string) => {
    if (foodHistory.includes(food)) {
      setFoodHistory(foodHistory.filter(f => f !== food));
    } else {
      setFoodHistory([...foodHistory, food]);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const ageInYears = ageUnit === 'months' ? ageInMonths / 12 : formData.age;

    if (!formData.temperature || formData.temperature < 95 || formData.temperature > 110) {
      newErrors.temperature = 'Temperature must be between 95 and 110 degrees F';
    }

    if (!formData.duration_hours || formData.duration_hours < 1 || formData.duration_hours > 720) {
      newErrors.duration_hours = 'Duration must be between 1 and 720 hours';
    }

    if (ageUnit === 'years' && (!formData.age || formData.age < 0 || formData.age > 120)) {
      newErrors.age = 'Age must be between 0 and 120 years';
    }

    if (ageUnit === 'months' && (ageInMonths < 0 || ageInMonths > 24)) {
      newErrors.age = 'Age must be between 0 and 24 months';
    }

    if (formData.symptoms.length === 0) {
      newErrors.symptoms = 'Please select at least one symptom';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const ageInYears = ageUnit === 'months' ? ageInMonths / 12 : formData.age;
      
      // Build comprehensive medical history including all inputs
      let fullMedicalHistory = formData.medical_history || '';
      
      if (foodHistory.length > 0) {
        fullMedicalHistory += `\n\nFood/Diet History: ${foodHistory.join(', ')}`;
      }
      
      if (additionalInfo.trim()) {
        fullMedicalHistory += `\n\nAdditional Information from Parent/Caregiver: ${additionalInfo.trim()}`;
      }
      
      if (parentConcernLevel) {
        fullMedicalHistory += `\n\nParent Concern Level: ${parentConcernLevel}`;
      }
      
      if (ageInYears < 12) {
        fullMedicalHistory += `\n\nPediatric Patient: Yes (Age Group: ${PediatricTriageService.getAgeGroupLabel(ageInYears)})`;
      }
      
      const enhancedData = {
        ...formData,
        age: ageInYears,
        medical_history: fullMedicalHistory
      };
      
      onSubmit(enhancedData, capturedPhoto || undefined);
    }
  };

  const toggleSymptom = (symptom: string) => {
    const currentSymptoms = formData.symptoms;
    const symptomLower = symptom.toLowerCase();
    
    if (currentSymptoms.includes(symptomLower)) {
      setFormData({
        ...formData,
        symptoms: currentSymptoms.filter(s => s !== symptomLower)
      });
    } else {
      setFormData({
        ...formData,
        symptoms: [...currentSymptoms, symptomLower]
      });
    }
  };

  // Filter symptoms based on search and category
  const filteredSymptoms = AVAILABLE_SYMPTOMS.filter(symptom => {
    const matchesSearch = symptomSearch === '' || 
      symptom.name.toLowerCase().includes(symptomSearch.toLowerCase()) ||
      symptom.simple.toLowerCase().includes(symptomSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || symptom.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Update form when initialData changes (for demo cases)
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

  const isPediatric = (ageUnit === 'months' ? ageInMonths / 12 : formData.age) < 12 && (ageUnit === 'months' ? ageInMonths : formData.age) > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Pediatric Mode Indicator */}
      {isPediatric && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-md">
          <div className="flex items-start">
            <div>
              <h4 className="font-semibold text-blue-800">Pediatric Assessment Mode</h4>
              <p className="text-sm text-blue-700 mt-1">
                This assessment uses specialized pediatric triage protocols for children under 12 years.
                Age-appropriate thresholds and concerns will be applied.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Age Input with Unit Toggle */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Age
        </label>
        <div className="flex space-x-2">
          <div className="flex-1">
            {ageUnit === 'years' ? (
              <input
                type="number"
                min="0"
                max="120"
                value={formData.age || ''}
                onChange={(e) => setFormData({ ...formData, age: e.target.value ? parseInt(e.target.value) : 0 })}
                className={`
                  w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500
                  ${errors.age ? 'border-red-500' : 'border-gray-300'}
                `}
                placeholder="Age in years"
                disabled={loading}
              />
            ) : (
              <input
                type="number"
                min="0"
                max="24"
                value={ageInMonths || ''}
                onChange={(e) => setAgeInMonths(e.target.value ? parseInt(e.target.value) : 0)}
                className={`
                  w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500
                  ${errors.age ? 'border-red-500' : 'border-gray-300'}
                `}
                placeholder="Age in months"
                disabled={loading}
              />
            )}
          </div>
          <div className="flex bg-gray-100 rounded-md p-1">
            <button
              type="button"
              onClick={() => setAgeUnit('years')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                ageUnit === 'years' ? 'bg-white shadow text-blue-600' : 'text-gray-600'
              }`}
            >
              Years
            </button>
            <button
              type="button"
              onClick={() => setAgeUnit('months')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                ageUnit === 'months' ? 'bg-white shadow text-blue-600' : 'text-gray-600'
              }`}
            >
              Months
            </button>
          </div>
        </div>
        {errors.age && <p className="mt-1 text-sm text-red-600">{errors.age}</p>}
        {ageUnit === 'months' && ageInMonths > 0 && (
          <p className="mt-1 text-xs text-gray-500">
            Equals approximately {(ageInMonths / 12).toFixed(1)} years
          </p>
        )}
      </div>

      {/* Temperature Input */}
      <div>
        <label htmlFor="temperature" className="block text-sm font-medium text-gray-700 mb-2">
          Temperature (degrees F)
        </label>
        <input
          type="number"
          id="temperature"
          step="0.1"
          min="95"
          max="110"
          value={formData.temperature || ''}
          onChange={(e) => setFormData({ ...formData, temperature: e.target.value ? parseFloat(e.target.value) : 0 })}
          className={`
            w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500
            ${errors.temperature ? 'border-red-500' : 'border-gray-300'}
          `}
          placeholder="e.g., 101.5"
          disabled={loading}
        />
        {errors.temperature && <p className="mt-1 text-sm text-red-600">{errors.temperature}</p>}
        {isPediatric && formData.temperature > 0 && (
          <div className="mt-2">
            {formData.temperature >= 100.4 && (ageUnit === 'months' ? ageInMonths < 1 : formData.age < 0.08) && (
              <p className="text-sm text-red-600 font-medium">
                Warning: Any fever in a newborn requires immediate medical evaluation
              </p>
            )}
            {formData.temperature >= 104 && (
              <p className="text-sm text-red-600 font-medium">
                Warning: High fever - seek medical attention
              </p>
            )}
          </div>
        )}
      </div>

      {/* Duration Input */}
      <div>
        <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
          How long has the fever lasted? (hours)
        </label>
        <input
          type="number"
          id="duration"
          min="1"
          max="720"
          value={formData.duration_hours || ''}
          onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value ? parseInt(e.target.value) : 0 })}
          className={`
            w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500
            ${errors.duration_hours ? 'border-red-500' : 'border-gray-300'}
          `}
          placeholder="e.g., 24"
          disabled={loading}
        />
        {errors.duration_hours && <p className="mt-1 text-sm text-red-600">{errors.duration_hours}</p>}
        {formData.duration_hours > 0 && (
          <p className="mt-1 text-xs text-gray-500">
            That is about {Math.floor(formData.duration_hours / 24)} days and {formData.duration_hours % 24} hours
          </p>
        )}
      </div>

      {/* Parent Concern Level (for pediatric patients) */}
      {isPediatric && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            How worried are you about your child?
          </label>
          <p className="text-xs text-gray-500 mb-3">
            Your instinct as a parent is important - please share your level of concern
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { value: 'mild', label: 'Mildly concerned', color: 'green' },
              { value: 'moderate', label: 'Somewhat worried', color: 'yellow' },
              { value: 'high', label: 'Very worried', color: 'orange' },
              { value: 'very_high', label: 'Extremely worried', color: 'red' }
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setParentConcernLevel(option.value as any)}
                className={`
                  px-3 py-2 rounded-md text-sm font-medium transition-all
                  ${parentConcernLevel === option.value 
                    ? option.color === 'green' ? 'bg-green-500 text-white' 
                      : option.color === 'yellow' ? 'bg-yellow-500 text-white'
                      : option.color === 'orange' ? 'bg-orange-500 text-white'
                      : 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Symptom Search and Filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Symptoms ({formData.symptoms.length} selected)
        </label>
        
        {/* Search Bar */}
        <div className="mb-4">
          <div className="relative">
            <input
              type="text"
              value={symptomSearch}
              onChange={(e) => setSymptomSearch(e.target.value)}
              placeholder="Search symptoms (e.g., cough, headache, tired)..."
              className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            {symptomSearch && (
              <button
                type="button"
                onClick={() => setSymptomSearch('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          {SYMPTOM_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`
                px-3 py-1 rounded-full text-sm font-medium transition-all
                ${selectedCategory === category 
                  ? category === 'Emergency' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }
              `}
            >
              {category}
              {category === 'Emergency' && ' (Red Flags)'}
            </button>
          ))}
        </div>

        {/* Symptoms Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto p-2 border rounded-md bg-gray-50">
          {filteredSymptoms.length === 0 ? (
            <p className="col-span-full text-center text-gray-500 py-4">
              No symptoms match your search. Try different words.
            </p>
          ) : (
            filteredSymptoms.map((symptom) => {
              const isSelected = formData.symptoms.includes(symptom.name.toLowerCase());
              const isRedFlag = symptom.category === 'Emergency';
              return (
                <button
                  key={symptom.name}
                  type="button"
                  onClick={() => toggleSymptom(symptom.name)}
                  disabled={loading}
                  className={`
                    px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 text-left
                    disabled:opacity-50 disabled:cursor-not-allowed
                    ${isSelected 
                      ? isRedFlag ? 'bg-red-500 text-white shadow-md' : 'bg-blue-500 text-white shadow-md'
                      : isRedFlag ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                    }
                  `}
                >
                  <div className="font-medium">{symptom.simple}</div>
                  <div className={`text-xs ${isSelected ? 'opacity-75' : 'text-gray-500'}`}>
                    {symptom.name}
                  </div>
                </button>
              );
            })
          )}
        </div>
        {errors.symptoms && <p className="mt-2 text-sm text-red-600">{errors.symptoms}</p>}
      </div>

      {/* Real-time Red Flag Alert */}
      {pediatricAssessment && pediatricAssessment.redFlags.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <h4 className="font-bold text-red-800 mb-2">
            Warning Signs Detected
          </h4>
          <p className="text-sm text-red-700 mb-2">
            Based on the symptoms you selected, immediate medical attention may be needed:
          </p>
          <ul className="list-disc list-inside text-sm text-red-700">
            {pediatricAssessment.redFlags.map((flag, index) => (
              <li key={index}>{flag}</li>
            ))}
          </ul>
          <p className="text-sm text-red-800 font-medium mt-2">
            {pediatricAssessment.recommendedAction}
          </p>
        </div>
      )}

      {/* Food History */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Recent Food and Diet ({foodHistory.length} selected)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {FOOD_OPTIONS.map((food) => {
            const isSelected = foodHistory.includes(food.name);
            return (
              <button
                key={food.name}
                type="button"
                onClick={() => toggleFoodHistory(food.name)}
                disabled={loading}
                className={`
                  px-3 py-2 rounded-md text-sm font-medium transition-all duration-200
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${isSelected 
                    ? 'bg-green-500 text-white shadow-md' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                {food.simple}
              </button>
            );
          })}
        </div>
      </div>

      {/* Additional Information with Voice Input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tell us more about how the patient is feeling
        </label>
        <p className="text-xs text-gray-500 mb-2">
          You can type or use voice input to describe any other symptoms or concerns
        </p>
        <div className="relative">
          <textarea
            rows={4}
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            placeholder="Describe any other symptoms, when they started, what makes them better or worse, or anything else you think is important..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-16"
            disabled={loading}
          />
          {voiceSupported && (
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={loading}
              className={`
                absolute right-2 top-2 p-2 rounded-full transition-all
                ${isListening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
              title={isListening ? 'Stop recording' : 'Start voice input'}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d={isListening 
                    ? "M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
                    : "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                  } 
                />
              </svg>
            </button>
          )}
        </div>
        {isListening && (
          <p className="mt-1 text-sm text-red-600 flex items-center">
            <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
            Listening... Speak now
          </p>
        )}
        {!voiceSupported && (
          <p className="mt-1 text-xs text-gray-500">
            Voice input is not available in this browser. Please type your information.
          </p>
        )}
      </div>

      {/* Medical History */}
      <div>
        <label htmlFor="medical_history" className="block text-sm font-medium text-gray-700 mb-2">
          Medical History (optional)
        </label>
        <textarea
          id="medical_history"
          rows={3}
          value={formData.medical_history}
          onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
          placeholder="Any existing medical conditions, allergies, current medications, or recent illnesses..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        />
      </div>

      {/* Photo Upload for Facial Analysis */}
      <div className="mb-8">
        <PhotoUpload 
          onPhotoCapture={(photoData: string) => {
            // Convert base64 to File for submission
            if (photoData) {
              try {
                const arr = photoData.split(',');
                const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
                const bstr = atob(arr[1]);
                let n = bstr.length;
                const u8arr = new Uint8Array(n);
                while (n--) {
                  u8arr[n] = bstr.charCodeAt(n);
                }
                const file = new File([u8arr], 'photo.jpg', { type: mime });
                setCapturedPhoto(file);
                console.log('Photo captured for comprehensive analysis');
              } catch (e) {
                console.error('Failed to convert photo:', e);
              }
            } else {
              setCapturedPhoto(null);
            }
          }}
          existingPhoto={capturedPhoto ? URL.createObjectURL(capturedPhoto) : undefined}
          isPediatric={isPediatric}
        />
      </div>

      {/* Pre-submission Pediatric Summary */}
      {pediatricAssessment && pediatricAssessment.severity !== 'GREEN' && (
        <div className={`p-4 rounded-md ${
          pediatricAssessment.severity === 'RED' ? 'bg-red-50 border-l-4 border-red-500' :
          pediatricAssessment.severity === 'ORANGE' ? 'bg-orange-50 border-l-4 border-orange-500' :
          'bg-yellow-50 border-l-4 border-yellow-500'
        }`}>
          <h4 className={`font-bold mb-2 ${
            pediatricAssessment.severity === 'RED' ? 'text-red-800' :
            pediatricAssessment.severity === 'ORANGE' ? 'text-orange-800' :
            'text-yellow-800'
          }`}>
            Preliminary Assessment: {pediatricAssessment.urgencyLevel}
          </h4>
          {pediatricAssessment.ageSpecificConcerns.length > 0 && (
            <ul className="list-disc list-inside text-sm mb-2">
              {pediatricAssessment.ageSpecificConcerns.map((concern, i) => (
                <li key={i}>{concern}</li>
              ))}
            </ul>
          )}
          <p className="text-sm font-medium">
            {pediatricAssessment.recommendedAction}
          </p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className={`
          w-full py-3 px-4 rounded-md font-medium text-white transition-all duration-200
          ${loading 
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 hover:shadow-lg'
          }
        `}
      >
        {loading ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Analyzing...
          </div>
        ) : (
          'Get AI Triage Assessment'
        )}
      </button>
    </form>
  );
}
