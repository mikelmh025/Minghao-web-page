/* Independent JavaScript implementation of the voting rules in Wang et al. (2026).
 * This file has no DOM dependencies. It works as a classic script or a Node module.
 */
(function (scope) {
  'use strict';

  const DEFAULTS = Object.freeze({ alpha: 0.5, beta: 3, position_pct: 10 });
  const MAX_BYTES = 8 * 1024 * 1024;

  function requireValue(ok, message) {
    if (!ok) throw new Error(message);
  }

  function readText(value, name, limit) {
    requireValue(typeof value === 'string' && value.trim() && value.length <= limit,
      name + ' must contain 1–' + limit + ' characters.');
    return value.trim();
  }

  function readData(data) {
    requireValue(data && typeof data === 'object' && !Array.isArray(data), 'Expected one question in a JSON object.');
    const question = readText(data.question, 'Question', 400);
    const traces = data.traces;
    requireValue(Array.isArray(traces) && traces.length >= 1 && traces.length <= 24,
      'Include 1–24 traces for one question.');
    const result = { question, traces: traces.map((row, i) => {
      const name = 'Trace ' + (i + 1);
      requireValue(row && typeof row === 'object', name + ' must be an object.');
      const extracted_answer = readText(row.extracted_answer, name + ' answer', 48);
      const confs = row.confs;
      requireValue(Array.isArray(confs) && confs.length >= 10 && confs.length <= 65536,
        name + ' needs 10–65,536 confidence values.');
      requireValue(confs.every(x => Number.isFinite(x) && x >= 0 && x <= 1000000),
        name + ' needs numeric confidence values from 0 to 1,000,000.');
      const record = { extracted_answer, confs };
      if (row.note != null) record.note = readText(row.note, name + ' note', 320);
      return record;
    }) };
    if (data.reference != null) result.reference = readText(data.reference, 'Reference', 48);
    if (data.solution != null) result.solution = readText(data.solution, 'Solution', 480);
    if (data.synthetic === true) result.synthetic = true;
    if (data.settings != null) {
      const { alpha, beta, position_pct } = data.settings;
      requireValue([0.5, 1].includes(alpha) && Number.isInteger(beta) && beta >= 0 && beta <= 30 &&
        [10, 20, 30, 40, 50].includes(position_pct), 'Choose α of 0.5 or 1, integer β from 0 to 30 and a 10–50% window in tens.');
      result.settings = { alpha, beta, position_pct };
    }
    if (data.included != null) {
      requireValue(Array.isArray(data.included) && data.included.length === traces.length &&
        data.included.every(x => typeof x === 'boolean') && data.included.some(Boolean),
        'Include one boolean per trace and keep at least one trace active.');
      result.included = data.included.slice();
    }
    // A short exponent can expand in JSON.stringify. Reserve space for the
    // longest valid control settings and inclusion mask to keep exports readable.
    const longest = { ...result, included: traces.map(() => false),
      settings: { alpha: 0.5, beta: 30, position_pct: 50 } };
    requireValue(new TextEncoder().encode(JSON.stringify(longest)).length <= MAX_BYTES,
      'This data expands beyond 8 MiB when saved. Include fewer or shorter traces.');
    return result;
  }

  function mean(values, from = 0, to = values.length) {
    let sum = 0;
    for (let i = from; i < to; i++) sum += values[i];
    return sum / (to - from);
  }

  function measure(values, settings) {
    const n = values.length;
    const size = Math.max(1, Math.floor(n * settings.position_pct / 100));
    const head = mean(values, 0, size);
    const tail = mean(values, n - size, n);
    const gain = tail - head;
    const average = mean(values);
    return { head, tail, gain, average, size, score: average + settings.beta * gain };
  }

  function compare(traces, included, settings) {
    const groups = new Map();
    const stats = traces.map((row, index) => {
      const stat = measure(row.confs, settings);
      if (included[index]) {
        const answer = row.extracted_answer;
        if (!groups.has(answer)) groups.set(answer, { answer, count: 0, sum: 0 });
        const g = groups.get(answer);
        g.count++;
        g.sum += stat.score;
      }
      return stat;
    });
    const answers = Array.from(groups.values(), g => ({
      answer: g.answer, count: g.count, average: g.sum / g.count,
      score: (g.count ** settings.alpha) * (g.sum / g.count)
    }));
    requireValue(answers.length, 'Keep at least one trace active.');
    // Map preserves input order. Both rules use the first answer on exact ties.
    function top(key) {
      const best = Math.max(...answers.map(a => a[key]));
      const leaders = answers.filter(a => a[key] === best);
      return { ...leaders[0], tied: leaders.length > 1 };
    }
    return { stats, answers, majority: top('count'), cdg: top('score') };
  }

  const api = { DEFAULTS, MAX_BYTES, readData, compare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else scope.CDG = api;
})(globalThis);
