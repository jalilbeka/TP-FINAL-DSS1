<?php
/**
 * Criteria API
 *
 * CRUD operations for decision criteria + weight validation & normalization.
 * - All authenticated users can read criteria.
 * - Only admins can create, update, delete, or normalize weights.
 *
 * Endpoints:
 *   GET                    - List all criteria with type, weight, and weight_sum metadata
 *   POST action=create     - Add a new criterion (admin only)
 *   POST action=update     - Update a criterion (admin only)
 *   POST action=delete     - Delete a criterion (admin only)
 *   POST action=normalize  - Proportionally normalize all weights to sum to 1.00 (admin only)
 *
 * @package DSS University
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';

setCorsHeaders();
startSession();
requireAuth();

$method = $_SERVER['REQUEST_METHOD'];
$input  = getJsonInput();

switch ($method) {
    case 'GET':
        handleList();
        break;
    case 'POST':
        $action = getInput($input, 'action', '');
        switch ($action) {
            case 'create':
                handleCreate($input);
                break;
            case 'update':
                handleUpdate($input);
                break;
            case 'delete':
                handleDelete($input);
                break;
            case 'normalize':
                handleNormalize();
                break;
            default:
                jsonResponse(false, null, 'Invalid action. Use: create, update, delete, or normalize.', 400);
        }
        break;
    default:
        jsonResponse(false, null, 'Method not allowed.', 405);
}

/**
 * Compute current sum of all criterion weights in the DB.
 */
function getWeightSummary(PDO $pdo): array
{
    $row = $pdo->query("SELECT COALESCE(SUM(weight), 0) AS total_weight FROM criteria")->fetch();
    $sum = round((float) ($row['total_weight'] ?? 0.0), 4);
    return [
        'weight_sum'    => $sum,
        'weights_valid' => abs($sum - 1.0) <= 0.001,
    ];
}

// ===========================================================================
// Action Handlers
// ===========================================================================

/**
 * List all criteria with type (maximize/minimize) and weight.
 *
 * @return never
 */
