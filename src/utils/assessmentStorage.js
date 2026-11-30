import { ASSESSMENT_CATEGORIES, QUESTIONS } from '../engine/index.js';
import { SAMPLE_DASHBOARD_DATA } from './sampleData.js';

const ASSESSMENT_STORAGE_KEY = 'privacylens_assessment_v1';

function scoreToGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'A-';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C+';
  if (score >= 50) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

function scoreToTone(score) {
  if (score >= 80) return 'green';
  if (score >= 60) return 'cyan';
  if (score >= 40) return 'warning';
  return 'danger';
}

function severityToTone(severity) {
  if (severity === 'Critical' || severity === 'High') return 'danger';
  if (severity === 'Medium') return 'warning';
  return 'cyan';
}

export function loadAssessmentState() {
  try {
    const raw = localStorage.getItem(ASSESSMENT_STORAGE_KEY);
    if (!raw) return { answers: {}, result: null, history: [] };
    const parsed = JSON.parse(raw);
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      result: parsed.result || null,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return { answers: {}, result: null, history: [] };
  }
}

export function saveAssessmentRun(answers, result) {
  const prev = loadAssessmentState();
  const timestamp = new Date().toISOString();
  const nextHistory = [
    ...prev.history.slice(-9),
    {
      label: `Run ${prev.history.length + 1}`,
      score: result.score,
      timestamp,
    },
  ];

  const payload = {
    answers,
    result: {
      ...result,
      timestamp,
    },
    history: nextHistory,
  };

  try {
    localStorage.setItem(ASSESSMENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }

  return payload;
}

export function clearAssessmentState() {
  try {
    localStorage.removeItem(ASSESSMENT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const ADVISOR_HISTORY_STORAGE_KEY = 'privacylens_advisor_history_v1';
export const PREFERENCES_STORAGE_KEY = 'privacylens_preferences_v1';

export function clearAdvisorHistory() {
  try {
    localStorage.removeItem(ADVISOR_HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function clearPreferences() {
  try {
    localStorage.removeItem(PREFERENCES_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function buildDashboardData() {
  const { result, history } = loadAssessmentState();

  if (!result) {
    return SAMPLE_DASHBOARD_DATA;
  }

  const categoryList = ASSESSMENT_CATEGORIES.map((meta) => {
    const cat = result.categories[meta.id];
    const score = cat ? cat.score : 0;
    const tone = scoreToTone(score);
    return {
      id: meta.id,
      title: meta.name,
      score,
      weightPercent: Math.round(meta.weight * 100),
      status: cat?.status || result.riskLevel,
      tone,
      checksPassed: `${cat?.answeredCount ?? 0} / ${cat?.totalQuestions ?? 0}`,
      highlight: meta.description,
    };
  });

  const criticalCount = result.risks.filter((r) => r.severity === 'Critical').length;
  const highCount = result.risks.filter((r) => r.severity === 'High').length;
  const mediumCount = result.risks.filter((r) => r.severity === 'Medium').length;
  const lowCount = result.risks.filter((r) => r.severity === 'Low').length;
  const strongCategories = categoryList.filter((c) => c.score >= 80).length;

  const formattedTime = result.timestamp
    ? new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  const mappedRecommendations =
    result.recommendations.length > 0
      ? result.recommendations.map((rec) => ({
          id: rec.id,
          title: rec.title,
          priority: rec.severity,
          tone: severityToTone(rec.severity),
          category: rec.category,
          description: rec.suggestedAction,
          explanation: rec.explanation,
          impact: `${rec.severity} risk`,
        }))
      : [
          {
            id: 'rec_all_clear',
            title: 'Maintain Current Privacy Posture',
            priority: 'Low',
            tone: 'cyan',
            category: 'All Categories',
            description: 'No major privacy weaknesses were flagged in your latest self-assessment.',
            explanation: 'Continue reviewing permissions and 2FA settings periodically.',
            impact: 'Optimal',
          },
        ];

  const mappedRisks = result.risks.map((risk) => ({
    ...risk,
    tone: severityToTone(risk.severity),
  }));

  return {
    isSample: false,
    lastUpdatedLabel: `Assessed at ${formattedTime}`,
    overallScore: result.score,
    grade: scoreToGrade(result.score),
    riskStatus: {
      level: result.riskLevel,
      tone: scoreToTone(result.score) === 'cyan' ? 'warning' : scoreToTone(result.score),
      summary: `${result.risks.length} finding(s) identified across ${QUESTIONS.length} self-assessment questions`,
      delta: `${strongCategories}/${categoryList.length} strong`,
    },
    protectionOverview: categoryList.slice(0, 4).map((cat) => ({
      id: cat.id,
      label: cat.title,
      value: `${cat.score}%`,
      detail: `${cat.weightPercent}% weight · ${cat.status}`,
      tone: cat.tone,
    })),
    categories: categoryList,
    risks: mappedRisks,
    recommendations: mappedRecommendations,
    analyticsStats: {
      metrics: [
        { label: 'Score', value: `${result.score}`, tone: scoreToTone(result.score) },
        { label: 'Questions', value: `${QUESTIONS.length}`, tone: 'neutral' },
        { label: 'Findings', value: `${result.risks.length}`, tone: result.risks.length > 0 ? 'warning' : 'green' },
        { label: 'Critical', value: `${criticalCount}`, tone: criticalCount > 0 ? 'danger' : 'green' },
        { label: 'High', value: `${highCount}`, tone: highCount > 0 ? 'danger' : 'green' },
        { label: 'Medium', value: `${mediumCount}`, tone: mediumCount > 0 ? 'warning' : 'neutral' },
        { label: 'Low', value: `${lowCount}`, tone: 'cyan' },
        { label: 'Strong Cat', value: `${strongCategories}/6`, tone: 'green' },
        { label: 'Runs Saved', value: `${history.length}`, tone: 'purple' },
      ],
      trend: history.length > 0 ? history : [{ label: 'Current', score: result.score }],
    },
  };
}
