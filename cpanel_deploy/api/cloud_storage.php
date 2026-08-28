<?php
// Smart Auto-Adaptive Storage Adapter for DocuVault
class CloudStorage {
    private $config;

    public function __construct() {
        $configFile = __DIR__ . '/../data/storage_config.json';
        if (file_exists($configFile)) {
            $this->config = json_decode(file_get_contents($configFile), true) ?: ['storage_type' => 'local'];
        } else {
            $this->config = ['storage_type' => 'local'];
        }
    }

    public function uploadFile($tmpFilePath, $savedName, $mimeType = 'application/octet-stream') {
        $type = $this->config['storage_type'] ?? 'local';

        // 1. Check if Supabase configured with real keys
        if ($type === 'supabase') {
            $sup = $this->config['providers']['supabase'] ?? [];
            if (!empty($sup['supabase_url']) && !empty($sup['service_role_key']) && strpos($sup['supabase_url'], 'YOUR_') === false) {
                $uploaded = $this->uploadToSupabase($tmpFilePath, $savedName, $mimeType);
                if ($uploaded) return true;
            }
        }

        // 2. Check if Cloudflare R2 / Backblaze B2 configured with real keys
        if ($type === 'cloudflare_r2' || $type === 'backblaze_b2') {
            $p = $this->config['providers'][$type] ?? [];
            $key = ($type === 'cloudflare_r2') ? ($p['access_key_id'] ?? '') : ($p['key_id'] ?? '');
            if (!empty($key) && strpos($key, 'YOUR_') === false) {
                $uploaded = $this->uploadToS3Compatible($tmpFilePath, $savedName, $mimeType, $type);
                if ($uploaded) return true;
            }
        }

        // 3. Robust Out-of-the-Box Local Storage Fallback
        $uploadsDir = __DIR__ . '/../uploads';
        if (!is_dir($uploadsDir)) {
            @mkdir($uploadsDir, 0777, true);
        }
        $localPath = $uploadsDir . '/' . $savedName;

        if (is_uploaded_file($tmpFilePath)) {
            return @move_uploaded_file($tmpFilePath, $localPath);
        } else {
            return @copy($tmpFilePath, $localPath);
        }
    }

    public function getFileStreamUrlOrContent($savedName) {
        $type = $this->config['storage_type'] ?? 'local';

        if ($type === 'supabase') {
            $sup = $this->config['providers']['supabase'] ?? [];
            if (!empty($sup['supabase_url']) && strpos($sup['supabase_url'], 'YOUR_') === false) {
                $url = rtrim($sup['supabase_url'], '/') . '/storage/v1/object/public/' . $sup['bucket_name'] . '/' . $savedName;
                return ['type' => 'url', 'url' => $url];
            }
        }

        if ($type === 'cloudflare_r2') {
            $r2 = $this->config['providers']['cloudflare_r2'] ?? [];
            if (!empty($r2['public_url_prefix']) && strpos($r2['public_url_prefix'], 'YOUR_') === false) {
                $url = rtrim($r2['public_url_prefix'], '/') . '/' . $savedName;
                return ['type' => 'url', 'url' => $url];
            }
        }

        // Local storage
        $localPath = __DIR__ . '/../uploads/' . $savedName;
        if (file_exists($localPath)) {
            return ['type' => 'local', 'path' => $localPath];
        }

        return null;
    }

    private function uploadToSupabase($tmpFilePath, $savedName, $mimeType) {
        $sup = $this->config['providers']['supabase'] ?? [];
        if (empty($sup['supabase_url']) || empty($sup['service_role_key'])) return false;

        $url = rtrim($sup['supabase_url'], '/') . '/storage/v1/object/' . $sup['bucket_name'] . '/' . $savedName;
        $fileData = file_get_contents($tmpFilePath);

        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'POST');
        curl_setopt($ch, CURLOPT_POSTFIELDS, $fileData);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $sup['service_role_key'],
            'apikey: ' . $sup['service_role_key'],
            'Content-Type: ' . $mimeType,
            'x-upsert: true'
        ]);

        $res = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        return ($httpCode === 200 || $httpCode === 201);
    }

    private function uploadToS3Compatible($tmpFilePath, $savedName, $mimeType, $provider) {
        $p = $this->config['providers'][$provider] ?? [];
        if ($provider === 'cloudflare_r2') {
            $accountId = $p['account_id'] ?? '';
            $accessKey = $p['access_key_id'] ?? '';
            $secretKey = $p['secret_access_key'] ?? '';
            $bucket = $p['bucket_name'] ?? 'docuvault-files';
            $host = "{$accountId}.r2.cloudflarestorage.com";
            $endpoint = "https://{$host}/{$bucket}/{$savedName}";
            $region = 'auto';
        } else {
            $accessKey = $p['key_id'] ?? '';
            $secretKey = $p['application_key'] ?? '';
            $bucket = $p['bucket_name'] ?? 'docuvault-files';
            $endpointUrl = parse_url($p['endpoint'] ?? 'https://s3.us-west-004.backblazeb2.com');
            $host = $endpointUrl['host'] ?? 's3.us-west-004.backblazeb2.com';
            $endpoint = rtrim($p['endpoint'], '/') . "/{$bucket}/{$savedName}";
            $region = 'us-west-004';
        }

        if (empty($accessKey) || empty($secretKey)) return false;

        $fileData = file_get_contents($tmpFilePath);
        $payloadHash = hash('sha256', $fileData);
        $now = new DateTime('UTC');
        $amzDate = $now->format('Ymd\THis\Z');
        $dateStamp = $now->format('Ymd');

        $canonicalUri = "/{$bucket}/{$savedName}";
        $canonicalHeaders = "host:{$host}
x-amz-content-sha256:{$payloadHash}
x-amz-date:{$amzDate}
";
        $signedHeaders = "host;x-amz-content-sha256;x-amz-date";
        $canonicalRequest = "PUT
{$canonicalUri}

{$canonicalHeaders}
{$signedHeaders}
{$payloadHash}";

        $algorithm = "AWS4-HMAC-SHA256";
        $credentialScope = "{$dateStamp}/{$region}/s3/aws4_request";
        $stringToSign = "{$algorithm}
{$amzDate}
{$credentialScope}
" . hash('sha256', $canonicalRequest);

        $kSecret = 'AWS4' . $secretKey;
        $kDate = hash_hmac('sha256', $dateStamp, $kSecret, true);
        $kRegion = hash_hmac('sha256', $region, $kDate, true);
        $kService = hash_hmac('sha256', 's3', $kRegion, true);
        $kSigning = hash_hmac('sha256', 'aws4_request', $kService, true);
        $signature = hash_hmac('sha256', $stringToSign, $kSigning);

        $authorizationHeader = "{$algorithm} Credential={$accessKey}/{$credentialScope}, SignedHeaders={$signedHeaders}, Signature={$signature}";

        $ch = curl_init($endpoint);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PUT');
        curl_setopt($ch, CURLOPT_POSTFIELDS, $fileData);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            "Host: {$host}",
            "x-amz-date: {$amzDate}",
            "x-amz-content-sha256: {$payloadHash}",
            "Authorization: {$authorizationHeader}",
            "Content-Type: {$mimeType}"
        ]);

        $res = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        return ($httpCode >= 200 && $httpCode < 300);
    }
}
