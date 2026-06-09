<?php
// Self-hosted email capture for IQme. Receives the gate form's POST and appends
// one JSON line per submission to a file OUTSIDE the web root, so the collected
// list can never be downloaded over HTTP.
//
// Lives in public/ so Vite copies it verbatim into dist/ at build time, landing
// at https://iqme.bitshack.co.za/save-email.php — same origin as the app, so no
// CORS is needed. nginx routes *.php to PHP-FPM (see server/nginx/iqme.conf).
//
// Spam defences: a hidden honeypot field, and a per-IP rate limit.

header('Content-Type: application/json');

const RATE_MAX     = 30;   // max submissions...
const RATE_WINDOW  = 3600; // ...per IP per this many seconds (1 hour)

// /var/www/iqme/data  (dist is the web root, so its parent's /data is private).
$dir = dirname(__DIR__) . '/data';

// Returns true if this IP has exceeded the limit. Fails OPEN (never blocks a real
// user) if the counter file can't be opened. Keeps a rolling list of timestamps.
function rate_limited(string $dir, string $ip): bool {
    $rdir = $dir . '/rate';
    if (!is_dir($rdir)) @mkdir($rdir, 0775, true);
    $fp = @fopen($rdir . '/' . sha1($ip) . '.json', 'c+');
    if (!$fp) return false;
    flock($fp, LOCK_EX);
    $now = time();
    $times = json_decode(stream_get_contents($fp) ?: '[]', true);
    if (!is_array($times)) $times = [];
    $times = array_values(array_filter($times, fn($t) => $t > $now - RATE_WINDOW));
    $limited = count($times) >= RATE_MAX;
    if (!$limited) $times[] = $now;
    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($times));
    flock($fp, LOCK_UN);
    fclose($fp);
    return $limited;
}

// Only accept POST.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method_not_allowed']);
    exit;
}

// Body is JSON ({ email, test, website }). Fall back to form-encoded just in case.
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

// Honeypot: real users never see or fill `website`. If it's set, it's a bot —
// reply with success so the bot thinks it worked, but store nothing.
if (!empty($data['website'])) {
    echo json_encode(['ok' => true]);
    exit;
}

$ip = $_SERVER['REMOTE_ADDR'] ?? '';
if ($ip !== '' && rate_limited($dir, $ip)) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'rate_limited']);
    exit;
}

$email = trim($data['email'] ?? '');
$test  = trim($data['test'] ?? '');

// Validate server-side too — never trust the client.
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'invalid_email']);
    exit;
}

// Store one record per line (JSONL): easy to read, grep, and import to a sheet.
$record = [
    'email' => $email,
    'test'  => mb_substr($test, 0, 120),
    'ts'    => gmdate('c'),
    'ip'    => $ip,
    'ua'    => mb_substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 200),
];

if (!is_dir($dir)) {
    @mkdir($dir, 0775, true);
}
$line = json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n";
if (@file_put_contents($dir . '/emails.jsonl', $line, FILE_APPEND | LOCK_EX) === false) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'write_failed']);
    exit;
}

echo json_encode(['ok' => true]);
