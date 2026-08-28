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
$subsFile = $dataDir . '/subscribers.json';
if (!is_dir($dataDir)) mkdir($dataDir, 0755, true);

$input = json_decode(file_get_contents('php://input'), true);
$email = trim(strtolower($input['email'] ?? ''));

if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Please enter a valid email address.']);
    exit;
}

$subscribers = file_exists($subsFile) ? (json_decode(file_get_contents($subsFile), true) ?: []) : [];

if (!in_array($email, $subscribers)) {
    $subscribers[] = $email;
    file_put_contents($subsFile, json_encode($subscribers, JSON_PRETTY_PRINT));
}

echo json_encode([
    'success' => true,
    'message' => 'Thank you for subscribing to DocuVault updates!'
]);
