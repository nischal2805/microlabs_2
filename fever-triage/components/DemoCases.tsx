'use client';

import { useState } from 'react';
import { PatientData } from '@/lib/api';
import { Baby, Users } from 'lucide-react';

interface DemoCase {
  name: string;
  description: string;
  data: PatientData;
  color: string;
  isPediatric?: boolean;
}

// Adult demo cases
const adultDemoCases: DemoCase[] = [
  {
    name: 'Common Cold',
    description: 'Mild viral infection',
    data: {
      temperature: 99.8,
      duration_hours: 24,
      age: 28,
      symptoms: ['sore throat', 'runny nose'],
      medical_history: 'No significant medical history'
    },
    color: 'bg-green-500 hover:bg-green-600'
  },
  {
    name: 'Flu',
    description: 'Moderate flu symptoms',
    data: {
      temperature: 102.5,
      duration_hours: 18,
      age: 45,
      symptoms: ['body aches', 'chills', 'headache', 'fatigue'],
      medical_history: 'Healthy adult'
    },
    color: 'bg-yellow-500 hover:bg-yellow-600'
  },
  {
    name: 'Pneumonia',
    description: 'Possible bacterial pneumonia',
    data: {
      temperature: 103.8,
      duration_hours: 48,
      age: 67,
      symptoms: ['chest pain', 'cough', 'difficulty breathing'],
      medical_history: 'History of COPD, current smoker'
    },
    color: 'bg-orange-500 hover:bg-orange-600'
  },
  {
    name: 'Critical Sepsis',
    description: 'Potential sepsis - emergency',
    data: {
      temperature: 105.0,
      duration_hours: 8,
      age: 55,
      symptoms: ['confusion', 'rapid heartbeat', 'chills', 'dizziness'],
      medical_history: 'Diabetes, recent UTI'
    },
    color: 'bg-red-500 hover:bg-red-600 animate-pulse'
  }
];

// Pediatric demo cases - age-appropriate scenarios for children under 12
const pediatricDemoCases: DemoCase[] = [
  {
    name: 'Infant Mild Fever',
    description: '6-month-old with low-grade fever',
    data: {
      temperature: 100.2,
      duration_hours: 12,
      age: 0.5,
      symptoms: ['mild fussiness', 'slightly decreased appetite'],
      medical_history: 'Healthy infant, up to date on vaccinations'
    },
    color: 'bg-green-500 hover:bg-green-600',
    isPediatric: true
  },
  {
    name: 'Toddler Ear Infection',
    description: '2-year-old with ear pain and fever',
    data: {
      temperature: 101.8,
      duration_hours: 24,
      age: 2,
      symptoms: ['ear pain', 'irritability', 'trouble sleeping', 'pulling at ear'],
      medical_history: 'Previous ear infection 6 months ago'
    },
    color: 'bg-yellow-500 hover:bg-yellow-600',
    isPediatric: true
  },
  {
    name: 'Preschooler with Rash',
    description: '4-year-old with fever and rash',
    data: {
      temperature: 102.0,
      duration_hours: 36,
      age: 4,
      symptoms: ['rash', 'fever', 'mild sore throat', 'fatigue'],
      medical_history: 'No known allergies, all vaccinations current'
    },
    color: 'bg-yellow-500 hover:bg-yellow-600',
    isPediatric: true
  },
  {
    name: 'School-age Strep Throat',
    description: '8-year-old with high fever and throat pain',
    data: {
      temperature: 103.2,
      duration_hours: 18,
      age: 8,
      symptoms: ['severe sore throat', 'difficulty swallowing', 'headache', 'stomach ache'],
      medical_history: 'Had strep throat last year'
    },
    color: 'bg-orange-500 hover:bg-orange-600',
    isPediatric: true
  },
  {
    name: 'Infant High Fever',
    description: '3-month-old with high temperature',
    data: {
      temperature: 100.6,
      duration_hours: 4,
      age: 0.25,
      symptoms: ['lethargy', 'poor feeding', 'inconsolable crying'],
      medical_history: 'Born full-term, no complications'
    },
    color: 'bg-red-500 hover:bg-red-600 animate-pulse',
    isPediatric: true
  },
  {
    name: 'Child Breathing Difficulty',
    description: '5-year-old with fever and respiratory distress',
    data: {
      temperature: 102.8,
      duration_hours: 48,
      age: 5,
      symptoms: ['difficulty breathing', 'rapid breathing', 'cough', 'wheezing', 'chest retractions'],
      medical_history: 'History of asthma'
    },
    color: 'bg-red-500 hover:bg-red-600 animate-pulse',
    isPediatric: true
  },
  {
    name: 'Toddler Dehydration',
    description: '18-month-old with vomiting and fever',
    data: {
      temperature: 101.5,
      duration_hours: 24,
      age: 1.5,
      symptoms: ['vomiting', 'diarrhea', 'decreased wet diapers', 'refusing to drink'],
      medical_history: 'Healthy toddler'
    },
    color: 'bg-orange-500 hover:bg-orange-600',
    isPediatric: true
  },
  {
    name: 'Child with Seizure History',
    description: '3-year-old with rapid fever onset',
    data: {
      temperature: 103.5,
      duration_hours: 2,
      age: 3,
      symptoms: ['rapid fever onset', 'chills', 'irritability'],
      medical_history: 'History of febrile seizures at age 18 months'
    },
    color: 'bg-red-500 hover:bg-red-600 animate-pulse',
    isPediatric: true
  }
];

const demoCases = adultDemoCases;

interface DemoCasesProps {
  onSelectCase: (data: PatientData) => void;
  disabled?: boolean;
}

export default function DemoCases({ onSelectCase, disabled = false }: DemoCasesProps) {
  const [showPediatric, setShowPediatric] = useState(false);
  const currentCases = showPediatric ? pediatricDemoCases : adultDemoCases;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Quick Demo Cases
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPediatric(false)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              !showPediatric 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Users className="h-4 w-4" />
            Adult
          </button>
          <button
            onClick={() => setShowPediatric(true)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              showPediatric 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Baby className="h-4 w-4" />
            Pediatric
          </button>
        </div>
      </div>

      {showPediatric && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Pediatric Demo Cases:</strong> These examples show age-appropriate fever scenarios for children under 12.
            Note: Fever thresholds and urgency levels differ significantly by age group.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {currentCases.map((demoCase, index) => (
          <button
            key={index}
            onClick={() => onSelectCase(demoCase.data)}
            disabled={disabled}
            className={`
              ${demoCase.color}
              text-white p-4 rounded-lg shadow-md transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed
              hover:shadow-lg hover:scale-105 active:scale-95
              text-left
            `}
          >
            <div className="font-bold text-sm mb-1 flex items-center gap-2">
              {demoCase.isPediatric && <Baby className="h-4 w-4" />}
              {demoCase.name}
            </div>
            <div className="text-xs opacity-90 mb-2">{demoCase.description}</div>
            <div className="text-xs opacity-75">
              {demoCase.data.temperature}°F | Age: {demoCase.data.age < 1 
                ? `${Math.round(demoCase.data.age * 12)} months` 
                : `${demoCase.data.age}y`} | {demoCase.data.duration_hours}h
            </div>
          </button>
        ))}
      </div>
      <p className="text-sm text-gray-600 mt-3">
        Click any demo case to quickly populate the form with sample data
      </p>
    </div>
  );
}
