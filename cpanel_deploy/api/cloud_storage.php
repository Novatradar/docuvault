<?php
// Standalone Cloud Storage Adapter for Namecheap Shared Hosting (Cloudflare R2, Backblaze B2, Supabase)
class CloudStorage {
    private $config;

    public function __construct() {
        $configFile = __DIR__ . '/../data/storage_config.json';
        if (file_exists($configFile)) {
            $this->config = json_decode(file_get_contents($configFile), true);
        } else {
            $this->config = ['storage_type' => 'local'];
        }
    }

    public function isExternal() {
        $type = $this->config['storage_type'] ?? 'local';
        return in_array($type, ['cloudflare_r2', 'backblaze_b2', 'supabase']);
    }

    public function uploadFile($tmpFilePath, $savedName, $mimeType = 'application/octet-stream') {
        $type = $this->config['storage_type'] ?? 'local';

        if ($type === 'supabase') {
            return $this->uploadToSupabase($tmpFilePath, $savedName, $mimeType);
        } elseif ($type === 'cloudflare_r2' || $type === 'backblaze_b2') {
            return $this->uploadToS3Compatible($tmpFilePath, $savedName, $mimeType, $type);
        }

        // Local fallback
        $localPath = __DIR__ . '/../uploads/' . $savedName;
        if (!is_dir(dirname($localPath))) mkdir(dirname($localPath), 0755, true);
        return move_uploaded_file($tmpFilePath, $localPath);
    }

    public function getFileStreamUrlOrContent($savedName) {
        $type = $this->config['storage_type'] ?? 'local';

        if ($type === 'supabase') {
            $sup = $this->config['providers']['supabase'] ?? [];
            $url = rtrim($sup['supabase_url'], '/') . '/storage/v1/object/public/' . $sup['bucket_name'] . '/' . $savedName;
            return ['type' => 'url', 'url' => $url];
        }

        if ($type === 'cloudflare_r2') {
            $r2 = $this->config['providers']['cloudflare_r2'] ?? [];
            if (!empty($r2['public_url_prefix'])) {
                $url = rtrim($r2['public_url_prefix'], '/') . '/' . $savedName;
                return ['type' => 'url', 'url' => $url];
            }
        }

        // Local fallback
        $localPath = __DIR__ . '/../uploads/' . $savedName;
        if (file_exists($localPath)) {
            return ['type' => 'local', 'path' => $localPath];
        }

        return null;
    }

    // Direct Upload to Supabase Storage (100% Free)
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

    // Direct Upload to Cloudflare R2 / Backblaze B2 via AWS SigV4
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
            $host = $endpointUrl['host'];
            $endpoint = rtrim($p['endpoint'], '/') . "/{$bucket}/{$savedName}";
            $region = 'us-west-004';
        }

        if (empty($accessKey) || empty($secretKey)) {
            // Fallback to local
            $localPath = __DIR__ . '/../uploads/' . $savedName;
            if (!is_dir(dirname($localPath))) mkdir(dirname($localPath), 0755, true);
            return move_uploaded_file($tmpFilePath, $localPath);
        }

        $fileData = file_get_contents($tmpFilePath);
        $payloadHash = hash('sha256', $fileData);
        $now = new DateTime('UTC');
        $amzDate = $now->format('Ymd\THis\Z');
        $dateStamp = $now->format('Ymd');

        $canonicalUri = "/{$bucket}/{$savedName}";
        $canonicalHeaders = "host:{$host}\nx-amz-content-sha256:{$payloadHash}\nx-amz-date:{$amzDate}\n";
        $signedHeaders = "host;x-amz-content-sha256;x-amz-date";
        $canonicalRequest = "PUT\n{$canonicalUri}\n\n{$canonicalHeaders}\n{$signedHeaders}\n{$payloadHash}";

        $algorithm = "AWS4-HMAC-SHA256";
        $credentialScope = "{$dateStamp}/{$region}/s3/aws4_request";
        $stringToSign = "{$algorithm}\n{$amzDate}\n{$credentialScope}\n" . hash('sha256', $canonicalRequest);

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
