<?php
/**
 * DSS Calculation API - Weighted Sum Model (WSM)
 *
 * Controller connecting the Information Base (MySQL) with the Model Base (WSMModel).
 * Supports standard calculation from persisted DB weights or optional custom weight
 * overrides for What-If sensitivity analysis.
 *
 * Endpoints:
 *   GET  ?student_id=N            - Calculate WSM ranking for a student
 *   POST { student_id, weights? } - Calculate WSM with optional simulated weights
 *
 * @package DSS University
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';
require_once __DIR__ . '/../models/WSMModel.php';

setCorsHeaders();
startSession();
requireAuth();

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST'], true)) {
    jsonResponse(false, null, 'Method not allowed. Use GET or POST.', 405);
}

$input = $method === 'POST' ? getJsonInput() : [];
$studentId = $method === 'POST'
    ? getInput($input, 'student_id')
    : ($_GET['student_id'] ?? null);

if (empty($studentId)) {
    jsonResponse(false, null, 'student_id parameter is required.', 400);
}

$studentId = (int) $studentId;
$user = getCurrentUser();

// Students can only calculate for themselves; admins can calculate for anyone
if (!isAdmin() && $user['student_id'] !== $studentId) {
    jsonResponse(false, null, 'Access denied. You can only view your own results.', 403);
}

$customWeights = $method === 'POST' ? getInput($input, 'weights', null) : null;

try {
    $pdo = Database::getConnection();

    // -----------------------------------------------------------------------
    // 1. Verify student exists (Information Base)
    // -----------------------------------------------------------------------
    $stmt = $pdo->prepare(
        "SELECT id, first_name, last_name, email FROM students WHERE id = :id"
    );
    $stmt->execute([':id' => $studentId]);
    $student = $stmt->fetch();

    if (!$student) {
        jsonResponse(false, null, 'Student not found.', 404);
    }

    // -----------------------------------------------------------------------
    // 2. Fetch criteria & specializations
    // -----------------------------------------------------------------------
    $criteriaRows = $pdo->query(
        "SELECT id, name_en, name_fr, type, weight FROM criteria ORDER BY id"
    )->fetchAll();

    if (empty($criteriaRows)) {
        jsonResponse(false, null, 'No criteria defined. Please add criteria first.', 400);
    }

    // Apply optional What-If custom weights if provided
    if (is_array($customWeights)) {
        foreach ($criteriaRows as &$c) {
            $cid = (string) $c['id'];
            if (array_key_exists($cid, $customWeights)) {
                $w = (float) $customWeights[$cid];
                if ($w >= 0.0) {
                    $c['weight'] = $w;
                }
            }
        }
        unset($c);
    }

    $specRows = $pdo->query(
        "SELECT id, code, name_en, name_fr FROM specializations ORDER BY code, id"
    )->fetchAll();

    if (empty($specRows)) {
        jsonResponse(false, null, 'No specializations defined.', 400);
    }

    // -----------------------------------------------------------------------
    // 3. Fetch student evaluations
    // -----------------------------------------------------------------------
    $stmt = $pdo->prepare(
        "SELECT specialization_id, criterion_id, score
         FROM evaluations
         WHERE student_id = :student_id"
    );
    $stmt->execute([':student_id' => $studentId]);
    $evaluations = $stmt->fetchAll();

    if (empty($evaluations)) {
        jsonResponse(false, null, 'No evaluations found for this student. Please complete the evaluation matrix first.', 400);
    }

    // -----------------------------------------------------------------------
    // 4. Delegate calculation to Model Base (WSMModel)
    // -----------------------------------------------------------------------
    $wsmResult = WSMModel::calculate($specRows, $criteriaRows, $evaluations);
    $wsmResult['student'] = $student;
    $wsmResult['is_simulation'] = is_array($customWeights);

    jsonResponse(true, $wsmResult, 'DSS calculation completed successfully.');
} catch (PDOException $e) {
    jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
}
