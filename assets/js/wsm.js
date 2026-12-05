/* ============================================================
   DSS University — Weighted Sum Model (WSM) Engine (Model Base)
   ============================================================ */

const TIE_EPSILON = 0.0001;

/**
 * Calculate WSM results from evaluations, criteria, and specializations.
 * Mirrors models/WSMModel.php so client-side What-If sensitivity simulations
 * match server-side calculations identically.
 *
 * @param {Object[]} evaluations     - Array of { specialization_id, criterion_id, score }
 * @param {Object[]} criteria        - Array of { id, name, type ('maximize'|'minimize'), weight }
 * @param {Object[]} specializations - Array of { id, code?, name }
 * @param {Object}   [weightOverrides] - Optional map { [criterionId]: weight } for What-If simulation
 * @returns {Object} Full WSM decision matrix, normalized/weighted breakdowns, rankings, and tie metadata
 */
function calculateWSM(evaluations, criteria, specializations, weightOverrides = null) {
  if (!evaluations?.length || !criteria?.length || !specializations?.length) {
    return {
      ranked: [],
      matrix: {},
      normalized: {},
      weighted: {},
      columnStats: {},
      criteriaUsed: [],
      weightsSummary: { rawSum: 0, isValidSum: false, autoNormalized: false },
      hasTies: false,
      firstPlaceTie: false,
      tiedItems: [],
      topTiedItems: [],
      tieGroups: [],
      isComplete: false,
      missingCount: (specializations?.length || 0) * (criteria?.length || 0),
    };
  }

  // 1. Prepare criteria & normalize weights if sum != 1.00
  let rawWeightSum = 0;
  const effectiveCriteria = criteria.map((c) => {
    const override = weightOverrides && weightOverrides[c.id] !== undefined
      ? Number(weightOverrides[c.id])
      : Number(c.weight);
    const w = Math.max(0, Number.isFinite(override) ? override : 0);
    rawWeightSum += w;
    return { ...c, weight: Math.round(w * 10000) / 10000 };
  });

  const isValidSum = Math.abs(rawWeightSum - 1.0) <= 0.001;
  const critCount = effectiveCriteria.length;
  const criteriaUsed = effectiveCriteria.map((c) => ({
    ...c,
    normalizedWeight: rawWeightSum > 0 ? c.weight / rawWeightSum : (critCount > 0 ? 1 / critCount : 0),
  }));

  // 2. Build evaluation matrix: matrix[specId][critId] = raw score
  const matrix = {};
  specializations.forEach((s) => {
    matrix[s.id] = {};
    criteriaUsed.forEach((c) => {
      matrix[s.id][c.id] = 0;
    });
  });

  evaluations.forEach((ev) => {
    if (matrix[ev.specialization_id] !== undefined && matrix[ev.specialization_id][ev.criterion_id] !== undefined) {
      matrix[ev.specialization_id][ev.criterion_id] = Number(ev.score) || 0;
    }
  });

  // 3. Find max and min per criterion column (over positive values) & check completeness
  const columnStats = {};
  let missingCount = 0;
  criteriaUsed.forEach((c) => {
    const values = specializations.map((s) => matrix[s.id][c.id]).filter((v) => v > 0);
    missingCount += specializations.length - values.length;
    columnStats[c.id] = {
      max: values.length ? Math.max(...values) : 1,
      min: values.length ? Math.min(...values) : 1,
    };
  });

  // 4. Normalize (Maximize: x / max, Minimize: min / x)
  const normalized = {};
  specializations.forEach((s) => {
    normalized[s.id] = {};
    criteriaUsed.forEach((c) => {
      const value = matrix[s.id][c.id];
      const { max, min } = columnStats[c.id];

      if (value <= 0) {
        normalized[s.id][c.id] = 0;
      } else if (c.type === 'minimize') {
        normalized[s.id][c.id] = min / value;
      } else {
        normalized[s.id][c.id] = value / max;
      }
    });
  });

  // 5. Compute weighted scores (Notes ponderees) & overall score
  const weighted = {};
  specializations.forEach((s) => {
    weighted[s.id] = {};
    criteriaUsed.forEach((c) => {
      weighted[s.id][c.id] = normalized[s.id][c.id] * c.normalizedWeight;
    });
  });

  const scores = specializations.map((s) => {
    const totalScore = criteriaUsed.reduce((sum, c) => sum + weighted[s.id][c.id], 0);
    const roundedScore = Math.round(totalScore * 10000) / 10000;
    return {
      specialization_id: s.id,
      specialization_code: s.code || '',
      specialization_name: s.name,
      score: roundedScore,
      score10: Math.round(roundedScore * 10 * 100) / 100,
      scorePct: Math.round(roundedScore * 100 * 100) / 100,
      criteriaScores: { ...weighted[s.id] },
      rawScores: { ...matrix[s.id] },
      normalizedScores: { ...normalized[s.id] },
      rank: 0,
      isTied: false,
    };
  });

  // 6. Sort descending (deterministic tie-break by code ASC)
  scores.sort((a, b) => {
    const diff = b.score - a.score;
    if (Math.abs(diff) >= TIE_EPSILON) return diff > 0 ? 1 : -1;
    return String(a.specialization_code).localeCompare(String(b.specialization_code));
  });

  // 7. Assign competition ranks (1, 1, 3...) & detect ties
  let hasTies = false;
  const tieGroupsMap = {};

  for (let i = 0; i < scores.length; i++) {
    if (i > 0 && Math.abs(scores[i].score - scores[i - 1].score) < TIE_EPSILON) {
      scores[i].rank = scores[i - 1].rank;
      scores[i].isTied = true;
      scores[i - 1].isTied = true;
      hasTies = true;
    } else {
      scores[i].rank = i + 1;
    }
  }

  const tiedItems = scores.filter((s) => s.isTied);
  tiedItems.forEach((item) => {
    if (!tieGroupsMap[item.rank]) {
      tieGroupsMap[item.rank] = {
        rank: item.rank,
        score: item.score,
        score10: item.score10,
        items: [],
      };
    }
    tieGroupsMap[item.rank].items.push(item);
  });

  const topTiedItems = tiedItems.filter((s) => s.rank === 1);
  const firstPlaceTie = topTiedItems.length > 1;

  return {
    ranked: scores,
    matrix,
    normalized,
    weighted,
    columnStats,
    criteriaUsed,
    weightsSummary: {
      rawSum: Math.round(rawWeightSum * 10000) / 10000,
      isValidSum,
      autoNormalized: !isValidSum && rawWeightSum > 0,
    },
    hasTies,
    firstPlaceTie,
    tiedItems,
    topTiedItems,
    tieGroups: Object.values(tieGroupsMap),
    isComplete: missingCount === 0,
    missingCount,
  };
}

