<?php
// cPanel Cron Job Script for 5-Day Auto-Purge
// Run once per day or hour in cPanel: php /home/USERNAME/public_html/cron_purge.php

$uploadsDir = __DIR__ . '/uploads';
$dataDir = __DIR__ . '/data';
$vaultFile = $dataDir . '/vault.json';

if (!file_exists($vaultFile)) exit("No vault file found.\n");

$vault = json_decode(file_get_contents($vaultFile), true) ?: ['files' => []];
$now = time();
$active = [];
$purged = 0;

foreach ($vault['files'] as $f) {
    if (!empty($f['expires_at']) && strtotime($f['expires_at']) < $now) {
        $p = $uploadsDir . '/' . ($f['saved_name'] ?? '');
        if (file_exists($p)) @unlink($p);
        $purged++;
    } else {
        $active[] = $f;
    }
}

$vault['files'] = $active;
file_put_contents($vaultFile, json_encode($vault, JSON_PRETTY_PRINT));
echo "Purged {$purged} expired files successfully.\n";
