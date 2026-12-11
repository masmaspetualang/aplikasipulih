import type { DiseaseEducation, EducationCategory } from '@/types/education';
import type { EducationArticleRow } from '@/types/database';
import { readStructuredSection, asPoints } from '@/utils/articleSections';

export function rowToDisease(row: EducationArticleRow): DiseaseEducation {
  const educationContent = row.section_education?.content ?? [];
  const preventionContent = row.section_prevention?.content ?? [];
  const classificationContent = row.section_classification?.content ?? [];
  const treatmentContent = row.section_pharmacotherapy?.content ?? [];
  const structuredEducation = readStructuredSection(educationContent) ?? row.section_education as Record<string, any> | null;
  const structuredPrevention = readStructuredSection(preventionContent) ?? row.section_prevention as Record<string, any> | null;
  const contentPoint = (prefix: string) => educationContent.find((item) => item.startsWith(`${prefix}: `))?.slice(prefix.length + 2) ?? '';
  const preventionPoint = (prefix: string) => preventionContent.filter((item) => item.startsWith(`${prefix}: `)).map((item) => item.slice(prefix.length + 2));
  const stripPrefix = (value: string, prefix: string) => value.startsWith(`${prefix}: `) ? value.slice(prefix.length + 2) : value;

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
      definition: String(structuredEducation?.definition ?? stripPrefix(contentPoint('Pengertian') || educationContent[0] || '', 'Pengertian')),
      causes: asPoints(structuredEducation?.causes ?? preventionPoint('Penyebab')),
      riskFactors: asPoints(structuredEducation?.riskFactors ?? structuredEducation?.risk_factors ?? preventionPoint('Faktor risiko')),
      symptoms: {
        primary: asPoints(structuredEducation?.primarySymptoms ?? (structuredEducation?.symptoms as any)?.primary ?? preventionPoint('Gejala utama')),
        secondary: asPoints(structuredEducation?.secondarySymptoms ?? (structuredEducation?.symptoms as any)?.additional ?? preventionPoint('Gejala lanjutan')),
      },
      complications: asPoints(structuredEducation?.complications ?? preventionPoint('Komplikasi')),
      additionalContent: asPoints(structuredEducation?.additionalContent ?? structuredEducation?.additional_content ?? preventionPoint('Informasi tambahan')),
      whenToSeekMedicalAttention: [],
    },
    prevention: {
      lifestyleRecommendations: asPoints(structuredPrevention?.lifestyleRecommendations ?? structuredPrevention?.lifestyle_recommendations ?? preventionPoint('Anjuran pola hidup')),
      dietaryGuidance: {
        recommended: asPoints(structuredPrevention?.recommendedFoods ?? (structuredPrevention?.diet as any)?.recommended ?? preventionPoint('Makanan yang dianjurkan')),
        limitOrAvoid: asPoints(structuredPrevention?.foodsToLimit ?? (structuredPrevention?.diet as any)?.limit_or_avoid ?? preventionPoint('Makanan yang dibatasi/dihindari')),
      },
      physicalActivity: {
        recommendation: String(structuredPrevention?.activityRecommendation ?? (Array.isArray(structuredPrevention?.physical_activity) ? structuredPrevention?.physical_activity[0] : '') ?? preventionPoint('Aktivitas fisik')[0] ?? ''),
        cautions: asPoints(structuredPrevention?.activityCautions ?? (Array.isArray(structuredPrevention?.physical_activity) ? structuredPrevention?.physical_activity.slice(1) : []) ?? preventionPoint('Aktivitas fisik').slice(1)),
      },
      preventiveHealthMeasures: [],
      routineHealthScreening: asPoints(structuredPrevention?.routineChecks ?? structuredPrevention?.routine_monitoring ?? preventionPoint('Pemeriksaan dan pemantauan rutin')).map((testName) => ({ testName, frequency: '', targetRange: '' })),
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