/**
 * Convert server response from api/calculate.php into the client WSM structure.
 *
 * @param {Object} apiData
 * @param {'en'|'fr'} lang
 * @returns {Object}
 */
function fromApiResult(apiData, lang = 'en') {
  const criteriaUsed = (apiData.criteria_used || []).map((c) => ({
    id: Number(c.id),
    name: lang === 'fr' ? (c.name_fr || c.name_en) : (c.name_en || c.name_fr),
    name_en: c.name_en,
    name_fr: c.name_fr,
    type: c.type,
    weight: Number(c.weight),
    normalizedWeight: Number(c.normalized_weight ?? c.weight),
  }));

  const matrix = {};
  const normalized = {};
  const weighted = {};

  const ranked = (apiData.specializations || []).map((sp) => {
    const sid = Number(sp.id);
    matrix[sid] = {};
    normalized[sid] = {};
    weighted[sid] = {};

    Object.values(sp.scores || {}).forEach((sc) => {
      const cid = Number(sc.criterion_id);
      matrix[sid][cid] = Number(sc.raw);
      normalized[sid][cid] = Number(sc.normalized);
      weighted[sid][cid] = Number(sc.weighted);
    });

    return {
      specialization_id: sid,
      specialization_code: sp.code,
      specialization_name: lang === 'fr' ? (sp.name_fr || sp.name_en) : (sp.name_en || sp.name_fr),
      score: Number(sp.overall_score),
      score10: Number(sp.overall_score_10 ?? (Number(sp.overall_score) * 10).toFixed(2)),
      scorePct: Number(sp.overall_pct ?? (Number(sp.overall_score) * 100).toFixed(2)),
      criteriaScores: { ...weighted[sid] },
      rawScores: { ...matrix[sid] },
      normalizedScores: { ...normalized[sid] },
      rank: Number(sp.rank),
      isTied: Boolean(sp.is_tied),
    };
  });

  const tiedItems = ranked.filter((r) => r.isTied);
  const topTiedItems = tiedItems.filter((r) => r.rank === 1);
  const tieGroupsMap = {};
  tiedItems.forEach((item) => {
    if (!tieGroupsMap[item.rank]) {
      tieGroupsMap[item.rank] = {
        rank: item.rank,
        score: item.score,
        score10: item.score10,
        items: [],
      };
    }
    tieGroupsMap[item.rank].items.push(item);
  });

  const ws = apiData.weights_summary || {};
  return {
    ranked,
    matrix,
    normalized,
    weighted,
    columnStats: {},
    criteriaUsed,
    weightsSummary: {
      rawSum: Number(ws.raw_sum ?? 1),
      isValidSum: Boolean(ws.is_valid_sum ?? true),
      autoNormalized: Boolean(ws.auto_normalized ?? false),
    },
    hasTies: Boolean(apiData.has_ties),
    firstPlaceTie: Boolean(apiData.first_place_tie),
    tiedItems,
    topTiedItems,
    tieGroups: Object.values(tieGroupsMap),
    isComplete: Boolean(apiData.is_complete ?? true),
    missingCount: Number(apiData.missing_count ?? 0),
  };
}

// Make available globally
window.wsm = { calculateWSM, fromApiResult };
