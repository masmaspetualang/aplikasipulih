import React, { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, RotateCcw, XCircle } from 'lucide-react-native';
import { Palette, Radius, Spacing, Typography } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

type QuizQuestion = {
  id: string;
  question_position: number;
  question: string;
  options: Record<'A' | 'B' | 'C' | 'D', string>;
};
type Quiz = { id: string; title: string; description: string | null; quiz_questions: QuizQuestion[] };
type Result = { attempt_id: string; score_percent: number; score_category: string; correct_answers: number; total_questions: number };
type QuestionReview = {
  question_id: string;
  position: number;
  question: string;
  options: QuizQuestion['options'];
  selected_answer: 'A' | 'B' | 'C' | 'D';
  correct_answer: 'A' | 'B' | 'C' | 'D';
};

export default function QuizzesScreen() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [review, setReview] = useState<QuestionReview[]>([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useFocusEffect(useCallback(() => {
    let active = true;
    void (async () => {
      setLoading(true);
      setLoadError('');
      const { data, error } = await supabase
        .from('quizzes')
        .select('id,title,description,quiz_questions(id,position,question,options)')
        .eq('is_published', true)
        .order('created_at', { ascending: false });
      if (!active) return;
      if (error) setLoadError('Kuis belum dapat dimuat. Coba periksa koneksi Anda.');
      else setQuizzes(((data ?? []) as Quiz[]).map((quiz) => ({
        ...quiz,
        quiz_questions: [...(quiz.quiz_questions ?? [])].sort((a, b) => a.position - b.position),
      })));
      setLoading(false);
    })();
    return () => { active = false; };
  }, []));

  const startQuiz = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setAnswers({});
    setResult(null);
    setReview([]);
    setReviewError('');
    setSubmitError('');
  };

  const submitQuiz = async () => {
    if (!selectedQuiz || submitting) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const { data, error } = await supabase.rpc('submit_quiz_attempt', {
        p_quiz_id: selectedQuiz.id,
        p_answers: answers,
      });
      if (error) {
        console.warn('[QuizzesScreen] Failed to submit quiz:', error);
        const message = error.message.toLowerCase();
        if (message.includes('authenticated patient')) {
          setSubmitError('Masuk dengan akun pasien untuk mengirim hasil kuis.');
        } else if (
          error.code === 'PGRST202' ||
          message.includes('submit_quiz_attempt') ||
          message.includes('schema cache')
        ) {
          setSubmitError('Fitur penyimpanan hasil belum tersedia di Supabase. Terapkan migration kuis terbaru, lalu coba lagi.');
        } else if (message.includes('missing one or more answer keys')) {
          setSubmitError('Kuis ini belum memiliki kunci jawaban lengkap. Minta pengelola menyimpan ulang pertanyaan kuis.');
        } else {
          setSubmitError(`Server menolak jawaban: ${error.message}`);
        }
        return;
      }
      const submitted = Array.isArray(data) ? data[0] : data;
      if (!submitted) {
        setSubmitError('Server belum mengembalikan hasil kuis. Coba lagi.');
        return;
      }
      setResult(submitted as Result);
      setReviewLoading(true);
      try {
        const { data: reviewData, error: reviewRequestError } = await supabase.rpc(
          'get_quiz_attempt_review',
          { p_attempt_id: submitted.attempt_id },
        );
        if (reviewRequestError) {
          console.warn('[QuizzesScreen] Failed to load answer review:', reviewRequestError);
          setReviewError('Ulasan kunci jawaban belum tersedia. Perbarui migration Supabase kuis.');
        } else {
          setReview((reviewData ?? []) as QuestionReview[]);
        }
      } catch (reviewRequestError) {
        console.warn('[QuizzesScreen] Answer review request failed:', reviewRequestError);
        setReviewError('Ulasan jawaban belum dapat dimuat. Periksa koneksi lalu coba lagi.');
      }
    } catch (error) {
      console.warn('[QuizzesScreen] Quiz submission request failed:', error);
      setSubmitError('Koneksi ke server terputus. Periksa internet Anda, lalu coba lagi.');
    } finally {
      setReviewLoading(false);
      setSubmitting(false);
    }
  };

  const goBack = () => {
    setSelectedQuiz(null);
    setAnswers({});
    setResult(null);
    setReview([]);
    setReviewError('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconWrap}><ClipboardList size={22} color={Palette.primary} /></View>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>Kuis kesehatan</Text>
          <Text style={styles.subtitle}>Uji pemahaman dari materi Pulih</Text>
        </View>
      </View>

      {selectedQuiz ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <TouchableOpacity onPress={goBack} style={styles.backLink}>
            <ChevronLeft size={18} color={Palette.primary} /><Text style={styles.backText}>Daftar kuis</Text>
          </TouchableOpacity>
          {result ? (
            <View style={styles.resultCard}>
              <View style={styles.resultIcon}><CheckCircle2 size={28} color={Palette.success} /></View>
              <Text style={styles.resultEyebrow}>KUIS SELESAI</Text>
              <Text style={styles.resultScore}>{Number(result.score_percent).toFixed(0)}%</Text>
              <Text style={styles.resultCategory}>{result.score_category}</Text>
              <Text style={styles.resultCopy}>{result.correct_answers} dari {result.total_questions} jawaban benar</Text>
              <Text style={styles.resultNote}>Hasil Anda sudah tersimpan dan dapat ditinjau tenaga kesehatan.</Text>
              <View style={styles.reviewSection}>
                <Text style={styles.reviewTitle}>Ulasan jawaban</Text>
                {reviewLoading ? <ActivityIndicator color={Palette.primary} /> : null}
                {reviewError ? <Text style={styles.errorText}>{reviewError}</Text> : null}
                {!reviewLoading && !reviewError ? review.map((item, index) => {
                  const isCorrect = item.selected_answer === item.correct_answer;
                  return (
                    <View key={item.question_id} style={styles.reviewCard}>
                      <View style={styles.reviewHeading}>
                        {isCorrect
                          ? <CheckCircle2 size={18} color={Palette.success} />
                          : <XCircle size={18} color={Palette.danger} />}
                        <Text style={styles.reviewNumber}>Pertanyaan {index + 1}</Text>
                        <Text style={[styles.reviewStatus, isCorrect ? styles.correctText : styles.incorrectText]}>
                          {isCorrect ? 'Benar' : 'Belum tepat'}
                        </Text>
                      </View>
                      <Text style={styles.reviewQuestion}>{item.question}</Text>
                      <Text style={styles.reviewAnswer}>Jawaban Anda: {item.selected_answer}. {item.options[item.selected_answer]}</Text>
                      <Text style={styles.reviewCorrect}>Kunci jawaban: {item.correct_answer}. {item.options[item.correct_answer]}</Text>
                    </View>
                  );
                }) : null}
              </View>
              <TouchableOpacity onPress={() => startQuiz(selectedQuiz)} style={styles.primaryButton}>
                <RotateCcw size={16} color="#FFFFFF" /><Text style={styles.primaryButtonText}>Ulangi kuis</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.quizTitle}>{selectedQuiz.title}</Text>
              {selectedQuiz.description ? <Text style={styles.quizDescription}>{selectedQuiz.description}</Text> : null}
              {selectedQuiz.quiz_questions.map((question, index) => (
                <View key={question.id} style={styles.questionCard}>
                  <Text style={styles.questionNumber}>PERTANYAAN {index + 1} DARI {selectedQuiz.quiz_questions.length}</Text>
                  <Text style={styles.questionText}>{question.question}</Text>
                  {(['A', 'B', 'C', 'D'] as const).map((letter) => {
                    const active = answers[question.id] === letter;
                    return (
                      <TouchableOpacity
                        key={letter}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: active }}
                        onPress={() => setAnswers((current) => ({ ...current, [question.id]: letter }))}
                        style={[styles.option, active && styles.optionSelected]}
                      >
                        <View style={[styles.optionLetter, active && styles.optionLetterSelected]}>
                          <Text style={[styles.optionLetterText, active && styles.optionLetterTextSelected]}>{letter}</Text>
                        </View>
                        <Text style={[styles.optionText, active && styles.optionTextSelected]}>{question.options[letter]}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
              {submitError ? <Text accessibilityRole="alert" style={styles.errorText}>{submitError}</Text> : null}
              <TouchableOpacity
                disabled={submitting || Object.keys(answers).length !== selectedQuiz.quiz_questions.length}
                onPress={() => void submitQuiz()}
                style={[styles.primaryButton, (submitting || Object.keys(answers).length !== selectedQuiz.quiz_questions.length) && styles.buttonDisabled]}
              >
                {submitting ? <ActivityIndicator color="#FFFFFF" /> : <><Text style={styles.primaryButtonText}>Kirim jawaban</Text><ChevronRight size={17} color="#FFFFFF" /></>}
              </TouchableOpacity>
              {Object.keys(answers).length !== selectedQuiz.quiz_questions.length ? <Text style={styles.helperText}>Jawab semua pertanyaan sebelum mengirim.</Text> : null}
            </>
          )}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {loading ? <View style={styles.loading}><ActivityIndicator size="large" color={Palette.primary} /><Text style={styles.helperText}>Memuat kuis…</Text></View> : null}
          {!loading && loadError ? <Text style={styles.errorText}>{loadError}</Text> : null}
          {!loading && !loadError && quizzes.length === 0 ? (
            <View style={styles.emptyCard}>
              <ClipboardList size={30} color={Palette.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada kuis</Text>
              <Text style={styles.helperText}>Kuis yang diterbitkan akan muncul di sini.</Text>
            </View>
          ) : null}
          {quizzes.filter((quiz) => quiz.quiz_questions.length > 0).map((quiz) => (
            <TouchableOpacity key={quiz.id} activeOpacity={0.8} onPress={() => startQuiz(quiz)} style={styles.quizCard}>
              <View style={styles.quizCardIcon}><ClipboardList size={20} color={Palette.primary} /></View>
              <View style={styles.quizCardCopy}>
                <Text style={styles.quizCardTitle}>{quiz.title}</Text>
                {quiz.description ? <Text numberOfLines={2} style={styles.quizCardDescription}>{quiz.description}</Text> : null}
                <Text style={styles.questionCount}>{quiz.quiz_questions.length} pertanyaan</Text>
              </View>
              <ChevronRight size={18} color={Palette.textMuted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Palette.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Palette.surface, paddingHorizontal: Spacing.base, paddingTop: Spacing.lg, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Palette.border },
  iconWrap: { width: 44, height: 44, borderRadius: Radius.md, backgroundColor: Palette.primaryLight, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1 },
  title: { ...Typography.headingL, fontSize: 20, color: Palette.textPrimary },
  subtitle: { ...Typography.caption, color: Palette.textSecondary, marginTop: 2 },
  content: { padding: Spacing.base, paddingBottom: Spacing.xxxl * 2, gap: Spacing.md },
  loading: { alignItems: 'center', justifyContent: 'center', gap: Spacing.md, paddingVertical: Spacing.xxxl },
  emptyCard: { alignItems: 'center', gap: Spacing.sm, backgroundColor: Palette.surface, borderRadius: Radius.lg, padding: Spacing.xl },
  emptyTitle: { ...Typography.headingM, color: Palette.textPrimary },
  helperText: { ...Typography.caption, color: Palette.textSecondary, textAlign: 'center', marginTop: Spacing.xs },
  errorText: { ...Typography.bodyS, color: Palette.danger, backgroundColor: Palette.dangerLight, padding: Spacing.md, borderRadius: Radius.md },
  quizCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.lg, padding: Spacing.base },
  quizCardIcon: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: Palette.primaryLight, alignItems: 'center', justifyContent: 'center' },
  quizCardCopy: { flex: 1, gap: 3 },
  quizCardTitle: { ...Typography.headingS, color: Palette.textPrimary },
  quizCardDescription: { ...Typography.caption, color: Palette.textSecondary },
  questionCount: { ...Typography.caption, color: Palette.secondary, fontWeight: '700', marginTop: 2 },
  backLink: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 2 },
  backText: { ...Typography.bodyS, color: Palette.primary, fontWeight: '700' },
  quizTitle: { ...Typography.headingL, color: Palette.textPrimary },
  quizDescription: { ...Typography.bodyS, color: Palette.textSecondary, marginTop: -Spacing.sm },
  questionCard: { backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.lg, padding: Spacing.base, gap: Spacing.sm },
  questionNumber: { ...Typography.caption, color: Palette.secondary, fontWeight: '700', letterSpacing: 0.5 },
  questionText: { ...Typography.headingS, color: Palette.textPrimary, marginBottom: Spacing.xs },
  option: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, padding: Spacing.sm },
  optionSelected: { borderColor: Palette.primary, backgroundColor: Palette.primaryLight },
  optionLetter: { width: 28, height: 28, borderRadius: Radius.full, backgroundColor: Palette.background, alignItems: 'center', justifyContent: 'center' },
  optionLetterSelected: { backgroundColor: Palette.primary },
  optionLetterText: { ...Typography.caption, color: Palette.textSecondary, fontWeight: '700' },
  optionLetterTextSelected: { color: '#FFFFFF' },
  optionText: { ...Typography.bodyS, color: Palette.textPrimary, flex: 1 },
  optionTextSelected: { color: Palette.primary, fontWeight: '600' },
  primaryButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, backgroundColor: Palette.primary, borderRadius: Radius.md, paddingHorizontal: Spacing.base },
  primaryButtonText: { ...Typography.button, color: '#FFFFFF' },
  buttonDisabled: { opacity: 0.5 },
  resultCard: { alignItems: 'center', gap: Spacing.sm, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.lg, padding: Spacing.xl },
  resultIcon: { width: 56, height: 56, borderRadius: Radius.full, backgroundColor: Palette.successLight, alignItems: 'center', justifyContent: 'center' },
  resultEyebrow: { ...Typography.caption, color: Palette.secondary, fontWeight: '700', letterSpacing: 1 },
  resultScore: { fontSize: 44, lineHeight: 50, fontWeight: '800', color: Palette.primary },
  resultCategory: { ...Typography.headingM, color: Palette.textPrimary },
  resultCopy: { ...Typography.bodyM, color: Palette.textSecondary },
  resultNote: { ...Typography.caption, color: Palette.textSecondary, textAlign: 'center', marginVertical: Spacing.sm },
  reviewSection: { width: '100%', gap: Spacing.sm, marginTop: Spacing.md },
  reviewTitle: { ...Typography.headingM, color: Palette.textPrimary, textAlign: 'left', marginBottom: Spacing.xs },
  reviewCard: { alignSelf: 'stretch', borderWidth: 1, borderColor: Palette.border, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.xs, backgroundColor: Palette.background },
  reviewHeading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  reviewNumber: { ...Typography.caption, color: Palette.textSecondary, fontWeight: '700', flex: 1 },
  reviewStatus: { ...Typography.caption, fontWeight: '700' },
  correctText: { color: Palette.success },
  incorrectText: { color: Palette.danger },
  reviewQuestion: { ...Typography.bodyS, color: Palette.textPrimary, fontWeight: '600', marginVertical: Spacing.xs },
  reviewAnswer: { ...Typography.caption, color: Palette.textSecondary },
  reviewCorrect: { ...Typography.caption, color: Palette.success, fontWeight: '700' },
});
