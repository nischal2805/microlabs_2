'use client';

import { PatientData } from '@/lib/api';

interface DemoCase {
  name: string;
  description: string;
  data: PatientData;
  color: string;
}

const demoCases: DemoCase[] = [
  {
    name: 'Mild Cold - Toddler',
    description: '2-year-old with common cold',
    data: {
      temperature: 100.2,
      duration_hours: 12,
      age: 2,
      symptoms: ['runny_nose', 'cough', 'loss_of_appetite'],
      medical_history: 'No known allergies, vaccinations up to date'
    },
    color: 'bg-green-500 hover:bg-green-600'
  },
  {
    name: 'Flu - School Age',
    description: '7-year-old with flu symptoms',
    data: {
      temperature: 102.5,
      duration_hours: 24,
      age: 7,
      symptoms: ['body_pain', 'chills', 'headache', 'weakness', 'not_playing'],
      medical_history: 'Healthy child, no medications'
    },
    color: 'bg-yellow-500 hover:bg-yellow-600'
  },
  {
    name: 'Ear Infection - Infant',
    description: '10-month-old baby, very fussy',
    data: {
      temperature: 103.2,
      duration_hours: 18,
      age: 0,
      symptoms: ['ear_pain', 'crying_more', 'irritability', 'loss_of_appetite', 'restlessness'],
      medical_history: 'Born full-term, no prior ear infections'
    },
    color: 'bg-orange-500 hover:bg-orange-600'
  },
  {
    name: 'Critical - Seek Care Now',
    description: '4-year-old with severe symptoms',
    data: {
      temperature: 104.5,
      duration_hours: 6,
      age: 4,
      symptoms: ['difficulty_breathing', 'drowsiness', 'vomiting', 'confusion', 'inconsolable'],
      medical_history: 'History of febrile seizures'
    },
    color: 'bg-red-500 hover:bg-red-600 animate-pulse'
  }
];

interface DemoCasesProps {
  onSelectCase: (data: PatientData) => void;
  disabled?: boolean;
}

export default function DemoCases({ onSelectCase, disabled = false }: DemoCasesProps) {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Quick Demo Cases
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {demoCases.map((demoCase, index) => (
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
            <div className="font-bold text-sm mb-1">{demoCase.name}</div>
            <div className="text-xs opacity-90 mb-2">{demoCase.description}</div>
            <div className="text-xs opacity-75">
              {demoCase.data.temperature}°F • {demoCase.data.age}y • {demoCase.data.duration_hours}h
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
