export type EducationCategory =
  | 'All'
  | 'Semua'
  | 'Respirasi & Pulmonologi'
  | 'Asma & Saluran Napas'
  | 'PPOK & Obstruktif'
  | 'Infeksi Paru & TBC'
  | 'Cardiovascular'
  | 'Endocrine & Metabolic'
  | 'Respiratory'
  | 'Gastrointestinal'
  | 'Musculoskeletal'
  | 'Pernapasan'
  | 'Kardiovaskular'
  | 'Endokrin & Metabolik'
  | 'Pencernaan'
  | 'Muskuloskeletal';

export type EducationSectionTab =
  | 'education'
  | 'prevention';

export interface DrugClassInfo {
  className: string;
  mechanism: string;
  examples: string[];
  indications: string;
  commonSideEffects: string[];
  contraindications: string[];
  monitoringParameters: string[];
}

export interface DiseaseEducation {
  id: string;
  name: string;
  medicalName: string;
  category: EducationCategory;
  summary: string;
  readTimeMinutes: number;
  featured?: boolean;
  reviewedBy: string;
  lastUpdated: string;
  videoUrl?: string;
  videoThumbnailUrl?: string;
  videoDurationSeconds?: number;
  sourceName?: string;
  sourceUrl?: string;

  // SECTION 1: EDUCATION
  education: {
    definition: string;
    causes: string[];
    riskFactors: string[];
    symptoms: {
      primary: string[];
      secondary: string[];
    };
    complications: string[];
    additionalContent?: string[];
    whenToSeekMedicalAttention: string[];
  };

  // SECTION 2: PREVENTION
  prevention: {
    lifestyleRecommendations: string[];
    dietaryGuidance: {
      recommended: string[];
      limitOrAvoid: string[];
    };
    physicalActivity: {
      recommendation: string;
      cautions: string[];
    };
    preventiveHealthMeasures: string[];
    routineHealthScreening: {
      testName: string;
      frequency: string;
      targetRange: string;
    }[];
  };

  // SECTION 3: TYPES & CLASSIFICATION
  classification: {
    overview: string;
    types: {
      name: string;
      description: string;
      characteristics: string[];
      diagnosticCriteria?: string;
    }[];
    comparisonNotes: string;
  };

  // SECTION 4: TREATMENT & PHARMACOTHERAPY
  pharmacotherapy: {
    treatmentObjectives: string[];
    nonPharmacological: string[];
    pharmacologicalOverview: string;
    drugClasses: DrugClassInfo[];
    drugInteractionsWarning: string[];
    treatmentMonitoring: string[];
  };
}
