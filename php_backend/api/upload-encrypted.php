<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$uploadsDir = __DIR__ . '/../uploads';
$dataDir = __DIR__ . '/../data';
$vaultFile = $dataDir . '/vault.json';

if (!is_dir($uploadsDir)) mkdir($uploadsDir, 0755, true);
if (!is_dir($dataDir)) mkdir($dataDir, 0755, true);

// Auto-purge expired files on upload trigger
if (file_exists($vaultFile)) {
    $vault = json_decode(file_get_contents($vaultFile), true) ?: ['files' => []];
    $now = time();
    $activeFiles = [];
    foreach ($vault['files'] as $f) {
        if (!empty($f['expires_at']) && strtotime($f['expires_at']) < $now) {
            $fPath = $uploadsDir . '/' . ($f['saved_name'] ?? '');
            if (file_exists($fPath)) @unlink($fPath);
        } else {
            $activeFiles[] = $f;
        }
    }
    $vault['files'] = $activeFiles;
    file_put_contents($vaultFile, json_encode($vault, JSON_PRETTY_PRINT));
} else {
    $vault = ['files' => []];
}

if (!isset($_FILES['file'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'No file received.']);
    exit;
}

$file = $_FILES['file'];
$ivHex = $_POST['ivHex'] ?? '';
$originalName = $_POST['originalName'] ?? 'document';
$originalSize = (int)($_POST['originalSize'] ?? $file['size']);
$mimeType = $_POST['mimeType'] ?? 'application/octet-stream';
$checksumSha256 = $_POST['checksumSha256'] ?? '';
$senderName = $_POST['senderName'] ?? 'DocuVault User';
$title = $_POST['title'] ?? '';
$message = $_POST['message'] ?? '';

// Generate random download key
$downloadKey = bin2hex(random_bytes(8));
$savedName = 'vault-enc-' . time() . '-' . bin2hex(random_bytes(4)) . '.enc';
$targetPath = $uploadsDir . '/' . $savedName;

require_once __DIR__ . '/cloud_storage.php';
$storage = new CloudStorage();

if (!$storage->uploadFile($file['tmp_name'], $savedName, $mimeType)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Failed to save encrypted package to cloud storage.']);
    exit;
}

$now = new DateTime('now', new DateTimeZone('UTC'));
$expiresAt = (clone $now)->modify('+5 days')->format('Y-m-d\TH:i:s\Z');

$record = [
    'id' => 'doc_' . bin2hex(random_bytes(6)),
    'original_name' => $originalName,
    'saved_name' => $savedName,
    'size' => $originalSize,
    'mime_type' => $mimeType,
    'iv_hex' => $ivHex,
    'checksum_sha256' => $checksumSha256,
    'is_encrypted' => true,
    'sender_name' => $senderName,
    'title' => $title,
    'message' => $message,
    'download_key' => $downloadKey,
    'created_at' => $now->format('Y-m-d\TH:i:s\Z'),
    'expires_at' => $expiresAt,
    'downloads_count' => 0
];

$vault['files'][] = $record;
file_put_contents($vaultFile, json_encode($vault, JSON_PRETTY_PRINT));

$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'];
$directDownloadUrl = "{$protocol}://{$host}/d/{$downloadKey}";

http_response_code(201);
echo json_encode([
    'success' => true,
    'download_key' => $downloadKey,
    'direct_download_url' => $directDownloadUrl,
    'sender_name' => $senderName,
    'expires_at' => $expiresAt
]);
