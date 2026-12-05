<?php
/**
 * Students API
 *
 * CRUD operations for student profiles (and linked user accounts).
 * - Admin can manage all students.
 * - Students can view their own profile only.
 *
 * Endpoints:
 *   GET                 - List students (admin: all, student: own)
 *   POST action=create  - Create a new student (admin only)
 *   POST action=update  - Update a student (admin only)
 *   POST action=delete  - Delete a student and their evaluations (admin only)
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
            default:
                jsonResponse(false, null, 'Invalid action. Use: create, update, or delete.', 400);
        }
        break;
    default:
        jsonResponse(false, null, 'Method not allowed.', 405);
}

// ===========================================================================
// Action Handlers
// ===========================================================================

/**
 * List students. Admin sees all; students see only their own profile.
 *
 * @return never
 */
function handleList(): never
{
    try {
        $pdo  = Database::getConnection();
        $user = getCurrentUser();

        if (isAdmin()) {
            $stmt = $pdo->query(
                "SELECT s.id, s.user_id, s.first_name, s.last_name, s.email, s.created_at,
                        COALESCE(u.username, '') AS username,
                        COALESCE(u.role, 'student') AS role
                 FROM students s
                 LEFT JOIN users u ON u.id = s.user_id
                 ORDER BY s.last_name, s.first_name"
            );
            $students = $stmt->fetchAll();
        } else {
            $stmt = $pdo->prepare(
                "SELECT s.id, s.user_id, s.first_name, s.last_name, s.email, s.created_at,
                        COALESCE(u.username, '') AS username,
                        COALESCE(u.role, 'student') AS role
                 FROM students s
                 LEFT JOIN users u ON u.id = s.user_id
                 WHERE s.user_id = :user_id"
            );
            $stmt->execute([':user_id' => $user['user_id']]);
            $students = $stmt->fetchAll();
        }

        jsonResponse(true, $students, 'Students retrieved successfully.');
    } catch (PDOException $e) {
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Create a new student profile (and optionally a linked user account). Admin only.
 *
 * @param array $input Request data
 * @return never
 */
function handleCreate(array $input): never
{
    requireAdmin();

    $firstName = trim((string) getInput($input, 'first_name', ''));
    $lastName  = trim((string) getInput($input, 'last_name', ''));
    $email     = trim((string) getInput($input, 'email', ''));
    $userId    = getInput($input, 'user_id');
    $username  = trim((string) getInput($input, 'username', ''));
    $password  = (string) getInput($input, 'password', '');
    $role      = getInput($input, 'role', 'student');

    if (empty($firstName) || empty($lastName) || empty($email)) {
        jsonResponse(false, null, 'First name, last name, and email are required.', 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(false, null, 'Invalid email address.', 400);
    }

    if (!in_array($role, ['student', 'admin'], true)) {
        $role = 'student';
    }

    try {
        $pdo = Database::getConnection();
        $pdo->beginTransaction();

        // Create linked user account if username & password provided without existing user_id
        if (empty($userId) && !empty($username)) {
            if (strlen($password) < 6) {
                $pdo->rollBack();
                jsonResponse(false, null, 'Password must be at least 6 characters when creating a user account.', 400);
            }

            $check = $pdo->prepare("SELECT id FROM users WHERE username = :username OR email = :email LIMIT 1");
            $check->execute([':username' => $username, ':email' => $email]);
            if ($check->fetch()) {
                $pdo->rollBack();
                jsonResponse(false, null, 'Username or email already exists.', 409);
            }

            $userStmt = $pdo->prepare(
                "INSERT INTO users (username, email, password, role)
                 VALUES (:username, :email, :password, :role)"
            );
            $userStmt->execute([
                ':username' => $username,
                ':email'    => $email,
                ':password' => password_hash($password, PASSWORD_BCRYPT),
                ':role'     => $role,
            ]);
            $userId = (int) $pdo->lastInsertId();
        }

        $stmt = $pdo->prepare(
            "INSERT INTO students (user_id, first_name, last_name, email)
             VALUES (:user_id, :first_name, :last_name, :email)"
        );
        $stmt->execute([
            ':user_id'    => $userId ? (int) $userId : null,
            ':first_name' => $firstName,
            ':last_name'  => $lastName,
            ':email'      => $email,
        ]);

        $studentId = (int) $pdo->lastInsertId();
        $pdo->commit();

        jsonResponse(true, [
            'id'         => $studentId,
            'user_id'    => $userId ? (int) $userId : null,
            'username'   => $username,
            'role'       => $role,
            'first_name' => $firstName,
            'last_name'  => $lastName,
            'email'      => $email,
        ], 'Student created successfully.', 201);
    } catch (PDOException $e) {
        if (isset($pdo) && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Update an existing student profile (and linked user info if applicable). Admin only.
 *
 * @param array $input Request data with 'id', 'first_name', 'last_name', 'email'
 * @return never
 */
function handleUpdate(array $input): never
{
    requireAdmin();

    $id        = getInput($input, 'id');
    $firstName = trim((string) getInput($input, 'first_name', ''));
    $lastName  = trim((string) getInput($input, 'last_name', ''));
    $email     = trim((string) getInput($input, 'email', ''));
    $username  = trim((string) getInput($input, 'username', ''));
    $role      = getInput($input, 'role', null);

    if (empty($id)) {
        jsonResponse(false, null, 'Student ID is required.', 400);
    }

    if (empty($firstName) || empty($lastName) || empty($email)) {
        jsonResponse(false, null, 'First name, last name, and email are required.', 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(false, null, 'Invalid email address.', 400);
    }

    try {
        $pdo = Database::getConnection();
        $checkStmt = $pdo->prepare("SELECT id, user_id FROM students WHERE id = :id");
        $checkStmt->execute([':id' => (int) $id]);
        $existing = $checkStmt->fetch();

        if (!$existing) {
            jsonResponse(false, null, 'Student not found.', 404);
        }

        $pdo->beginTransaction();

        $stmt = $pdo->prepare(
            "UPDATE students
             SET first_name = :first_name, last_name = :last_name, email = :email
             WHERE id = :id"
        );
        $stmt->execute([
            ':id'         => (int) $id,
            ':first_name' => $firstName,
            ':last_name'  => $lastName,
            ':email'      => $email,
        ]);

        if (!empty($existing['user_id'])) {
            $linkedUserId = (int) $existing['user_id'];
            $fields = ['email = :email'];
            $params = [':email' => $email, ':uid' => $linkedUserId];

            if (!empty($username)) {
                $fields[] = 'username = :username';
                $params[':username'] = $username;
            }
            if (in_array($role, ['student', 'admin'], true)) {
                $fields[] = 'role = :role';
                $params[':role'] = $role;
            }

            $userStmt = $pdo->prepare(
                'UPDATE users SET ' . implode(', ', $fields) . ' WHERE id = :uid'
            );
            $userStmt->execute($params);
        }

        $pdo->commit();

        jsonResponse(true, [
            'id'         => (int) $id,
            'first_name' => $firstName,
            'last_name'  => $lastName,
            'email'      => $email,
        ], 'Student updated successfully.');
    } catch (PDOException $e) {
        if (isset($pdo) && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        if ($e->getCode() == '23000') {
            jsonResponse(false, null, 'Username or email already exists.', 409);
        }
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Delete a student and all their evaluations (cascade). Admin only.
 *
 * @param array $input Request data with 'id'
 * @return never
 */
function handleDelete(array $input): never
{
    requireAdmin();

    $id = getInput($input, 'id');

    if (empty($id)) {
        jsonResponse(false, null, 'Student ID is required.', 400);
    }

    try {
        $pdo = Database::getConnection();
        $stmt = $pdo->prepare("SELECT id, user_id FROM students WHERE id = :id");
        $stmt->execute([':id' => (int) $id]);
        $student = $stmt->fetch();

        if (!$student) {
            jsonResponse(false, null, 'Student not found.', 404);
        }

        $pdo->beginTransaction();

        $delStmt = $pdo->prepare("DELETE FROM students WHERE id = :id");
        $delStmt->execute([':id' => (int) $id]);

        // Also remove linked student user account if role is student
        if (!empty($student['user_id'])) {
            $uStmt = $pdo->prepare("DELETE FROM users WHERE id = :uid AND role = 'student'");
            $uStmt->execute([':uid' => (int) $student['user_id']]);
        }

        $pdo->commit();

        jsonResponse(true, null, 'Student and associated evaluations deleted successfully.');
    } catch (PDOException $e) {
        if (isset($pdo) && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}
