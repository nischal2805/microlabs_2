/**
 * Pediatric Triage Service
 * 
 * Implements evidence-based pediatric triage rules following:
 * - AAP (American Academy of Pediatrics) guidelines
 * - WHO IMCI (Integrated Management of Childhood Illness) protocols
 * - Pediatric Assessment Triangle (PAT)
 * 
 * Age-specific considerations for children under 12 years
 */

export interface PediatricPatientData {
  age: number; // in years (can be decimal for infants, e.g., 0.5 = 6 months)
  ageInMonths?: number; // for infants
  temperature: number; // in Fahrenheit
  durationHours: number;
  symptoms: string[];
  behaviorChanges?: string[];
  feedingStatus?: string;
  urinationFrequency?: string;
  parentConcernLevel?: 'mild' | 'moderate' | 'high' | 'very_high';
  additionalInfo?: string;
}

export interface PediatricTriageResult {
  severity: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED';
  urgencyLevel: string;
  redFlags: string[];
  ageSpecificConcerns: string[];
  recommendedAction: string;
  parentGuidance: string[];
  monitoringSigns: string[];
  isPediatric: boolean;
  ageGroup: string;
}

// Age groups for pediatric assessment
export const AGE_GROUPS = {
  NEONATE: { min: 0, max: 0.08, label: 'Newborn (0-28 days)' },
  INFANT: { min: 0.08, max: 1, label: 'Infant (1-12 months)' },
  TODDLER: { min: 1, max: 3, label: 'Toddler (1-3 years)' },
  PRESCHOOL: { min: 3, max: 5, label: 'Preschool (3-5 years)' },
  SCHOOL_AGE: { min: 5, max: 12, label: 'School Age (5-12 years)' },
  ADOLESCENT: { min: 12, max: 18, label: 'Adolescent (12-18 years)' }
};

// Pediatric-specific RED FLAG symptoms (immediate medical attention required)
export const PEDIATRIC_RED_FLAGS = [
  // Breathing issues
  'difficulty breathing',
  'breathing fast',
  'rapid breathing',
  'noisy breathing',
  'grunting',
  'chest pulling in',
  'blue lips',
  'blue skin',
  'blue fingernails',
  'turning blue',
  
  // Neurological
  'seizure',
  'convulsion',
  'fits',
  'not responding',
  'unresponsive',
  'very drowsy',
  'hard to wake',
  'wont wake up',
  'confusion',
  'stiff neck',
  'severe headache',
  'bulging soft spot',
  'floppy',
  'limp',
  
  // Circulation/Dehydration
  'not urinating',
  'no wet diapers',
  'very dry mouth',
  'no tears when crying',
  'sunken eyes',
  'mottled skin',
  'cold hands and feet',
  'pale skin',
  'rapid heartbeat',
  
  // Feeding/Behavior
  'not feeding',
  'refusing to feed',
  'refusing all fluids',
  'persistent vomiting',
  'vomiting blood',
  'blood in stool',
  'severe stomach pain',
  'swollen belly',
  
  // Skin/Rash
  'rash that doesnt fade',
  'purple spots',
  'spreading redness',
  'severe skin infection',
  
  // Pain
  'severe pain',
  'inconsolable crying',
  'crying non-stop',
  'high-pitched cry',
  
  // Other emergencies
  'allergic reaction',
  'swelling of face',
  'swelling of throat',
  'poisoning',
  'injury',
  'burn'
];

// Age-specific fever thresholds (in Fahrenheit)
export const FEVER_THRESHOLDS = {
  // Neonates (0-28 days) - any fever is concerning
  NEONATE: {
    low: 99.5,      // Concern starts here
    moderate: 100.4, // Seek care
    high: 100.4,    // Emergency
    critical: 100.4 // Always emergency for neonates
  },
  // Infants (1-12 months)
  INFANT: {
    low: 100.4,
    moderate: 102.0,
    high: 104.0,
    critical: 105.0
  },
  // Toddlers and older children
  CHILD: {
    low: 100.4,
    moderate: 102.2,
    high: 104.0,
    critical: 105.0
  }
};

