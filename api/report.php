<?php
/**
 * Academic Orientation Report & Dossier API
 *
 * Generates an official, printable academic decision dossier for a student.
 * Synthesizes student evaluations, applies the Weighted Sum Model (WSM),
 * and produces a verified orientation report.
 *
 * Endpoints:
 *   GET api/report.php?student_id=N                 - Returns JSON dossier data
 *   GET api/report.php?student_id=N&format=html     - Returns printable standalone HTML dossier
 *
 * @package DSS University
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';

setCorsHeaders();
startSession();
requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, null, 'Method not allowed. Use GET.', 405);
}

// ---------------------------------------------------------------------------
// 1. Validate Input & Permissions
// ---------------------------------------------------------------------------
$rawStudentId = $_GET['student_id'] ?? null;

if ($rawStudentId === null || $rawStudentId === '') {
    jsonResponse(false, null, 'student_id parameter is required.', 400);
}

if (!is_numeric($rawStudentId) || (int) $rawStudentId != $rawStudentId || (int) $rawStudentId <= 0) {
    jsonResponse(false, null, 'student_id must be a positive integer.', 400);
}

$studentId = (int) $rawStudentId;
$user      = getCurrentUser();

if (!isAdmin() && $user['student_id'] !== $studentId) {
    jsonResponse(false, null, 'Access denied. You can only view your own report.', 403);
}

$format = strtolower((string) ($_GET['format'] ?? 'json'));

try {
    $pdo = Database::getConnection();

    // -----------------------------------------------------------------------
    // 2. Fetch Student Information
    // -----------------------------------------------------------------------
    $stmt = $pdo->prepare(
        "SELECT s.id, s.first_name, s.last_name, s.email, s.created_at, u.username
         FROM students s
         LEFT JOIN users u ON u.id = s.user_id
         WHERE s.id = :id"
    );
    $stmt->execute([':id' => $studentId]);
    $student = $stmt->fetch();

    if (!$student) {
        jsonResponse(false, null, 'Student not found.', 404);
    }

    // -----------------------------------------------------------------------
    // 3. Fetch Criteria & Specializations
    // -----------------------------------------------------------------------
    $critStmt = $pdo->query("SELECT id, name_en, name_fr, type, weight FROM criteria ORDER BY id");
    $criteriaRows = $critStmt->fetchAll();

    if (empty($criteriaRows)) {
        jsonResponse(false, null, 'No decision criteria defined.', 400);
    }

    $criteria = [];
    $totalWeight = 0.0;
    foreach ($criteriaRows as $c) {
        $cId = (int) $c['id'];
        $w   = (float) $c['weight'];
        $totalWeight += $w;
        $criteria[$cId] = [
            'id'      => $cId,
            'name_en' => $c['name_en'],
            'name_fr' => $c['name_fr'],
            'type'    => $c['type'],
            'weight'  => $w,
        ];
    }
    if ($totalWeight <= 0) {
        $totalWeight = 1.0;
    }

    // -----------------------------------------------------------------------
    // 4. Fetch Student Evaluations
    // -----------------------------------------------------------------------
    $evalStmt = $pdo->prepare(
        "SELECT e.specialization_id, e.criterion_id, e.score,
                sp.code, sp.name_en AS spec_name_en, sp.name_fr AS spec_name_fr,
                sp.description_en, sp.description_fr
         FROM evaluations e
         JOIN specializations sp ON sp.id = e.specialization_id
         WHERE e.student_id = :student_id
         ORDER BY sp.code, e.criterion_id"
    );
    $evalStmt->execute([':student_id' => $studentId]);
    $evaluations = $evalStmt->fetchAll();

    if (empty($evaluations)) {
        jsonResponse(false, null, 'No evaluations found for this student. Complete evaluations before generating report.', 400);
    }

    // -----------------------------------------------------------------------
    // 5. Build Decision Matrix & WSM Calculation
    // -----------------------------------------------------------------------
    $matrix          = [];
    $specializations = [];
    $columnMax       = [];
    $columnMin       = [];

    foreach ($evaluations as $eval) {
        $specId = (int) $eval['specialization_id'];
        $critId = (int) $eval['criterion_id'];
        $score  = (float) $eval['score'];

        if (!isset($specializations[$specId])) {
            $specializations[$specId] = [
                'id'             => $specId,
                'code'           => $eval['code'],
                'name_en'        => $eval['spec_name_en'],
                'name_fr'        => $eval['spec_name_fr'],
                'description_en' => $eval['description_en'] ?? '',
                'description_fr' => $eval['description_fr'] ?? '',
            ];
        }

        $matrix[$specId][$critId] = $score;

        if (!isset($columnMax[$critId]) || $score > $columnMax[$critId]) {
            $columnMax[$critId] = $score;
        }
        if (!isset($columnMin[$critId]) || $score < $columnMin[$critId]) {
            $columnMin[$critId] = $score;
        }
    }

    // Compute normalized & weighted scores
    $rankings = [];
    foreach ($matrix as $specId => $critScores) {
        $overallScore = 0.0;
        $scoresDetail = [];

        foreach ($criteria as $critId => $crit) {
            $rawScore = $critScores[$critId] ?? 0.0;
            $maxInCol = $columnMax[$critId] ?? 1.0;
            $minInCol = $columnMin[$critId] ?? 1.0;

            if ($rawScore <= 0) {
                $normalized = 0.0;
            } elseif ($crit['type'] === 'minimize') {
                $normalized = ($rawScore > 0) ? $minInCol / $rawScore : 0.0;
            } else {
                $normalized = ($maxInCol > 0) ? $rawScore / $maxInCol : 0.0;
            }

            // Weight normalized to sum=1.0
            $normalizedWeight = $crit['weight'] / $totalWeight;
            $weighted = $normalized * $normalizedWeight;
            $overallScore += $weighted;

            $scoresDetail[$critId] = [
                'criterion_id'   => $critId,
                'criterion_name' => $crit['name_en'],
                'criterion_type' => $crit['type'],
                'weight'         => $crit['weight'],
                'raw'            => round($rawScore, 2),
                'normalized'     => round($normalized, 4),
                'weighted'       => round($weighted, 4),
            ];
        }

        $rankings[] = [
            'id'            => $specId,
            'code'          => $specializations[$specId]['code'],
            'name_en'       => $specializations[$specId]['name_en'],
            'name_fr'       => $specializations[$specId]['name_fr'],
            'scores'        => $scoresDetail,
            'raw_scores'    => $critScores,
            'overall_score' => round($overallScore, 4),
            'scaled_score'  => round($overallScore * 10, 2),
            'rank'          => 0,
        ];
    }

    // Sort descending by overall score
    usort($rankings, fn($a, $b) => $b['overall_score'] <=> $a['overall_score']);

    // Assign ranks
    $currentRank = 1;
    $hasTies     = false;
    for ($i = 0; $i < count($rankings); $i++) {
        if ($i > 0 && $rankings[$i]['overall_score'] === $rankings[$i - 1]['overall_score']) {
            $rankings[$i]['rank'] = $rankings[$i - 1]['rank'];
            $hasTies = true;
        } else {
            $rankings[$i]['rank'] = $currentRank;
        }
        $currentRank++;
    }

    // -----------------------------------------------------------------------
    // 6. Generate Official Dossier Metadata & Analysis
    // -----------------------------------------------------------------------
    $recommended = $rankings[0] ?? null;
    $runnerUp    = $rankings[1] ?? null;
    $margin      = ($recommended && $runnerUp)
        ? round(($recommended['overall_score'] - $runnerUp['overall_score']) * 10, 2)
        : 0.0;

    // Identify student's top criteria strengths
    $topStrengths = [];
    if ($recommended) {
        $rawScores = $recommended['raw_scores'];
        arsort($rawScores);
        $topIds = array_slice(array_keys($rawScores), 0, 2);
        foreach ($topIds as $tId) {
            if (isset($criteria[$tId])) {
                $topStrengths[] = [
                    'name_en' => $criteria[$tId]['name_en'],
                    'name_fr' => $criteria[$tId]['name_fr'],
                    'score'   => $rawScores[$tId],
                ];
            }
        }
    }

    // Unique verification reference code
    $hashInput  = "DSS_{$studentId}_{$student['created_at']}_{$recommended['code']}";
    $dossierRef = 'DSS-' . date('Y') . '-' . strtoupper(substr(hash('sha256', $hashInput), 0, 8));

    $reportData = [
        'metadata' => [
            'dossier_reference' => $dossierRef,
            'institution'       => 'DSS University — Academic Decision Support System',
            'faculty'           => 'Faculty of Computer Science & Information Technology',
            'academic_year'     => date('Y') . '/' . (date('Y') + 1),
            'generated_at'      => date('Y-m-d H:i:s'),
            'method'            => 'Weighted Sum Model (WSM)',
        ],
        'student' => [
            'id'         => (int) $student['id'],
            'full_name'  => trim($student['first_name'] . ' ' . $student['last_name']),
            'email'      => $student['email'],
            'username'   => $student['username'] ?? '',
        ],
        'verdict' => [
            'recommended'     => $recommended ? [
                'code'         => $recommended['code'],
                'name_en'      => $recommended['name_en'],
                'name_fr'      => $recommended['name_fr'],
                'overall_score'=> $recommended['overall_score'],
                'scaled_score' => $recommended['scaled_score'],
            ] : null,
            'runner_up'       => $runnerUp ? [
                'code'         => $runnerUp['code'],
                'name_en'      => $runnerUp['name_en'],
                'name_fr'      => $runnerUp['name_fr'],
                'scaled_score' => $runnerUp['scaled_score'],
            ] : null,
            'score_margin'    => $margin,
            'has_ties'        => $hasTies,
            'top_strengths'   => $topStrengths,
        ],
        'rankings' => $rankings,
        'criteria' => array_values($criteria),
    ];

    // If HTML format requested, render printable document
    if ($format === 'html') {
        renderPrintableHtmlReport($reportData);
        exit;
    }

    jsonResponse(true, $reportData, 'Academic orientation dossier generated successfully.');

} catch (Throwable $e) {
    error_log('Report API error: ' . $e->getMessage());
    jsonResponse(false, null, 'An internal error occurred while generating the orientation report.', 500);
}

/**
 * Render printable standalone HTML orientation dossier.
 *
 * @param array $data Full report data
 * @return never
 */
