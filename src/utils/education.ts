import type { DiseaseEducation, EducationCategory } from '@/types/education';
import type { EducationArticleRow } from '@/types/database';
import { readStructuredSection, asPoints } from '@/utils/articleSections';

export function rowToDisease(row: EducationArticleRow): DiseaseEducation {
  const educationContent = row.section_education?.content ?? [];
  const preventionContent = row.section_prevention?.content ?? [];
  const classificationContent = row.section_classification?.content ?? [];
  const treatmentContent = row.section_pharmacotherapy?.content ?? [];
  const structuredEducation = readStructuredSection(educationContent);
  const structuredPrevention = readStructuredSection(preventionContent);

  const categoryLabels: Record<string, EducationCategory> = {
    Respiratory: 'Pernapasan',
    'Respiratory & Pulmonology': 'Respirasi & Pulmonologi',
    Cardiovascular: 'Kardiovaskular',
    'Endocrine & Metabolic': 'Endokrin & Metabolik',
    Gastrointestinal: 'Pencernaan',
    Musculoskeletal: 'Muskuloskeletal',
  };

  return {
    id: row.id,
    name: row.disease_name,
    medicalName: row.disease_name,
    category: categoryLabels[row.category] ?? (row.category as EducationCategory) ?? 'Pernapasan',
    readTimeMinutes: row.read_time_minutes,
    summary: row.summary || '',
    featured: false,
    lastUpdated: row.updated_at?.split('T')[0] ?? '',
    reviewedBy: row.reviewed_by || 'Belum ditinjau',
    sourceName: row.source_name || undefined,
    sourceUrl: row.source_url || undefined,
    videoUrl: row.video_url || undefined,
    videoThumbnailUrl: row.video_thumbnail_url || undefined,
    videoDurationSeconds: row.video_duration_seconds || undefined,
    education: {
      definition: String(structuredEducation?.definition ?? educationContent[0] ?? ''),
      causes: asPoints(structuredEducation?.causes ?? educationContent.slice(1)),
      riskFactors: asPoints(structuredEducation?.riskFactors),
      symptoms: { primary: asPoints(structuredEducation?.primarySymptoms), secondary: asPoints(structuredEducation?.secondarySymptoms) },
      complications: asPoints(structuredEducation?.complications),
      whenToSeekMedicalAttention: [],
    },
    prevention: {
      lifestyleRecommendations: asPoints(structuredPrevention?.lifestyleRecommendations ?? preventionContent),
      dietaryGuidance: { recommended: asPoints(structuredPrevention?.recommendedFoods), limitOrAvoid: asPoints(structuredPrevention?.foodsToLimit) },
      physicalActivity: { recommendation: String(structuredPrevention?.activityRecommendation ?? ''), cautions: asPoints(structuredPrevention?.activityCautions) },
      preventiveHealthMeasures: [],
      routineHealthScreening: asPoints(structuredPrevention?.routineChecks).map((testName) => ({ testName, frequency: '', targetRange: '' })),
    },
    classification: {
      overview: classificationContent[0] ?? row.section_classification?.title ?? '',
      types: classificationContent.slice(1).map((content) => ({ name: content, description: '', characteristics: [] })),
      comparisonNotes: '',
    },
    pharmacotherapy: {
      treatmentObjectives: treatmentContent,
      nonPharmacological: [],
      pharmacologicalOverview: row.section_pharmacotherapy?.title ?? '',
      drugClasses: [],
      drugInteractionsWarning: [],
      treatmentMonitoring: [],
    },
  };
}