// Duration thresholds by age (in hours)
export const DURATION_THRESHOLDS = {
  NEONATE: { concern: 0, urgent: 0 }, // Any duration is urgent
  INFANT: { concern: 24, urgent: 48 },
  TODDLER: { concern: 48, urgent: 72 },
  CHILD: { concern: 72, urgent: 96 }
};

// Behavior indicators specific to children
export const BEHAVIOR_INDICATORS = {
  normal: [
    'playing normally',
    'active',
    'alert',
    'making eye contact',
    'smiling',
    'feeding well',
    'drinking fluids',
    'wetting diapers normally'
  ],
  mild_concern: [
    'less active than usual',
    'quieter than usual',
    'clingy',
    'irritable',
    'decreased appetite',
    'fussy'
  ],
  moderate_concern: [
    'very irritable',
    'difficult to console',
    'not interested in playing',
    'sleeping more than usual',
    'reduced fluid intake',
    'fewer wet diapers',
    'cranky'
  ],
  severe_concern: [
    'lethargy',
    'very sleepy',
    'hard to wake',
    'not responding',
    'weak cry',
    'floppy',
    'not moving much',
    'refusing all food and drink',
    'no wet diapers',
    'inconsolable'
  ]
};

export class PediatricTriageService {
  
  static getAgeGroup(ageInYears: number): string {
    if (ageInYears < 0.08) return 'NEONATE';
    if (ageInYears < 1) return 'INFANT';
    if (ageInYears < 3) return 'TODDLER';
    if (ageInYears < 5) return 'PRESCHOOL';
    if (ageInYears < 12) return 'SCHOOL_AGE';
    return 'ADOLESCENT';
  }

  static getAgeGroupLabel(ageInYears: number): string {
    const group = this.getAgeGroup(ageInYears);
    return AGE_GROUPS[group as keyof typeof AGE_GROUPS]?.label || 'Unknown';
  }

  static isPediatric(ageInYears: number): boolean {
    return ageInYears < 12;
  }

  static isInfant(ageInYears: number): boolean {
    return ageInYears < 1;
  }

  static isNeonate(ageInYears: number): boolean {
    return ageInYears < 0.08; // Less than 28 days
  }

  static checkRedFlags(symptoms: string[]): string[] {
    const detectedRedFlags: string[] = [];
    const symptomsLower = symptoms.map(s => s.toLowerCase());
    
    for (const redFlag of PEDIATRIC_RED_FLAGS) {
      for (const symptom of symptomsLower) {
        if (symptom.includes(redFlag) || redFlag.includes(symptom)) {
          if (!detectedRedFlags.includes(redFlag)) {
            detectedRedFlags.push(redFlag);
          }
          break;
        }
      }
    }
    
    return detectedRedFlags;
  }

  static assessBehavior(symptoms: string[], behaviorChanges?: string[]): {
    level: 'normal' | 'mild' | 'moderate' | 'severe';
    concerns: string[];
  } {
    const allIndicators = [...symptoms, ...(behaviorChanges || [])].map(s => s.toLowerCase());
    const concerns: string[] = [];
    
    // Check for severe indicators first
    for (const indicator of BEHAVIOR_INDICATORS.severe_concern) {
      if (allIndicators.some(s => s.includes(indicator))) {
        concerns.push(indicator);
      }
    }
    if (concerns.length > 0) {
      return { level: 'severe', concerns };
    }
    
    // Check for moderate indicators
    for (const indicator of BEHAVIOR_INDICATORS.moderate_concern) {
      if (allIndicators.some(s => s.includes(indicator))) {
        concerns.push(indicator);
      }
    }
    if (concerns.length > 0) {
      return { level: 'moderate', concerns };
    }
    
    // Check for mild indicators
    for (const indicator of BEHAVIOR_INDICATORS.mild_concern) {
      if (allIndicators.some(s => s.includes(indicator))) {
        concerns.push(indicator);
      }
    }
    if (concerns.length > 0) {
      return { level: 'mild', concerns };
    }
    
    return { level: 'normal', concerns: [] };
  }

