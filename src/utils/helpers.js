export const MIN_ATTENDANCE_THRESHOLD = 75;

export function calcAttendancePct(attended, total) {
  if (!total || total <= 0) return 0;
  return Math.round((attended / total) * 1000) / 10;
}

/**
 * Computes how many upcoming classes a student can safely skip
 * or must attend consecutively to maintain >= 75% attendance.
 */
export function getAttendanceMargin(attended, total, targetPct = MIN_ATTENDANCE_THRESHOLD) {
  if (!total || total <= 0) {
    return { status: 'neutral', text: 'No classes recorded yet', badge: 'secondary' };
  }
  const pct = (attended / total) * 100;
  const ratio = targetPct / 100;

  if (pct >= targetPct) {
    const canSkip = Math.floor((attended - ratio * total) / ratio);
    if (canSkip <= 0) {
      return {
        status: 'borderline',
        text: 'On edge — attend next class to stay safe',
        badge: 'warning',
      };
    }
    return {
      status: 'safe',
      text: `Safe — can skip ${canSkip} class${canSkip > 1 ? 'es' : ''}`,
      badge: 'success',
    };
  }

  const mustAttend = Math.ceil((ratio * total - attended) / (1 - ratio));
  return {
    status: 'danger',
    text: `Alert — attend next ${mustAttend} class${mustAttend > 1 ? 'es' : ''} in a row`,
    badge: 'danger',
  };
}

export function getOverallAttendance(subjects = []) {
  const totals = subjects.reduce(
    (acc, item) => {
      acc.attended += Number(item.attended || 0);
      acc.total += Number(item.total || 0);
      return acc;
    },
    { attended: 0, total: 0 }
  );
  return {
    ...totals,
    percentage: calcAttendancePct(totals.attended, totals.total),
  };
}

const TOXIC_WORDS = ['idiot', 'stupid', 'hate', 'trash', 'loser', 'kill', 'harass', 'bully'];
const STRESS_WORDS = ['overwhelmed', 'depressed', 'anxious', 'panic', 'hopeless', 'burnout', 'stressed', 'give up'];

/**
 * Client-side moderation guardrail for anonymous peer posts.
 */
export function analyzePostGuardrails(text) {
  const lower = (text || '').toLowerCase();
  const hasToxic = TOXIC_WORDS.some((word) => lower.includes(word));
  const needsSupport = STRESS_WORDS.some((word) => lower.includes(word));
  return {
    hasToxic,
    needsSupport,
  };
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
