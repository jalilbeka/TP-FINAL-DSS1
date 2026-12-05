<?php
/**
 * Authentication API
 *
 * Handles user login, registration, logout, and session checks.
 *
 * Endpoints:
 *   POST action=login    - Authenticate user with username/password
 *   POST action=register - Create a new student user account
 *   POST action=logout   - Destroy session
 *   GET  action=check    - Check current session status
 *
 * @package DSS University
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';

setCorsHeaders();
startSession();

$input  = getJsonInput();
$action = getInput($input, 'action', $_GET['action'] ?? '');

switch ($action) {
    case 'login':
        handleLogin($input);
        break;
    case 'register':
        handleRegister($input);
        break;
    case 'logout':
        handleLogout();
        break;
    case 'check':
        handleCheck();
        break;
    default:
        jsonResponse(false, null, 'Invalid action. Use: login, register, logout, or check.', 400);
}

// ===========================================================================
// Action Handlers
// ===========================================================================

/**
 * Authenticate user with username and password.
 *
 * @param array $input Request data with 'username' and 'password'
 * @return never
 */
function handleLogin(array $input): never
{
    $username = trim(getInput($input, 'username', ''));
    $password = getInput($input, 'password', '');

    if (empty($username) || empty($password)) {
        jsonResponse(false, null, 'Username and password are required.', 400);
    }

    try {
        $pdo = Database::getConnection();

        // Fetch user by username
        $stmt = $pdo->prepare(
            "SELECT u.id, u.username, u.email, u.password, u.role, s.id AS student_id
             FROM users u
             LEFT JOIN students s ON s.user_id = u.id
             WHERE u.username = :username
             LIMIT 1"
        );
        $stmt->execute([':username' => $username]);
        $user = $stmt->fetch();

        // Verify password strictly using bcrypt hash
        if (!$user || !password_verify($password, $user['password'])) {
            jsonResponse(false, null, 'Invalid username or password.', 401);
        }

        session_regenerate_id(true);

        // Set session data
        $_SESSION['user_id']    = (int) $user['id'];
        $_SESSION['username']   = $user['username'];
        $_SESSION['email']      = $user['email'];
        $_SESSION['role']       = $user['role'];
        $_SESSION['student_id'] = $user['student_id'] ? (int) $user['student_id'] : null;

        jsonResponse(true, [
            'user_id'    => (int) $user['id'],
            'username'   => $user['username'],
            'email'      => $user['email'],
            'role'       => $user['role'],
            'student_id' => $user['student_id'] ? (int) $user['student_id'] : null,
        ], 'Login successful.');
    } catch (PDOException $e) {
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Register a new student user account.
 *
 * @param array $input Request data with 'username', 'email', 'password', 'first_name', 'last_name'
 * @return never
 */
function handleRegister(array $input): never
{
    $username  = trim(getInput($input, 'username', ''));
    $email     = trim(getInput($input, 'email', ''));
    $password  = getInput($input, 'password', '');
    $firstName = trim(getInput($input, 'first_name', ''));
    $lastName  = trim(getInput($input, 'last_name', ''));

    // Validation
    if (empty($username) || empty($email) || empty($password)) {
        jsonResponse(false, null, 'Username, email, and password are required.', 400);
    }

    if (strlen($username) < 3 || strlen($username) > 50 || !preg_match('/^[a-zA-Z0-9._-]+$/', $username)) {
        jsonResponse(false, ['field' => 'username'], 'Username must be 3-50 characters (letters, numbers, ., _, -).', 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(false, ['field' => 'email'], 'Invalid email address.', 400);
    }

    if (strlen($password) < 6) {
        jsonResponse(false, ['field' => 'password'], 'Password must be at least 6 characters.', 400);
    }

    try {
        $pdo = Database::getConnection();

        // Check username and email separately so the user gets an exact message
        $stmt = $pdo->prepare("SELECT username, email FROM users WHERE username = :username OR email = :email LIMIT 1");
        $stmt->execute([':username' => $username, ':email' => $email]);
        $existing = $stmt->fetch();

        if ($existing) {
            if (strcasecmp($existing['username'], $username) === 0) {
                jsonResponse(false, ['field' => 'username'], 'Username already exists.', 409);
            }
            jsonResponse(false, ['field' => 'email'], 'Email address is already registered.', 409);
        }

        // Hash password before opening transaction (cost 10 is fast & secure)
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);

        $pdo->beginTransaction();

        // Create user account (always student role for self-registration)
        $stmt = $pdo->prepare(
            "INSERT INTO users (username, email, password, role)
             VALUES (:username, :email, :password, 'student')"
        );
        $stmt->execute([
            ':username' => $username,
            ':email'    => $email,
            ':password' => $hashedPassword,
        ]);
        $userId = (int) $pdo->lastInsertId();

        // Create linked student profile if name provided
        $studentId = null;
        if (!empty($firstName) && !empty($lastName)) {
            $stmt = $pdo->prepare(
                "INSERT INTO students (user_id, first_name, last_name, email)
                 VALUES (:user_id, :first_name, :last_name, :email)"
            );
            $stmt->execute([
                ':user_id'    => $userId,
                ':first_name' => $firstName,
                ':last_name'  => $lastName,
                ':email'      => $email,
            ]);
            $studentId = (int) $pdo->lastInsertId();
        }

        $pdo->commit();

        jsonResponse(true, [
            'user_id'    => $userId,
            'username'   => $username,
            'email'      => $email,
            'role'       => 'student',
            'student_id' => $studentId,
        ], 'Registration successful.', 201);
    } catch (PDOException $e) {
        if (isset($pdo) && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        jsonResponse(false, null, 'Database error: ' . $e->getMessage(), 500);
    }
}

/**
 * Destroy the current session and log out.
 *
 * @return never
 */
function handleLogout(): never
{
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }

    session_destroy();

    jsonResponse(true, null, 'Logged out successfully.');
}

/**
 * Check the current authentication session status.
 *
 * @return never
 */
function handleCheck(): never
{
    if (isAuthenticated()) {
        jsonResponse(true, getCurrentUser(), 'Authenticated.');
    } else {
        jsonResponse(false, ['authenticated' => false], 'Not authenticated.');
    }
}