function handleList(): never
{
    try {
        $pdo  = Database::getConnection();
        $stmt = $pdo->query(
            "SELECT id, name_en, name_fr, type, weight, created_at
             FROM criteria
             ORDER BY id"
        );
        $criteria = $stmt->fetchAll();

        foreach ($criteria as &$c) {
            $c['id']     = (int) $c['id'];
            $c['weight'] = (float) $c['weight'];
        }
        unset($c);

        jsonResponse(true, $criteria, 'Criteria retrieved successfully.');
    } catch (PDOException $e) {
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Create a new criterion. Admin only.
 *
 * @param array $input Request data
 * @return never
 */
function handleCreate(array $input): never
{
    requireAdmin();

    $nameEn = trim((string) getInput($input, 'name_en', ''));
    $nameFr = trim((string) getInput($input, 'name_fr', ''));
    $type   = getInput($input, 'type', 'maximize');
    $weight = getInput($input, 'weight', 0.15);

    if (empty($nameEn) || empty($nameFr)) {
        jsonResponse(false, null, 'English name and French name are required.', 400);
    }

    if (!in_array($type, ['maximize', 'minimize'], true)) {
        jsonResponse(false, null, 'Type must be "maximize" or "minimize".', 400);
    }

    $weight = round((float) $weight, 2);
    if ($weight < 0.00 || $weight > 1.00) {
        jsonResponse(false, null, 'Weight must be between 0.00 and 1.00.', 400);
    }

    try {
        $pdo  = Database::getConnection();
        $stmt = $pdo->prepare(
            "INSERT INTO criteria (name_en, name_fr, type, weight)
             VALUES (:name_en, :name_fr, :type, :weight)"
        );
        $stmt->execute([
            ':name_en' => $nameEn,
            ':name_fr' => $nameFr,
            ':type'    => $type,
            ':weight'  => $weight,
        ]);

        $id = (int) $pdo->lastInsertId();
        $summary = getWeightSummary($pdo);

        jsonResponse(true, [
            'id'            => $id,
            'name_en'       => $nameEn,
            'name_fr'       => $nameFr,
            'type'          => $type,
            'weight'        => $weight,
            'weight_sum'    => $summary['weight_sum'],
            'weights_valid' => $summary['weights_valid'],
        ], 'Criterion created successfully.', 201);
    } catch (PDOException $e) {
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Update an existing criterion. Admin only.
 *
 * @param array $input Request data with 'id' and fields to update
 * @return never
 */
function handleUpdate(array $input): never
{
    requireAdmin();

    $id     = getInput($input, 'id');
    $nameEn = trim((string) getInput($input, 'name_en', ''));
    $nameFr = trim((string) getInput($input, 'name_fr', ''));
    $type   = getInput($input, 'type', 'maximize');
    $weight = getInput($input, 'weight', 0.15);

    if (empty($id)) {
        jsonResponse(false, null, 'Criterion ID is required.', 400);
    }

    if (empty($nameEn) || empty($nameFr)) {
        jsonResponse(false, null, 'English name and French name are required.', 400);
    }

    if (!in_array($type, ['maximize', 'minimize'], true)) {
        jsonResponse(false, null, 'Type must be "maximize" or "minimize".', 400);
    }

    $weight = round((float) $weight, 2);
    if ($weight < 0.00 || $weight > 1.00) {
        jsonResponse(false, null, 'Weight must be between 0.00 and 1.00.', 400);
    }

    try {
        $pdo = Database::getConnection();
        $checkStmt = $pdo->prepare("SELECT id FROM criteria WHERE id = :id");
        $checkStmt->execute([':id' => (int) $id]);
        if (!$checkStmt->fetch()) {
            jsonResponse(false, null, 'Criterion not found.', 404);
        }

        $stmt = $pdo->prepare(
            "UPDATE criteria
             SET name_en = :name_en, name_fr = :name_fr, type = :type, weight = :weight
             WHERE id = :id"
        );
        $stmt->execute([
            ':id'      => (int) $id,
            ':name_en' => $nameEn,
            ':name_fr' => $nameFr,
            ':type'    => $type,
            ':weight'  => $weight,
        ]);

        $summary = getWeightSummary($pdo);

        jsonResponse(true, [
            'id'            => (int) $id,
            'name_en'       => $nameEn,
            'name_fr'       => $nameFr,
            'type'          => $type,
            'weight'        => $weight,
            'weight_sum'    => $summary['weight_sum'],
            'weights_valid' => $summary['weights_valid'],
        ], 'Criterion updated successfully.');
    } catch (PDOException $e) {
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Delete a criterion. Admin only.
 * Cascade deletes associated evaluations.
 *
 * @param array $input Request data with 'id'
 * @return never
 */
function handleDelete(array $input): never
{
    requireAdmin();

    $id = getInput($input, 'id');

    if (empty($id)) {
        jsonResponse(false, null, 'Criterion ID is required.', 400);
    }

    try {
        $pdo  = Database::getConnection();
        $stmt = $pdo->prepare("DELETE FROM criteria WHERE id = :id");
        $stmt->execute([':id' => (int) $id]);

        if ($stmt->rowCount() === 0) {
            jsonResponse(false, null, 'Criterion not found.', 404);
        }

        $summary = getWeightSummary($pdo);

        jsonResponse(true, $summary, 'Criterion and associated evaluations deleted successfully.');
    } catch (PDOException $e) {
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Proportionally normalize all criteria weights so their sum equals 1.00.
 * Admin only.
 *
 * @return never
 */
function handleNormalize(): never
{
    requireAdmin();

    try {
        $pdo = Database::getConnection();
        $rows = $pdo->query("SELECT id, weight FROM criteria ORDER BY id")->fetchAll();

        if (empty($rows)) {
            jsonResponse(false, null, 'No criteria to normalize.', 400);
        }

        $total = array_sum(array_map(static fn(array $r): float => (float) $r['weight'], $rows));
        $count = count($rows);

        $normalized = [];
        $runningSum = 0.0;
        $maxIdx = 0;
        $maxVal = -1.0;

        foreach ($rows as $idx => $row) {
            $w = $total > 0.0 ? ((float) $row['weight'] / $total) : (1.0 / $count);
            $rounded = round($w, 2);
            $normalized[$idx] = ['id' => (int) $row['id'], 'weight' => $rounded];
            $runningSum += $rounded;
            if ($rounded >= $maxVal) {
                $maxVal = $rounded;
                $maxIdx = $idx;
            }
        }

        // Compensate 0.01 rounding residual on largest criterion so sum is strictly 1.00
        $diff = round(1.00 - $runningSum, 2);
        if (abs($diff) > 0.0) {
            $normalized[$maxIdx]['weight'] = round(max(0.0, $normalized[$maxIdx]['weight'] + $diff), 2);
        }

        $pdo->beginTransaction();
        $stmt = $pdo->prepare("UPDATE criteria SET weight = :weight WHERE id = :id");
        foreach ($normalized as $item) {
            $stmt->execute([':weight' => $item['weight'], ':id' => $item['id']]);
        }
        $pdo->commit();

        jsonResponse(true, getWeightSummary($pdo), 'Criteria weights normalized to 1.00.');
    } catch (PDOException $e) {
        if (isset($pdo) && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}