function renderPrintableHtmlReport(array $data): never
{
    header('Content-Type: text/html; charset=utf-8');
    $m = $data['metadata'];
    $s = $data['student'];
    $v = $data['verdict'];
    $r = $data['rankings'];
    $c = $data['criteria'];

    $recName = htmlspecialchars($v['recommended']['name_en'] ?? 'N/A');
    $recCode = htmlspecialchars($v['recommended']['code'] ?? '');
    $recScore = number_format($v['recommended']['scaled_score'] ?? 0, 2);
    $margin = number_format($v['score_margin'] ?? 0, 2);
    $studentName = htmlspecialchars($s['full_name']);
    $studentEmail = htmlspecialchars($s['email']);
    $dossierRef = htmlspecialchars($m['dossier_reference']);
    $genDate = htmlspecialchars($m['generated_at']);

    ?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Academic Orientation Dossier - <?= $studentName ?></title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
        body { background: #f8fafc; color: #1e293b; padding: 24px; }
        .sheet { max-width: 860px; margin: 0 auto; background: #fff; padding: 40px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 20px; border-bottom: 2px solid #0f172a; margin-bottom: 24px; }
        .header-title h1 { font-size: 20px; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; }
        .header-title p { font-size: 12px; color: #64748b; margin-top: 4px; }
        .ref-badge { text-align: right; }
        .ref-code { font-family: monospace; font-size: 13px; font-weight: bold; background: #f1f5f9; padding: 4px 8px; border-radius: 6px; border: 1px solid #cbd5e1; }
        .meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 24px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; }
        .meta-item { font-size: 13px; }
        .meta-label { color: #64748b; font-weight: 500; }
        .meta-value { color: #0f172a; font-weight: 600; margin-top: 2px; }
        .verdict-box { background: linear-gradient(135deg, #f0fdf4 0%, #e8f5e9 100%); border: 2px solid #22c55e; border-radius: 10px; padding: 20px; margin-bottom: 28px; display: flex; justify-content: space-between; align-items: center; }
        .verdict-info h2 { font-size: 13px; text-transform: uppercase; color: #15803d; letter-spacing: 0.5px; font-weight: 700; }
        .verdict-spec { font-size: 24px; font-weight: 800; color: #14532d; margin: 4px 0; }
        .verdict-margin { font-size: 12px; color: #166534; }
        .verdict-score { text-align: right; }
        .verdict-score .num { font-size: 38px; font-weight: 900; color: #15803d; font-family: monospace; }
        .verdict-score .lbl { font-size: 11px; color: #166534; text-transform: uppercase; }
        .section-title { font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 12px; }
        th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { background: #f1f5f9; color: #475569; font-weight: 600; }
        tr:hover { background: #f8fafc; }
        .rank-1 { background: #f0fdf4; font-weight: 600; }
        .signatures { display: grid; grid-template-columns: repeat(2, 1fr); gap: 40px; margin-top: 40px; padding-top: 24px; border-top: 1px dashed #cbd5e1; }
        .sig-box { height: 90px; border-bottom: 1px solid #94a3b8; display: flex; flex-direction: column; justify-content: space-between; font-size: 12px; color: #64748b; }
        .actions-bar { max-width: 860px; margin: 0 auto 16px auto; display: flex; justify-content: flex-end; gap: 12px; }
        .btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
        .btn-print { background: #2563eb; color: #fff; }
        .btn-print:hover { background: #1d4ed8; }
        .btn-close { background: #e2e8f0; color: #334155; }
        .btn-close:hover { background: #cbd5e1; }
        @media print {
            body { background: #fff; padding: 0; }
            .sheet { border: none; box-shadow: none; padding: 0; max-width: 100%; }
            .actions-bar { display: none !important; }
        }
    </style>
</head>
<body>
    <div class="actions-bar">
        <button class="btn btn-close" onclick="window.close()">Close</button>
        <button class="btn btn-print" onclick="window.print()">🖨️ Print Dossier</button>
    </div>

    <div class="sheet">
        <div class="header">
            <div class="header-title">
                <h1>Academic Orientation Dossier</h1>
                <p><?= htmlspecialchars($m['institution']) ?> &bull; <?= htmlspecialchars($m['faculty']) ?></p>
            </div>
            <div class="ref-badge">
                <div class="ref-code"><?= $dossierRef ?></div>
                <p style="font-size: 11px; color: #94a3b8; margin-top: 4px;">Date: <?= $genDate ?></p>
            </div>
        </div>

        <div class="meta-grid">
            <div class="meta-item">
                <div class="meta-label">Student Name</div>
                <div class="meta-value"><?= $studentName ?></div>
            </div>
            <div class="meta-item">
                <div class="meta-label">Student ID / Email</div>
                <div class="meta-value">#<?= $s['id'] ?> &bull; <?= $studentEmail ?></div>
            </div>
            <div class="meta-item">
                <div class="meta-label">Academic Year / Semester</div>
                <div class="meta-value"><?= htmlspecialchars($m['academic_year']) ?> &bull; Master 1 Specialization Selection</div>
            </div>
            <div class="meta-item">
                <div class="meta-label">Decision Support Model</div>
                <div class="meta-value"><?= htmlspecialchars($m['method']) ?> (Normalized Multi-Criteria)</div>
            </div>
        </div>

        <div class="verdict-box">
            <div class="verdict-info">
                <h2>Official Academic Recommendation</h2>
                <div class="verdict-spec"><?= $recCode ?> - <?= $recName ?></div>
                <div class="verdict-margin">
                    Lead over 2nd rank: <strong>+<?= $margin ?> pts</strong>
                    <?php if (!empty($v['top_strengths'])): ?>
                        &bull; Top Assets: <?= htmlspecialchars($v['top_strengths'][0]['name_en'] ?? '') ?>, <?= htmlspecialchars($v['top_strengths'][1]['name_en'] ?? '') ?>
                    <?php endif; ?>
                </div>
            </div>
            <div class="verdict-score">
                <div class="num"><?= $recScore ?></div>
                <div class="lbl">Weighted Score / 10</div>
            </div>
        </div>

        <div class="section-title">
            <span>Specialization Rankings Breakdown</span>
            <span style="font-size: 11px; color: #64748b; font-weight: normal;">Method: WSM</span>
        </div>
        <table>
            <thead>
                <tr>
                    <th style="width: 50px;">Rank</th>
                    <th>Code</th>
                    <th>Specialization Program</th>
                    <th style="text-align: right;">Overall Score (0-1)</th>
                    <th style="text-align: right;">Scaled Score (/10)</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($r as $item): ?>
                    <tr class="<?= $item['rank'] === 1 ? 'rank-1' : '' ?>">
                        <td><strong>#<?= $item['rank'] ?></strong></td>
                        <td><code><?= htmlspecialchars($item['code']) ?></code></td>
                        <td><?= htmlspecialchars($item['name_en']) ?> (<?= htmlspecialchars($item['name_fr']) ?>)</td>
                        <td style="text-align: right; font-family: monospace;"><?= number_format($item['overall_score'], 4) ?></td>
                        <td style="text-align: right; font-family: monospace; font-weight: bold;"><?= number_format($item['scaled_score'], 2) ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>

        <div class="section-title">
            <span>Criteria Weights & Optimization Types</span>
        </div>
        <table>
            <thead>
                <tr>
                    <th>Criterion</th>
                    <th>Direction</th>
                    <th style="text-align: right;">Base Weight</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($c as $crit): ?>
                    <tr>
                        <td><?= htmlspecialchars($crit['name_en']) ?> (<?= htmlspecialchars($crit['name_fr']) ?>)</td>
                        <td><?= $crit['type'] === 'maximize' ? 'Maximize (↑ higher is better)' : 'Minimize (↓ lower is better)' ?></td>
                        <td style="text-align: right; font-family: monospace; font-weight: 600;"><?= number_format($crit['weight'], 2) ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>

        <div class="signatures">
            <div class="sig-box">
                <span>Student Signature & Date:</span>
                <span style="font-size: 10px; color: #94a3b8;">I certify that my evaluation scores reflect my genuine preferences.</span>
            </div>
            <div class="sig-box">
                <span>Academic Orientation Committee / Jury:</span>
                <span style="font-size: 10px; color: #94a3b8;">Validated by DSS University automated orientation engine.</span>
            </div>
        </div>
    </div>
</body>
</html>
    <?php
    exit;
}
