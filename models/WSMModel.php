<?php
/**
 * DSS Model Base — Weighted Sum Model (WSM) Engine
 *
 * Dedicated mathematical model module decoupled from database access,
 * HTTP transport, and HTML presentation (3-Component DSS Architecture:
 * Information Base, Model Base, Human-Machine Interface).
 *
 * Mathematical Formulation:
 *   - Raw matrix X = [x_ij], where x_ij in [1, 10]
 *   - Normalization per criterion column j:
 *       Maximize (benefit): r_ij = x_ij / max_k(x_kj)
 *       Minimize (cost):    r_ij = min_k(x_kj) / x_ij
 *   - Weight normalization (if sum(w_j) != 1.0): w'_j = w_j / sum(w_k)
 *   - Weighted score (Note ponderee): v_ij = w'_j * r_ij
 *   - Overall score: S_i = sum_j(v_ij) in [0, 1] (also expressed on 0-10 scale)
 *   - Ranking: descending order of S_i with explicit tie & 1st-place tie detection
 *
 * @package DSS University
 */

declare(strict_types=1);

class WSMModel
{
    private const TIE_EPSILON = 0.0001;

    /**
     * Execute the Weighted Sum Model (WSM) calculation.
     *
     * @param array<int, array<string, mixed>> $specializations
     * @param array<int, array<string, mixed>> $criteria
     * @param array<int, array<string, mixed>> $evaluations
     * @return array<string, mixed>
     */
    public static function calculate(
        array $specializations,
        array $criteria,
        array $evaluations
    ): array {
        if (empty($specializations) || empty($criteria) || empty($evaluations)) {
            return [
                'specializations'         => [],
                'recommendation'          => null,
                'has_ties'                => false,
                'first_place_tie'         => false,
                'tied_specializations'    => [],
                'top_tied_specializations'=> [],
                'tie_groups'              => [],
                'criteria_used'           => [],
                'weights_summary'         => [
                    'raw_sum'       => 0.0,
                    'is_valid_sum'  => false,
                    'auto_normalized'=> false,
                ],
                'is_complete'             => false,
                'missing_count'           => count($specializations) * count($criteria),
                'method'                  => 'Weighted Sum Model (WSM)',
            ];
        }

        // 1. Index criteria & compute weight normalization
        $indexedCriteria = [];
        $rawWeightSum = 0.0;

        foreach ($criteria as $c) {
            $critId = (int) $c['id'];
            $weight = max(0.0, (float) ($c['weight'] ?? 0.0));
            $rawWeightSum += $weight;
            $indexedCriteria[$critId] = [
                'id'      => $critId,
                'name_en' => (string) ($c['name_en'] ?? $c['name'] ?? ''),
                'name_fr' => (string) ($c['name_fr'] ?? $c['name'] ?? ''),
                'type'    => ($c['type'] ?? 'maximize') === 'minimize' ? 'minimize' : 'maximize',
                'weight'  => round($weight, 4),
            ];
        }

        $isValidWeightSum = abs($rawWeightSum - 1.0) <= 0.001;
        $critCount = count($indexedCriteria);

        foreach ($indexedCriteria as $critId => &$crit) {
            if ($rawWeightSum > 0.0) {
                $crit['normalized_weight'] = $crit['weight'] / $rawWeightSum;
            } else {
                $crit['normalized_weight'] = $critCount > 0 ? 1.0 / $critCount : 0.0;
            }
        }
        unset($crit);

        // 2. Index specializations & build raw evaluation matrix X[spec_id][crit_id]
        $indexedSpecs = [];
        $matrix = [];

        foreach ($specializations as $sp) {
            $specId = (int) $sp['id'];
            $indexedSpecs[$specId] = [
                'id'      => $specId,
                'code'    => (string) ($sp['code'] ?? ''),
                'name_en' => (string) ($sp['name_en'] ?? $sp['name'] ?? ''),
                'name_fr' => (string) ($sp['name_fr'] ?? $sp['name'] ?? ''),
            ];
            $matrix[$specId] = [];
            foreach ($indexedCriteria as $critId => $_) {
                $matrix[$specId][$critId] = 0.0;
            }
        }

        foreach ($evaluations as $eval) {
            $specId = (int) ($eval['specialization_id'] ?? 0);
            $critId = (int) ($eval['criterion_id'] ?? 0);
            $score  = (float) ($eval['score'] ?? 0.0);

            if (isset($matrix[$specId]) && isset($indexedCriteria[$critId])) {
                $matrix[$specId][$critId] = $score;
            }
        }

        // 3. Compute column min/max (over positive scores) & check completeness
        $columnMax = [];
        $columnMin = [];
        $missingCount = 0;

        foreach ($indexedCriteria as $critId => $_) {
            $positiveValues = [];
            foreach ($indexedSpecs as $specId => $__) {
                $val = $matrix[$specId][$critId] ?? 0.0;
                if ($val > 0.0) {
                    $positiveValues[] = $val;
                } else {
                    $missingCount++;
                }
            }

            $columnMax[$critId] = !empty($positiveValues) ? max($positiveValues) : 1.0;
            $columnMin[$critId] = !empty($positiveValues) ? min($positiveValues) : 1.0;
        }

        // 4. Normalize matrix & compute weighted scores
        $results = [];

        foreach ($indexedSpecs as $specId => $specInfo) {
            $specScores = [];
            $overallScore = 0.0;

            foreach ($indexedCriteria as $critId => $crit) {
                $rawScore = $matrix[$specId][$critId] ?? 0.0;
                $maxInCol = $columnMax[$critId];
                $minInCol = $columnMin[$critId];

                if ($rawScore <= 0.0) {
                    $normalized = 0.0;
                } elseif ($crit['type'] === 'minimize') {
                    // Cost / Minimize criterion: min_in_column / score
                    $normalized = $minInCol / $rawScore;
                } else {
                    // Benefit / Maximize criterion: score / max_in_column
                    $normalized = $rawScore / $maxInCol;
                }

                $weighted = $normalized * $crit['normalized_weight'];
                $overallScore += $weighted;

                $specScores[$critId] = [
                    'criterion_id'      => $critId,
                    'criterion_name'    => $crit['name_en'],
                    'criterion_name_fr' => $crit['name_fr'],
                    'criterion_type'    => $crit['type'],
                    'weight'            => $crit['weight'],
                    'normalized_weight' => round($crit['normalized_weight'], 4),
                    'raw'               => round($rawScore, 2),
                    'normalized'        => round($normalized, 4),
                    'weighted'          => round($weighted, 4),
                    'weighted_10'       => round($weighted * 10.0, 4),
                ];
            }

            $roundedScore = round($overallScore, 4);

            $results[] = [
                'id'               => $specId,
                'code'             => $specInfo['code'],
                'name_en'          => $specInfo['name_en'],
                'name_fr'          => $specInfo['name_fr'],
                'scores'           => $specScores,
                'overall_score'    => $roundedScore,
                'overall_score_10' => round($roundedScore * 10.0, 2),
                'overall_pct'      => round($roundedScore * 100.0, 2),
                'rank'             => 0,
                'is_tied'          => false,
            ];
        }

        // 5. Sort descending by overall_score (deterministic tie-break by code ASC)
        usort($results, static function (array $a, array $b): int {
            $diff = $b['overall_score'] - $a['overall_score'];
            if (abs($diff) >= self::TIE_EPSILON) {
                return $diff > 0 ? 1 : -1;
            }
            return strcmp($a['code'], $b['code']);
        });

        // 6. Assign competition ranks (1, 1, 3...) and detect all ties
        $hasTies = false;
        $tiedSpecs = [];
        $tieGroupsMap = [];

        $count = count($results);
        for ($i = 0; $i < $count; $i++) {
            if ($i > 0 && abs($results[$i]['overall_score'] - $results[$i - 1]['overall_score']) < self::TIE_EPSILON) {
                $results[$i]['rank'] = $results[$i - 1]['rank'];
                $results[$i]['is_tied'] = true;
                $results[$i - 1]['is_tied'] = true;
                $hasTies = true;
            } else {
                $results[$i]['rank'] = $i + 1;
            }
        }

        foreach ($results as $item) {
            if ($item['is_tied']) {
                $rankKey = (string) $item['rank'];
                $entry = [
                    'id'               => $item['id'],
                    'code'             => $item['code'],
                    'name_en'          => $item['name_en'],
                    'name_fr'          => $item['name_fr'],
                    'rank'             => $item['rank'],
                    'score'            => $item['overall_score'],
                    'overall_score_10' => $item['overall_score_10'],
                ];
                $tiedSpecs[] = $entry;
                if (!isset($tieGroupsMap[$rankKey])) {
                    $tieGroupsMap[$rankKey] = [
                        'rank'            => $item['rank'],
                        'score'           => $item['overall_score'],
                        'score_10'        => $item['overall_score_10'],
                        'specializations' => [],
                    ];
                }
                $tieGroupsMap[$rankKey]['specializations'][] = $entry;
            }
        }

        $topTiedSpecs = array_values(array_filter(
            $tiedSpecs,
            static fn(array $s): bool => $s['rank'] === 1
        ));
        $firstPlaceTie = count($topTiedSpecs) > 1;

        // 7. Build recommendation (decision aid)
        $recommendation = null;
        if (!empty($results)) {
            $top = $results[0];
            $recommendation = [
                'id'               => $top['id'],
                'code'             => $top['code'],
                'name_en'          => $top['name_en'],
                'name_fr'          => $top['name_fr'],
                'score'            => $top['overall_score'],
                'overall_score_10' => $top['overall_score_10'],
                'is_tie'           => $firstPlaceTie,
                'tied_candidates'  => $firstPlaceTie ? $topTiedSpecs : [],
            ];
        }

        // Format criteria_used with normalized_weight rounded
        $criteriaUsed = array_values(array_map(static function (array $c): array {
            $c['normalized_weight'] = round($c['normalized_weight'], 4);
            return $c;
        }, $indexedCriteria));

        return [
            'specializations'          => $results,
            'recommendation'           => $recommendation,
            'has_ties'                 => $hasTies,
            'first_place_tie'          => $firstPlaceTie,
            'tied_specializations'     => $tiedSpecs,
            'top_tied_specializations' => $topTiedSpecs,
            'tie_groups'               => array_values($tieGroupsMap),
            'criteria_used'            => $criteriaUsed,
            'weights_summary'          => [
                'raw_sum'         => round($rawWeightSum, 4),
                'is_valid_sum'    => $isValidWeightSum,
                'auto_normalized' => !$isValidWeightSum && $rawWeightSum > 0.0,
            ],
            'is_complete'              => $missingCount === 0,
            'missing_count'            => $missingCount,
            'method'                   => 'Weighted Sum Model (WSM)',
        ];
    }
}
