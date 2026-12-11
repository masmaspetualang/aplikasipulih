import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AlertTriangle,
  CheckCircle,
  Activity,
  HeartHandshake,
  ShieldAlert,
  Info,
  Pill,
} from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { DiseaseEducation, EducationSectionTab } from '@/types/education';
import { useLanguage } from '@/context/LanguageContext';

interface ArticleContentProps {
  disease: DiseaseEducation;
  activeTab: EducationSectionTab;
}

export const ArticleContent: React.FC<ArticleContentProps> = ({ disease, activeTab }) => {
  const { t } = useLanguage();

  return (
    <View style={styles.container}>
      {/* Medical Demonstration Notice */}
      <View style={styles.disclaimerBanner}>
        <Info size={16} color={Palette.info} style={{ marginRight: 8, marginTop: 2 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.disclaimerTitle}>{t.education.clinicalNoticeTitle}</Text>
          <Text style={styles.disclaimerText}>{t.education.clinicalNoticeText}</Text>
        </View>
      </View>

      {/* SECTION 1: EDUCATION */}
      {activeTab === 'education' && (
        <View style={styles.sectionBody}>
          <Text style={styles.sectionHeaderTitle}>{t.education.section1}</Text>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Pengertian</Text>
            <Text style={styles.paragraph}>{disease.education.definition}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Penyebab</Text>
            {disease.education.causes.map((cause, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{cause}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Faktor risiko</Text>
            {disease.education.riskFactors.map((rf, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{rf}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Tanda dan gejala</Text>
            <Text style={styles.subHeading}>Gejala utama:</Text>
            {disease.education.symptoms.primary.map((symp, idx) => (
              <View key={`pri-${idx}`} style={styles.bulletRow}>
                <CheckCircle size={14} color={Palette.secondary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{symp}</Text>
              </View>
            ))}

            <Text style={[styles.subHeading, { marginTop: Spacing.md }]}>
              Gejala lanjutan atau penyerta:
            </Text>
            {disease.education.symptoms.secondary.map((symp, idx) => (
              <View key={`sec-${idx}`} style={styles.bulletRow}>
                <Activity size={14} color={Palette.textSecondary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{symp}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Komplikasi</Text>
            {disease.education.complications.map((comp, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <AlertTriangle size={14} color={Palette.warning} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{comp}</Text>
              </View>
            ))}
          </View>

          {(disease.education.additionalContent ?? []).length > 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Informasi tambahan</Text>
              {(disease.education.additionalContent ?? []).map((item, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          ) : null}

        </View>
      )}

      {/* SECTION 2: PREVENTION */}
      {activeTab === 'prevention' && (
        <View style={styles.sectionBody}>
          <Text style={styles.sectionHeaderTitle}>{t.education.section2}</Text>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Anjuran pola hidup berdasarkan bukti</Text>
            {disease.prevention.lifestyleRecommendations.map((rec, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <CheckCircle size={14} color={Palette.primary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{rec}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Panduan pola makan</Text>

            <Text style={styles.subHeadingGreen}>Pilihan yang dianjurkan:</Text>
            {disease.prevention.dietaryGuidance.recommended.map((item, idx) => (
              <View key={`rec-${idx}`} style={styles.bulletRow}>
                <CheckCircle size={14} color={Palette.success} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}

            <Text style={[styles.subHeadingRed, { marginTop: Spacing.md }]}>
              Yang perlu dibatasi atau dihindari:
            </Text>
            {disease.prevention.dietaryGuidance.limitOrAvoid.map((item, idx) => (
              <View key={`lim-${idx}`} style={styles.bulletRow}>
                <AlertTriangle size={14} color={Palette.danger} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Aktivitas fisik</Text>
            <Text style={styles.paragraph}>{disease.prevention.physicalActivity.recommendation}</Text>

            <Text style={[styles.subHeading, { marginTop: Spacing.sm }]}>Hal yang perlu diperhatikan saat berolahraga:</Text>
            {disease.prevention.physicalActivity.cautions.map((caut, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{caut}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Pemeriksaan dan pemantauan rutin</Text>
            {disease.prevention.routineHealthScreening.map((screen, idx) => (
              <View key={idx} style={styles.screeningBox}>
                <Text style={styles.screeningTestName}>{screen.testName}</Text>
                <View style={styles.screeningMetaRow}>
                  {screen.frequency ? <Text style={styles.screeningMetaLabel}>
                    Frekuensi: <Text style={styles.screeningMetaVal}>{screen.frequency}</Text>
                  </Text> : null}
                  {screen.targetRange ? <Text style={styles.screeningMetaLabel}>
                    Sasaran: <Text style={styles.screeningMetaTarget}>{screen.targetRange}</Text>
                  </Text> : null}
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Legacy classification and treatment content is intentionally not shown in patient education. */}
      {false && activeTab === 'education' && (
        <View style={styles.sectionBody}>
          <Text style={styles.sectionHeaderTitle}>{t.education.section3}</Text>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Gambaran umum</Text>
            <Text style={styles.paragraph}>{disease.classification.overview}</Text>
          </View>

          {disease.classification.types.map((type, idx) => (
            <View key={idx} style={styles.card}>
              <View style={styles.typeHeaderBadge}>
                <Text style={styles.typeIndexLabel}>Tipe {idx + 1}</Text>
                <Text style={styles.typeName}>{type.name}</Text>
              </View>
              <Text style={styles.paragraph}>{type.description}</Text>

              <Text style={styles.subHeading}>Karakteristik utama:</Text>
              {type.characteristics.map((char, cIdx) => (
                <View key={cIdx} style={styles.bulletRow}>
                  <View style={styles.bulletDot} />
                  <Text style={styles.bulletText}>{char}</Text>
                </View>
              ))}

              {type.diagnosticCriteria && (
                <View style={styles.criteriaBox}>
                  <Text style={styles.criteriaLabel}>Kriteria diagnosis:</Text>
                  <Text style={styles.criteriaValue}>{type.diagnosticCriteria}</Text>
                </View>
              )}
            </View>
          ))}

          <View style={styles.noteCard}>
            <Text style={styles.noteHeader}>Catatan pembeda diagnosis</Text>
            <Text style={styles.paragraph}>{disease.classification.comparisonNotes}</Text>
          </View>
        </View>
      )}

      {/* SECTION 4: PHARMACOTHERAPY */}
      {false && activeTab === 'prevention' && (
        <View style={styles.sectionBody}>
          <Text style={styles.sectionHeaderTitle}>{t.education.section4}</Text>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Tujuan pengobatan</Text>
            {disease.pharmacotherapy.treatmentObjectives.map((obj, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <CheckCircle size={14} color={Palette.primary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{obj}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Penanganan tanpa obat</Text>
            {disease.pharmacotherapy.nonPharmacological.map((np, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <HeartHandshake size={14} color={Palette.secondary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{np}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Regimen dan golongan obat</Text>
            <Text style={[styles.paragraph, { marginBottom: Spacing.md }]}>
              {disease.pharmacotherapy.pharmacologicalOverview}
            </Text>

            {disease.pharmacotherapy.drugClasses.map((dc, idx) => (
              <View key={idx} style={styles.drugClassContainer}>
                <View style={styles.drugClassHeaderRow}>
                  <Pill size={16} color={Palette.primary} style={{ marginRight: 6 }} />
                  <Text style={styles.drugClassName}>{dc.className}</Text>
                </View>

                <View style={styles.drugDetailBlock}>
                  <Text style={styles.drugDetailLabel}>Cara kerja:</Text>
                  <Text style={styles.drugDetailValue}>{dc.mechanism}</Text>
                </View>

                <View style={styles.drugDetailBlock}>
                  <Text style={styles.drugDetailLabel}>Contoh obat:</Text>
                  <Text style={styles.drugDetailTagText}>{dc.examples.join(', ')}</Text>
                </View>

                <View style={styles.drugDetailBlock}>
                  <Text style={styles.drugDetailLabel}>Kegunaan utama:</Text>
                  <Text style={styles.drugDetailValue}>{dc.indications}</Text>
                </View>

                <View style={styles.drugDetailBlock}>
                  <Text style={styles.drugDetailLabel}>Efek samping yang umum:</Text>
                  <Text style={styles.drugDetailWarning}>{dc.commonSideEffects.join(', ')}</Text>
                </View>

                <View style={styles.drugDetailBlock}>
                  <Text style={styles.drugDetailLabel}>Kondisi yang tidak dianjurkan:</Text>
                  <Text style={styles.drugDetailDanger}>{dc.contraindications.join(', ')}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={[styles.card, styles.alertCard]}>
            <View style={styles.alertHeaderRow}>
              <ShieldAlert size={18} color={Palette.danger} style={{ marginRight: 6 }} />
              <Text style={styles.alertCardHeader}>Peringatan interaksi antarobat</Text>
            </View>
            {disease.pharmacotherapy.drugInteractionsWarning.map((warn, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={[styles.bulletDot, { backgroundColor: Palette.danger }]} />
                <Text style={[styles.bulletText, { color: Palette.textPrimary, fontWeight: '500' }]}>
                  {warn}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardHeader}>Pemantauan pengobatan lanjutan</Text>
            {disease.pharmacotherapy.treatmentMonitoring.map((mon, idx) => (
              <View key={idx} style={styles.bulletRow}>
                <CheckCircle size={14} color={Palette.secondary} style={styles.bulletIcon} />
                <Text style={styles.bulletText}>{mon}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.base,
  },
  disclaimerBanner: {
    flexDirection: 'row',
    backgroundColor: Palette.infoLight,
    borderWidth: 1,
    borderColor: '#BDDBE6',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  disclaimerTitle: {
    ...Typography.headingS,
    fontSize: 13,
    color: Palette.info,
    marginBottom: 2,
  },
  disclaimerText: {
    ...Typography.caption,
    color: Palette.textSecondary,
    lineHeight: 17,
  },
  sectionBody: {
    gap: Spacing.md,
  },
  sectionHeaderTitle: {
    ...Typography.headingM,
    color: Palette.primary,
    marginBottom: Spacing.xs,
  },
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.base,
  },
  cardHeader: {
    ...Typography.headingS,
    color: Palette.textPrimary,
    marginBottom: Spacing.sm,
  },
  paragraph: {
    ...Typography.bodyM,
    color: Palette.textPrimary,
    lineHeight: 22,
  },
  subHeading: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.textPrimary,
    marginBottom: 6,
    marginTop: 4,
  },
  subHeadingGreen: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.success,
    marginBottom: 6,
    marginTop: 4,
  },
  subHeadingRed: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.danger,
    marginBottom: 6,
    marginTop: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Palette.primary,
    marginTop: 8,
    marginRight: 10,
  },
  bulletIcon: {
    marginTop: 3,
    marginRight: 8,
  },
  bulletText: {
    flex: 1,
    ...Typography.bodyM,
    color: Palette.textPrimary,
    lineHeight: 21,
  },
  alertCard: {
    borderColor: '#F8C8C7',
    backgroundColor: Palette.dangerLight,
  },
  alertHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  alertCardHeader: {
    ...Typography.headingS,
    color: Palette.danger,
  },
  screeningBox: {
    backgroundColor: Palette.background,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  screeningTestName: {
    ...Typography.bodyS,
    fontWeight: '700',
    color: Palette.textPrimary,
    marginBottom: 4,
  },
  screeningMetaRow: {
    gap: 4,
  },
  screeningMetaLabel: {
    ...Typography.caption,
    color: Palette.textSecondary,
  },
  screeningMetaVal: {
    fontWeight: '600',
    color: Palette.textPrimary,
  },
  screeningMetaTarget: {
    fontWeight: '600',
    color: Palette.secondary,
  },
  typeHeaderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
    gap: Spacing.sm,
  },
  typeIndexLabel: {
    backgroundColor: Palette.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    fontSize: 11,
    fontWeight: '700',
    color: Palette.primary,
  },
  typeName: {
    ...Typography.headingS,
    color: Palette.textPrimary,
    flex: 1,
  },
  criteriaBox: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Palette.background,
    borderRadius: Radius.sm,
    borderLeftWidth: 3,
    borderLeftColor: Palette.secondary,
  },
  criteriaLabel: {
    ...Typography.caption,
    fontWeight: '700',
    color: Palette.secondary,
    marginBottom: 2,
  },
  criteriaValue: {
    ...Typography.caption,
    color: Palette.textPrimary,
  },
  noteCard: {
    backgroundColor: Palette.primaryLight,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.accent,
    padding: Spacing.base,
  },
  noteHeader: {
    ...Typography.headingS,
    color: Palette.primary,
    marginBottom: Spacing.xs,
  },
  drugClassContainer: {
    backgroundColor: Palette.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Palette.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  drugClassHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  drugClassName: {
    ...Typography.headingS,
    color: Palette.primary,
  },
  drugDetailBlock: {
    marginBottom: 6,
  },
  drugDetailLabel: {
    ...Typography.caption,
    fontWeight: '600',
    color: Palette.textSecondary,
  },
  drugDetailValue: {
    ...Typography.bodyS,
    color: Palette.textPrimary,
    marginTop: 1,
  },
  drugDetailTagText: {
    ...Typography.bodyS,
    fontWeight: '600',
    color: Palette.primary,
    marginTop: 1,
  },
  drugDetailWarning: {
    ...Typography.bodyS,
    color: Palette.warning,
    fontWeight: '500',
    marginTop: 1,
  },
  drugDetailDanger: {
    ...Typography.bodyS,
    color: Palette.danger,
    fontWeight: '500',
    marginTop: 1,
  },
});