  static getFeverSeverity(
    temperature: number,
    ageGroup: string
  ): 'normal' | 'low' | 'moderate' | 'high' | 'critical' {
    let thresholds = FEVER_THRESHOLDS.CHILD;
    
    if (ageGroup === 'NEONATE') {
      thresholds = FEVER_THRESHOLDS.NEONATE;
    } else if (ageGroup === 'INFANT') {
      thresholds = FEVER_THRESHOLDS.INFANT;
    }
    
    if (temperature < thresholds.low) return 'normal';
    if (temperature < thresholds.moderate) return 'low';
    if (temperature < thresholds.high) return 'moderate';
    if (temperature < thresholds.critical) return 'high';
    return 'critical';
  }

  static assessPediatricPatient(data: PediatricPatientData): PediatricTriageResult {
    const ageGroup = this.getAgeGroup(data.age);
    const ageGroupLabel = this.getAgeGroupLabel(data.age);
    const isPediatric = this.isPediatric(data.age);
    
    const redFlags = this.checkRedFlags(data.symptoms);
    const behaviorAssessment = this.assessBehavior(data.symptoms, data.behaviorChanges);
    const feverSeverity = this.getFeverSeverity(data.temperature, ageGroup);
    
    const ageSpecificConcerns: string[] = [];
    const monitoringSigns: string[] = [];
    const parentGuidance: string[] = [];
    
    let severity: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' = 'GREEN';
    let urgencyLevel = 'Non-urgent - Home care appropriate';
    let recommendedAction = 'Monitor at home with supportive care';

    // IMMEDIATE RED - Any red flags or critical conditions
    if (redFlags.length > 0) {
      severity = 'RED';
      urgencyLevel = 'EMERGENCY - Immediate medical attention required';
      recommendedAction = 'Go to emergency room immediately or call emergency services';
      parentGuidance.push(
        'This situation requires immediate medical attention',
        'Do not wait - seek emergency care now',
        'If unable to transport, call emergency services immediately'
      );
    }
    // Neonates with any fever
    else if (ageGroup === 'NEONATE' && data.temperature >= 100.4) {
      severity = 'RED';
      urgencyLevel = 'EMERGENCY - Newborn fever requires immediate evaluation';
      recommendedAction = 'Take baby to emergency room immediately';
      ageSpecificConcerns.push(
        'Fever in newborns (under 28 days) is always an emergency',
        'Young babies cannot fight infections as well as older children'
      );
      parentGuidance.push(
        'Newborns with fever need immediate medical evaluation',
        'Do not give fever medicine without doctor guidance',
        'Bring any recent feeding or behavior notes to the hospital'
      );
    }
    // Critical fever or severe behavior in any child
    else if (feverSeverity === 'critical' || behaviorAssessment.level === 'severe') {
      severity = 'RED';
      urgencyLevel = 'URGENT - Seek immediate medical care';
      recommendedAction = 'Go to emergency room or urgent care immediately';
      
      if (feverSeverity === 'critical') {
        ageSpecificConcerns.push(`Very high fever (${data.temperature}°F) requires immediate attention`);
      }
      if (behaviorAssessment.level === 'severe') {
        ageSpecificConcerns.push(...behaviorAssessment.concerns.map(c => 
          `Concerning behavior: ${c}`
        ));
      }
    }
    // Infants with moderate-high fever or moderate behavior concerns
    else if (ageGroup === 'INFANT' && (feverSeverity === 'high' || feverSeverity === 'moderate')) {
      severity = 'ORANGE';
      urgencyLevel = 'URGENT - See doctor within 4-6 hours';
      recommendedAction = 'Contact pediatrician urgently or visit urgent care';
      ageSpecificConcerns.push(
        'Infants under 1 year need closer monitoring for fevers',
        'Young babies can become dehydrated quickly'
      );
      parentGuidance.push(
        'Offer frequent small feeds or fluids',
        'Monitor wet diapers - should have at least 4-6 in 24 hours',
        'Check temperature every 2-4 hours'
      );
    }
    // High fever in older children or parent high concern
    else if (
      feverSeverity === 'high' || 
      behaviorAssessment.level === 'moderate' ||
      data.parentConcernLevel === 'high' ||
      data.parentConcernLevel === 'very_high'
    ) {
      severity = 'ORANGE';
      urgencyLevel = 'URGENT - See doctor today';
      recommendedAction = 'Schedule same-day appointment with pediatrician or visit urgent care';
      
      if (data.parentConcernLevel === 'high' || data.parentConcernLevel === 'very_high') {
        ageSpecificConcerns.push('Parent/caregiver concern is an important indicator');
        parentGuidance.push('Trust your instincts - you know your child best');
      }
    }
    // Moderate concerns
    else if (feverSeverity === 'moderate' || behaviorAssessment.level === 'mild') {
      severity = 'YELLOW';
      urgencyLevel = 'Semi-urgent - See doctor within 24-48 hours';
      recommendedAction = 'Schedule appointment with pediatrician within 1-2 days';
    }
    // Prolonged fever
    else if (data.durationHours > 72) {
      severity = 'YELLOW';
      urgencyLevel = 'Attention needed - Prolonged fever';
      recommendedAction = 'Schedule appointment with pediatrician';
      ageSpecificConcerns.push('Fever lasting more than 3 days should be evaluated');
    }

    // Add age-specific monitoring guidance
    if (ageGroup === 'INFANT' || ageGroup === 'NEONATE') {
      monitoringSigns.push(
        'Watch for wet diapers (at least 4-6 in 24 hours)',
        'Monitor feeding - should take at least half normal amount',
        'Check soft spot on head - should not be bulging or sunken',
        'Watch breathing - count breaths per minute',
        'Note any color changes in skin'
      );
    } else if (ageGroup === 'TODDLER' || ageGroup === 'PRESCHOOL') {
      monitoringSigns.push(
        'Watch for signs of dehydration (dry mouth, less urination)',
        'Monitor activity level and playfulness',
        'Check for rashes or new spots',
        'Watch breathing pattern',
        'Note if child is drinking fluids'
      );
    } else {
      monitoringSigns.push(
        'Monitor fluid intake and urination',
        'Watch for worsening symptoms',
        'Check for rash or spots that dont fade when pressed',
        'Note any breathing difficulties',
        'Watch for severe headache or neck stiffness'
      );
    }

    // Add general parent guidance for all severity levels
    if (severity !== 'RED') {
      parentGuidance.push(
        'Keep child comfortable in light clothing',
        'Offer plenty of fluids',
        'Let child rest as needed',
        'Give age-appropriate fever reducer if recommended by doctor'
      );
    }

    // Return to RED immediately if certain conditions regardless of above
    if (
      data.symptoms.some(s => 
        s.toLowerCase().includes('seizure') ||
        s.toLowerCase().includes('not breathing') ||
        s.toLowerCase().includes('unconscious') ||
        s.toLowerCase().includes('blue')
      )
    ) {
      severity = 'RED';
      urgencyLevel = 'EMERGENCY - Call emergency services';
      recommendedAction = 'Call emergency services (911) immediately';
    }

    return {
      severity,
      urgencyLevel,
      redFlags,
      ageSpecificConcerns,
      recommendedAction,
      parentGuidance,
      monitoringSigns,
      isPediatric,
      ageGroup: ageGroupLabel
    };
  }
}

