<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Expose-Headers: X-DocuVault-Original-Name, X-DocuVault-Mime-Type, X-DocuVault-IV, X-DocuVault-Checksum, X-DocuVault-Sender, X-DocuVault-Title');

$downloadKey = $_GET['key'] ?? '';
$dataDir = __DIR__ . '/../data';
$vaultFile = $dataDir . '/vault.json';
$uploadsDir = __DIR__ . '/../uploads';

if (!$downloadKey || !file_exists($vaultFile)) {
    http_response_code(404);
    echo json_encode(['error' => 'Document not found']);
    exit;
}

$vault = json_decode(file_get_contents($vaultFile), true);
$fileRecord = null;
$now = time();

foreach ($vault['files'] as &$f) {
    if ($f['download_key'] === $downloadKey) {
        if (!empty($f['expires_at']) && strtotime($f['expires_at']) < $now) {
            http_response_code(404);
            echo json_encode(['error' => 'Transfer expired (5-day limit reached)']);
            exit;
        }
        $f['downloads_count'] = ($f['downloads_count'] ?? 0) + 1;
        $fileRecord = $f;
        break;
    }
}
file_put_contents($vaultFile, json_encode($vault, JSON_PRETTY_PRINT));

if (!$fileRecord) {
    http_response_code(404);
    echo json_encode(['error' => 'Document not found']);
    exit;
}

require_once __DIR__ . '/cloud_storage.php';
$storage = new CloudStorage();
$streamInfo = $storage->getFileStreamUrlOrContent($fileRecord['saved_name']);

if (!$streamInfo) {
    http_response_code(404);
    echo json_encode(['error' => 'Payload missing from storage']);
    exit;
}

header('X-DocuVault-Original-Name: ' . rawurlencode($fileRecord['original_name']));
header('X-DocuVault-Mime-Type: ' . $fileRecord['mime_type']);
header('X-DocuVault-IV: ' . ($fileRecord['iv_hex'] ?? ''));
header('X-DocuVault-Checksum: ' . ($fileRecord['checksum_sha256'] ?? ''));
header('X-DocuVault-Sender: ' . rawurlencode($fileRecord['sender_name']));
header('X-DocuVault-Title: ' . rawurlencode($fileRecord['title'] ?? ''));
header('Content-Type: application/octet-stream');

if ($streamInfo['type'] === 'url') {
    // Stream directly from Cloudflare R2 / Supabase / Backblaze B2 without hitting Namecheap disk!
    $ch = curl_init($streamInfo['url']);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, false);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_exec($ch);
    curl_close($ch);
    exit;
} else {
    header('Content-Length: ' . filesize($streamInfo['path']));
    readfile($streamInfo['path']);
    exit;
}
