import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import BentoCard from '../components/BentoCard';
import {
  ASSESSMENT_CATEGORIES,
  QUESTIONS,
  analyzePrivacy,
  validateAnswers,
} from '../engine/index.js';
import {
  clearAssessmentState,
  loadAssessmentState,
  saveAssessmentRun,
} from '../utils/assessmentStorage.js';

const CATEGORY_MAP = new Map(ASSESSMENT_CATEGORIES.map((c) => [c.id, c]));

const SEVERITY_STYLE = {
  Critical: 'bg-[#ECD5D2] text-[#8E3F37] border-[#B85C52]/45',
  High: 'bg-[#EBD6C3] text-[#7D4F2D] border-[#C99B70]/50',
  Medium: 'bg-[#E9DDC7] text-[#6B563E] border-[#C99B70]/40',
  Low: 'bg-[#D3DED4] text-[#34483F] border-[#769F98]/45',
};

export default function AuditPage() {
  const navigate = useNavigate();
  const initialState = loadAssessmentState();

  const [answers, setAnswers] = useState(() => initialState.answers || {});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [validationError, setValidationError] = useState('');
  const [result, setResult] = useState(() => initialState.result || null);
  const [showSummary, setShowSummary] = useState(() => Boolean(initialState.result));

  const currentQuestion = QUESTIONS[currentIndex];
  const currentCategory = CATEGORY_MAP.get(currentQuestion.categoryId);
  const answeredCount = QUESTIONS.filter((q) => Boolean(answers[q.id])).length;
  const progressPercent = Math.round(((currentIndex + 1) / QUESTIONS.length) * 100);

  const handleSelectOption = (value) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    setValidationError('');
  };

  const handlePrev = () => {
    setValidationError('');
    setCurrentIndex((idx) => Math.max(0, idx - 1));
  };

  const handleNext = () => {
    if (!answers[currentQuestion.id]) {
      setValidationError('Please select an option before moving to the next question.');
      return;
    }
    setValidationError('');
    setCurrentIndex((idx) => Math.min(QUESTIONS.length - 1, idx + 1));
  };

  const handleSubmit = () => {
    const check = validateAnswers(answers);
    if (!check.valid) {
      setValidationError(check.errors[0] || 'Please complete all questions before submitting.');
      if (check.missingIds.length > 0) {
        const firstMissingIdx = QUESTIONS.findIndex((q) => q.id === check.missingIds[0]);
        if (firstMissingIdx >= 0) setCurrentIndex(firstMissingIdx);
      }
      return;
    }

    const analysis = analyzePrivacy(answers);
    const saved = saveAssessmentRun(answers, analysis);
    setResult(saved.result);
    setShowSummary(true);
    setValidationError('');
  };

  const handleRetake = () => {
    clearAssessmentState();
    setAnswers({});
    setResult(null);
    setShowSummary(false);
    setCurrentIndex(0);
    setValidationError('');
  };

  if (showSummary && result) {
    return (
      <BentoCard className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#78857B] hover:text-[#34483F] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>

            <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#D3DED4] text-[#34483F] border border-[#769F98]/45">
              Saved to LocalStorage
            </span>
          </div>

          {/* Visual Storytelling Results Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 rounded-[24px] surface-beige p-6 flex flex-col justify-between relative overflow-hidden">
              <svg
                viewBox="0 0 400 120"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-24 opacity-60"
              >
                <path
                  d="M0,70 C90,25 180,95 280,50 C340,25 375,55 400,45 L400,120 L0,120 Z"
                  fill="#C99B70"
                  fillOpacity="0.2"
                />
              </svg>

              <div className="relative z-10">
                <p className="text-[11px] uppercase tracking-widest text-[#78857B] font-semibold">
                  Assessment Complete
                </p>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-5xl font-extrabold text-[#34483F] tabular-nums">
                    {result.score}
                  </span>
                  <span className="text-base font-semibold text-[#78857B]">/ 100</span>
                </div>
                <span className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#E9EEE7] text-[#34483F] border border-[#C99B70]/45">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#769F98]" />
                  {result.riskLevel}
                </span>
              </div>

              <p className="relative z-10 text-xs text-[#78857B] mt-5 leading-relaxed">
                Prototype classification derived from your {QUESTIONS.length} self-assessment
                responses across six weighted privacy domains.
              </p>
            </div>

            {/* Category-Wise Scores */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ASSESSMENT_CATEGORIES.map((cat) => {
                const catData = result.categories[cat.id];
                const score = catData?.score ?? 0;
                return (
                  <div
                    key={cat.id}
                    className="rounded-[20px] surface-recessed p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#34443B]">{cat.name}</span>
                      <span className="text-sm font-extrabold text-[#34483F] tabular-nums">
                        {score}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E9EEE7] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${score}%`,
                          backgroundColor:
                            score >= 80
                              ? '#34483F'
                              : score >= 60
                                ? '#769F98'
                                : score >= 40
                                  ? '#C99B70'
                                  : '#B85C52',
                        }}
                      />
                    </div>
                    <p className="text-[11px] text-[#78857B]">
                      {Math.round(cat.weight * 100)}% weight · {catData?.status}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Identified Risks & Personalized Recommendations */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <h2 className="text-sm font-bold text-[#34443B] mb-2.5 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#C99B70]" />
                Identified Risks ({result.risks.length})
              </h2>
              {result.risks.length === 0 ? (
                <div className="rounded-[20px] surface-recessed p-4 text-xs text-[#34483F]">
                  No privacy weaknesses were flagged in your responses.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {result.risks.slice(0, 4).map((risk) => (
                    <div key={risk.id} className="rounded-[18px] surface-recessed p-3.5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-[#34443B]">{risk.title}</span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            SEVERITY_STYLE[risk.severity] || SEVERITY_STYLE.Medium
                          }`}
                        >
                          {risk.severity}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#78857B] leading-snug">{risk.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#34443B] mb-2.5 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#34483F]" />
                Personalized Recommendations ({result.recommendations.length})
              </h2>
              {result.recommendations.length === 0 ? (
                <div className="rounded-[20px] surface-recessed p-4 text-xs text-[#34483F]">
                  Keep up your current privacy habits and review permissions periodically.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {result.recommendations.slice(0, 4).map((rec) => (
                    <div key={rec.id} className="rounded-[18px] surface-beige p-3.5">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-[#34443B]">{rec.title}</span>
                        <span className="text-[10px] font-semibold text-[#78857B]">
                          {rec.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#34443B]/85 leading-snug">
                        {rec.suggestedAction}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#A8BDB0]/40 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleRetake}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full surface-recessed text-xs font-semibold text-[#34443B] hover:border-[#769F98] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retake Assessment
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34483F] text-[#E9EEE7] text-xs font-semibold shadow-[0_10px_22px_-10px_rgba(52,72,63,0.55)] hover:bg-[#2B3C34] transition-colors cursor-pointer"
          >
            <span>View Updated Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </BentoCard>
    );
  }

  return (
    <BentoCard className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
      <div>
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#78857B] hover:text-[#34483F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>

          <div className="bento-pill px-3 py-1 rounded-full flex items-center gap-2 text-xs font-medium text-[#34443B]">
            <ShieldCheck className="w-4 h-4 text-[#769F98]" />
            <span>
              {answeredCount} of {QUESTIONS.length} answered
            </span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {ASSESSMENT_CATEGORIES.map((cat) => {
            const isCurrent = cat.id === currentQuestion.categoryId;
            const catQuestions = QUESTIONS.filter((q) => q.categoryId === cat.id);
            const catDone = catQuestions.every((q) => Boolean(answers[q.id]));
            const firstIdx = QUESTIONS.findIndex((q) => q.categoryId === cat.id);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setValidationError('');
                  setCurrentIndex(firstIdx);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-[#34483F] text-[#E9EEE7] border-[#34483F]'
                    : catDone
                      ? 'bg-[#D3DED4] text-[#34483F] border-[#769F98]/50'
                      : 'bg-[#E9EEE7] text-[#78857B] border-[#A8BDB0]/45 hover:text-[#34443B]'
                }`}
              >
                {catDone && <CheckCircle2 className="w-3 h-3" />}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#78857B] mb-1.5">
            <span>
              Question {currentIndex + 1} of {QUESTIONS.length} · {currentCategory?.name} (
              {Math.round((currentCategory?.weight || 0) * 100)}%)
            </span>
            <span className="tabular-nums font-semibold text-[#34443B]">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full surface-recessed overflow-hidden">
            <div
              className="h-full rounded-full bg-[#769F98] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="rounded-[24px] surface-beige p-5 sm:p-6 mb-4">
          <h1 className="text-lg sm:text-xl font-bold text-[#34443B] leading-snug">
            {currentQuestion.prompt}
          </h1>
          <p className="text-xs text-[#78857B] mt-1.5">{currentQuestion.helpText}</p>
        </div>

        {/* Answer Options */}
        <div className="flex flex-col gap-2.5">
          {currentQuestion.options.map((opt) => {
            const selected = answers[currentQuestion.id] === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectOption(opt.value)}
                className={`w-full text-left rounded-[18px] p-4 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  selected
                    ? 'bg-[#D3DED4] border-[#34483F] text-[#34483F] shadow-[0_8px_18px_-10px_rgba(52,72,63,0.35)]'
                    : 'bg-[#EFF3ED] border-[#A8BDB0]/45 text-[#34443B] hover:border-[#769F98] hover:bg-[#E4ECE3]'
                }`}
              >
                <span className="text-xs sm:text-sm font-medium">{opt.label}</span>
                <span
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    selected ? 'border-[#34483F] bg-[#34483F]' : 'border-[#A8BDB0] bg-[#E9EEE7]'
                  }`}
                >
                  {selected && <span className="w-2 h-2 rounded-full bg-[#E9EEE7]" />}
                </span>
              </button>
            );
          })}
        </div>

        {validationError && (
          <div className="mt-4 rounded-[16px] bg-[#ECD5D2] border border-[#B85C52]/45 px-4 py-2.5 flex items-center gap-2 text-xs text-[#8E3F37] font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#B85C52]" />
            <span>{validationError}</span>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-[#A8BDB0]/40 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full surface-recessed disabled:opacity-40 disabled:pointer-events-none text-xs font-semibold text-[#34443B] hover:border-[#769F98] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        <div className="flex items-center gap-2.5">
          {currentIndex < QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34483F] text-[#E9EEE7] text-xs font-semibold shadow-[0_10px_22px_-10px_rgba(52,72,63,0.55)] hover:bg-[#2B3C34] transition-colors cursor-pointer"
            >
              <span>Next Question</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34483F] text-[#E9EEE7] text-xs font-semibold shadow-[0_10px_22px_-10px_rgba(52,72,63,0.55)] hover:bg-[#2B3C34] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E9DDC7]" />
              <span>Analyze & Save Results</span>
            </button>
          )}
        </div>
      </div>
    </BentoCard>
  );
}