// Simple symptom terms for parents (maps to medical terms internally)
export const PEDIATRIC_SYMPTOMS_SIMPLE = [
  // General
  { simple: 'Fever (feeling hot)', medical: 'fever', category: 'General' },
  { simple: 'Chills (shivering)', medical: 'chills', category: 'General' },
  { simple: 'Feeling very tired', medical: 'fatigue', category: 'General' },
  { simple: 'Not wanting to play', medical: 'lethargy', category: 'Behavior' },
  { simple: 'More sleepy than usual', medical: 'excessive sleepiness', category: 'Behavior' },
  { simple: 'Crying more than usual', medical: 'irritability', category: 'Behavior' },
  { simple: 'Hard to comfort', medical: 'inconsolable', category: 'Behavior' },
  { simple: 'Clingy or fussy', medical: 'fussiness', category: 'Behavior' },
  
  // Breathing
  { simple: 'Trouble breathing', medical: 'difficulty breathing', category: 'Breathing' },
  { simple: 'Breathing fast', medical: 'rapid breathing', category: 'Breathing' },
  { simple: 'Noisy breathing', medical: 'stridor', category: 'Breathing' },
  { simple: 'Wheezing sounds', medical: 'wheezing', category: 'Breathing' },
  { simple: 'Coughing', medical: 'cough', category: 'Breathing' },
  { simple: 'Coughing with mucus', medical: 'productive cough', category: 'Breathing' },
  { simple: 'Barking cough', medical: 'croup cough', category: 'Breathing' },
  
  // Stomach/Eating
  { simple: 'Throwing up', medical: 'vomiting', category: 'Stomach' },
  { simple: 'Loose stools', medical: 'diarrhea', category: 'Stomach' },
  { simple: 'Tummy pain', medical: 'abdominal pain', category: 'Stomach' },
  { simple: 'Not hungry', medical: 'decreased appetite', category: 'Eating' },
  { simple: 'Not wanting to drink', medical: 'refusing fluids', category: 'Eating' },
  { simple: 'Not feeding well (baby)', medical: 'poor feeding', category: 'Eating' },
  { simple: 'Feeling sick', medical: 'nausea', category: 'Stomach' },
  
  // Pain
  { simple: 'Headache', medical: 'headache', category: 'Pain' },
  { simple: 'Body aches', medical: 'body aches', category: 'Pain' },
  { simple: 'Ear pain', medical: 'ear pain', category: 'Pain' },
  { simple: 'Sore throat', medical: 'sore throat', category: 'Pain' },
  { simple: 'Neck pain or stiffness', medical: 'stiff neck', category: 'Pain' },
  
  // Skin
  { simple: 'Rash or spots', medical: 'rash', category: 'Skin' },
  { simple: 'Itchy skin', medical: 'itching', category: 'Skin' },
  { simple: 'Red or flushed skin', medical: 'flushed skin', category: 'Skin' },
  { simple: 'Pale skin', medical: 'pallor', category: 'Skin' },
  { simple: 'Dry skin or lips', medical: 'dehydration signs', category: 'Skin' },
  
  // Eyes/Nose
  { simple: 'Runny nose', medical: 'rhinorrhea', category: 'Head' },
  { simple: 'Stuffy nose', medical: 'nasal congestion', category: 'Head' },
  { simple: 'Red or watery eyes', medical: 'conjunctivitis signs', category: 'Head' },
  { simple: 'Crusty eyes', medical: 'eye discharge', category: 'Head' },
  
  // Dehydration signs
  { simple: 'Not peeing much', medical: 'decreased urination', category: 'Dehydration' },
  { simple: 'Fewer wet diapers', medical: 'reduced wet diapers', category: 'Dehydration' },
  { simple: 'No tears when crying', medical: 'no tears', category: 'Dehydration' },
  { simple: 'Dry mouth', medical: 'dry mucous membranes', category: 'Dehydration' },
  { simple: 'Sunken eyes', medical: 'sunken eyes', category: 'Dehydration' },
  
  // Serious symptoms (Red Flags)
  { simple: 'Seizure or fit', medical: 'seizure', category: 'Emergency' },
  { simple: 'Very hard to wake up', medical: 'difficult to rouse', category: 'Emergency' },
  { simple: 'Blue lips or skin', medical: 'cyanosis', category: 'Emergency' },
  { simple: 'Confusion or acting strange', medical: 'altered mental status', category: 'Emergency' },
  { simple: 'Spots that dont fade when pressed', medical: 'non-blanching rash', category: 'Emergency' },
  { simple: 'Soft spot bulging (baby)', medical: 'bulging fontanelle', category: 'Emergency' },
  { simple: 'Very floppy (baby)', medical: 'hypotonia', category: 'Emergency' }
];

export default PediatricTriageService;
