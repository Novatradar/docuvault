<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$dataDir = __DIR__ . '/../data';
$usersFile = $dataDir . '/users.json';
if (!is_dir($dataDir)) mkdir($dataDir, 0755, true);

$input = json_decode(file_get_contents('php://input'), true);
$name = trim($input['name'] ?? '');
$email = trim(strtolower($input['email'] ?? ''));

if (!$name || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Please provide a valid name and email address.']);
    exit;
}

$users = file_exists($usersFile) ? (json_decode(file_get_contents($usersFile), true) ?: []) : [];

foreach ($users as $u) {
    if ($u['email'] === $email) {
        echo json_encode([
            'success' => true,
            'isExisting' => true,
            'message' => 'Welcome back! Your free account is active.',
            'user' => ['name' => $u['name'], 'email' => $u['email']]
        ]);
        exit;
    }
}

$newUser = [
    'id' => 'usr_' . bin2hex(random_bytes(5)),
    'name' => $name,
    'email' => $email,
    'plan' => '100% Free - No Hidden Charges',
    'created_at' => gmdate('Y-m-d\TH:i:s\Z')
];

$users[] = $newUser;
file_put_contents($usersFile, json_encode($users, JSON_PRETTY_PRINT));

http_response_code(201);
echo json_encode([
    'success' => true,
    'message' => 'Account created successfully! 100% free with no hidden charges.',
    'user' => $newUser
]);
