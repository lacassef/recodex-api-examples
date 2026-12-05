/**
 * Match-clock calculator — a runnable version of the FAQ's "How do I determine
 * the match time?" algorithm (see ../FAQ.md and ../Models/Time.md).
 *
 * Supports both clock formats returned by the API:
 *   1. Continuous-clock sports (football, rugby, ...): uses `time.initial`,
 *      `time.max`, and `time.currentPeriodStartTimestamp`.
 *   2. Stop-clock sports (basketball, American football, ...): uses `time.played`,
 *      `time.periodLength`, `time.overtimeLength`, `time.totalPeriodCount`,
 *      `time.clockRunning`, and `time.playedLastUpdatedTimestamp`.
 *
 * All timestamps are UNIX seconds in UTC. Pass `now` to test deterministically;
 * in production omit it to use the real clock.
 *
 * Run:  node match_clock.js
 */

const nowSeconds = () => Math.floor(Date.now() / 1000);
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Seconds elapsed in the currently active period, or null if not live. */
function currentPeriodElapsed(event, now = nowSeconds()) {
  const start = event.time?.currentPeriodStartTimestamp;
  const isLive = event.status?.type === 'inprogress';
  if (isLive && start) return Math.max(0, now - start);
  return null;
}

/** Cumulative match seconds for continuous-clock sports, or null. */
function clockSeconds(event, now = nowSeconds()) {
  const elapsed = currentPeriodElapsed(event, now);
  if (elapsed === null) return null;
  const initial = event.time?.initial ?? 0;
  return initial + elapsed;
}

/** Seconds beyond the current period's regular ceiling (time.max), else 0. */
function addedTimeSeconds(event, now = nowSeconds()) {
  const total = clockSeconds(event, now);
  if (total === null) return 0;
  const maxSec = event.time?.max ?? 0;
  return maxSec ? Math.max(0, total - maxSec) : 0;
}

/** Format a continuous-clock string, e.g. "10:00", "57:20", or "90+2:15". */
function footballDisplay(event, now = nowSeconds()) {
  const total = clockSeconds(event, now);
  if (total === null) return event.status?.description ?? '—';

  const maxSec = event.time?.max ?? 0;
  if (total <= maxSec || maxSec === 0) {
    return mmss(total);
  }
  const added = total - maxSec;
  return `${Math.floor(maxSec / 60)}+${mmss(added)}`;
}

/** Format period and countdown clock for stop-clock sports (basketball, NFL). */
function stopClockDisplay(event, now = nowSeconds()) {
  if (event.status?.type !== 'inprogress') {
    return event.status?.description ?? '—';
  }
  const t = event.time ?? {};
  const periodLen = t.periodLength;
  let played = t.played;
  if (!periodLen || played == null) {
    return event.status?.description ?? '—';
  }

  if (t.clockRunning && t.playedLastUpdatedTimestamp) {
    played += Math.max(0, now - t.playedLastUpdatedTimestamp);
  }

  const regPeriods = t.totalPeriodCount ?? 4;
  const regTotal = regPeriods * periodLen;
  let label;
  let remaining;
  if (played < regTotal) {
    const periodIdx = Math.floor(played / periodLen) + 1;
    remaining = Math.max(0, periodLen - (played % periodLen));
    label = `Q${periodIdx}`;
  } else {
    const otLen = t.overtimeLength ?? 300;
    const otPlayed = played - regTotal;
    const otIdx = Math.floor(otPlayed / otLen) + 1;
    remaining = Math.max(0, otLen - (otPlayed % otLen));
    label = otIdx > 1 ? `OT${otIdx}` : 'OT';
  }

  return `${label} ${mmss(remaining)}`;
}

// --- Demo ------------------------------------------------------------------
if (require.main === module) {
  const firstHalf = {
    status: { code: 6, description: '1st half', type: 'inprogress' },
    lastPeriod: 'period1',
    time: { initial: 0, max: 2700, extra: 540, currentPeriodStartTimestamp: 1727861400 },
  };
  const now1h = 1727862000;
  console.log('1H elapsed:', currentPeriodElapsed(firstHalf, now1h), 's');
  console.log('1H display:', footballDisplay(firstHalf, now1h));

  const secondHalf = {
    status: { code: 7, description: '2nd half', type: 'inprogress' },
    lastPeriod: 'period2',
    time: { initial: 2700, max: 5400, extra: 540, currentPeriodStartTimestamp: 1727865000 },
  };
  console.log('2H regular:', footballDisplay(secondHalf, 1727865000 + 740));
  console.log('2H stoppage:', footballDisplay(secondHalf, 1727865000 + 2835));

  const basketballQ3 = {
    status: { code: 15, description: '3rd quarter', type: 'inprogress' },
    lastPeriod: 'period3',
    time: {
      played: 1778,
      periodLength: 600,
      overtimeLength: 300,
      totalPeriodCount: 4,
      clockRunning: false,
      playedLastUpdatedTimestamp: 1727865000,
    },
  };
  console.log('Basketball Q3:', stopClockDisplay(basketballQ3, 1727865005));
}

module.exports = {
  currentPeriodElapsed,
  clockSeconds,
  addedTimeSeconds,
  footballDisplay,
  stopClockDisplay,
};
