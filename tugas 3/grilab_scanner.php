<?php
declare(strict_types=1);

/*
 * GRILAB | Network & Server Inspector
 * Informasi yang ditampilkan adalah pengukuran dasar dan estimasi rule-based,
 * bukan pemindaian keamanan dan bukan deteksi spesifikasi hardware yang pasti.
 */

$result = null;
$error = null;
$submittedUrl = '';

function h(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function isPublicIp(string $ip): bool {
    return filter_var(
        $ip,
        FILTER_VALIDATE_IP,
        FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
    ) !== false;
}

function resolvePublicIp(string $host): string|false {
    if (filter_var($host, FILTER_VALIDATE_IP)) {
        return isPublicIp($host) ? $host : false;
    }

    // Tolak hostname lokal dan nama tanpa titik untuk menghindari target internal umum.
    if (strtolower($host) === 'localhost' || !str_contains($host, '.')) {
        return false;
    }

    $records = @dns_get_record($host, DNS_A);
    if (!$records) return false;

    foreach ($records as $record) {
        if (!empty($record['ip']) && isPublicIp($record['ip'])) {
            return $record['ip'];
        }
    }

    return false;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $submittedUrl = trim((string)($_POST['url'] ?? ''));

    if ($submittedUrl === '' || strlen($submittedUrl) > 2048) {
        $error = 'Masukkan URL yang valid (maksimal 2048 karakter).';
    } else {
        $candidate = preg_match('~^https?://~i', $submittedUrl)
            ? $submittedUrl
            : 'https://' . $submittedUrl;

        $parsed = filter_var($candidate, FILTER_VALIDATE_URL) ? parse_url($candidate) : false;

        if (!$parsed || empty($parsed['host'])) {
            $error = 'Format URL tidak valid. Contoh: https://example.com';
        } elseif (!in_array(strtolower($parsed['scheme'] ?? ''), ['http', 'https'], true)) {
            $error = 'Hanya URL HTTP dan HTTPS yang didukung.';
        } elseif (isset($parsed['user']) || isset($parsed['pass'])) {
            $error = 'URL tidak boleh berisi username atau password.';
        } elseif (isset($parsed['port']) && !in_array((int)$parsed['port'], [80, 443], true)) {
            $error = 'Demi keamanan, hanya port 80 dan 443 yang diizinkan.';
        } else {
            $host = strtolower(rtrim((string)$parsed['host'], '.'));
            $scheme = strtolower((string)$parsed['scheme']);
            $port = $scheme === 'https' ? 443 : 80;

            $ip = resolvePublicIp($host);

            if ($ip === false) {
                $error = 'Domain tidak dapat diverifikasi sebagai alamat IP publik. Target lokal atau IP privat tidak diizinkan.';
            } else {
                // Latensi koneksi TCP, bukan ping ICMP.
                $startTime = microtime(true);
                $errno = 0;
                $errstr = '';
                $connection = @fsockopen($ip, $port, $errno, $errstr, 3);
                $latency = -1;

                if (is_resource($connection)) {
                    $latency = round((microtime(true) - $startTime) * 1000, 2);
                    fclose($connection);
                }

                // Header request memakai HTTPS verification normal.
                $ch = curl_init($candidate);
                curl_setopt_array($ch, [
                    CURLOPT_RETURNTRANSFER => true,
                    CURLOPT_HEADER => true,
                    CURLOPT_NOBODY => true,
                    CURLOPT_CONNECTTIMEOUT => 5,
                    CURLOPT_TIMEOUT => 10,
                    CURLOPT_FOLLOWLOCATION => false,
                    CURLOPT_SSL_VERIFYPEER => true,
                    CURLOPT_SSL_VERIFYHOST => 2,
                    CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
                    CURLOPT_USERAGENT => 'GRILAB-Network-Inspector/1.0'
                ]);

                $headersResponse = curl_exec($ch);
                $curlError = curl_error($ch);
                $curlInfo = curl_getinfo($ch);
                curl_close($ch);

                $httpCode = (int)($curlInfo['http_code'] ?? 0);
                $primaryIp = (string)($curlInfo['primary_ip'] ?? $ip);
                $serverSoftware = 'Tidak ditampilkan oleh server';

                if (is_string($headersResponse)) {
                    // Cari header Server tanpa menganggap header selalu ada.
                    if (preg_match('/^Server:\s*(.+)$/im', $headersResponse, $matches)) {
                        $serverSoftware = trim($matches[1]);
                    }
                }

                $networkQuality = 'Baik';
                $healthScore = 100;

                if ($latency < 0) {
                    $networkQuality = 'Koneksi TCP gagal';
                    $healthScore -= 40;
                } elseif ($latency > 300) {
                    $networkQuality = 'Lambat';
                    $healthScore -= 40;
                } elseif ($latency > 150) {
                    $networkQuality = 'Sedang';
                    $healthScore -= 20;
                } elseif ($latency > 80) {
                    $networkQuality = 'Cukup baik';
                    $healthScore -= 10;
                }

                $predictedEnvironment = 'Lingkungan server tidak dapat dipastikan dari informasi publik';

                if (stripos($serverSoftware, 'cloudflare') !== false) {
                    $predictedEnvironment = 'Kemungkinan menggunakan Cloudflare / reverse proxy';
                } elseif (stripos($serverSoftware, 'nginx') !== false) {
                    $predictedEnvironment = 'Web server Nginx terdeteksi; hardware backend tidak diketahui';
                } elseif (stripos($serverSoftware, 'apache') !== false) {
                    $predictedEnvironment = 'Web server Apache terdeteksi; hardware backend tidak diketahui';
                }

                if ($httpCode >= 400 || $httpCode === 0) {
                    $healthScore = min($healthScore, 30);
                }

                $result = [
                    'url' => $candidate,
                    'domain' => $host,
                    'ip' => $primaryIp !== '' ? $primaryIp : $ip,
                    'latency' => $latency,
                    'http_code' => $httpCode,
                    'server_software' => $serverSoftware,
                    'network_quality' => $networkQuality,
                    'health_score' => max(0, min(100, $healthScore)),
                    'environment' => $predictedEnvironment,
                    'curl_error' => $curlError
                ];
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#101827">
    <title>GRILAB | Network Inspector</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        body { font-family: Inter, system-ui, sans-serif; }
        .panel { background: rgba(19, 29, 48, .9); border: 1px solid #293750; }
        .metric { background: #0d1728; border: 1px solid #293750; }
        input:focus { outline: 2px solid #a78bfa; outline-offset: 2px; }
    </style>
</head>
<body class="min-h-screen bg-[#0b1220] text-slate-100">
    <div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <header class="mb-9 flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <div class="grid h-12 w-12 place-items-center rounded-2xl bg-violet-400/15 text-xl font-extrabold text-violet-300">G</div>
                <div>
                    <div class="text-xl font-extrabold tracking-wide">GRI<span class="text-cyan-300">LAB</span></div>
                    <div class="text-xs text-slate-400">Network & Server Inspector</div>
                </div>
            </div>
            <span class="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-semibold text-cyan-200">PHP · cURL · DNS</span>
        </header>

        <section class="mb-7 max-w-3xl">
            <p class="mb-2 text-xs font-bold uppercase tracking-[.22em] text-cyan-300">Praktikum jaringan multimedia</p>
            <h1 class="text-3xl font-extrabold leading-tight sm:text-4xl">Kenali koneksi.<br><span class="text-violet-300">Baca respons server.</span></h1>
            <p class="mt-4 leading-7 text-slate-400">Masukkan alamat website untuk melihat informasi DNS, waktu koneksi TCP, status HTTP, dan header server yang tersedia secara publik.</p>
        </section>

        <section class="panel rounded-3xl p-5 shadow-2xl shadow-black/20 sm:p-7">
            <form method="POST" class="space-y-4">
                <label for="url" class="block text-sm font-semibold text-slate-200">Alamat website</label>
                <div class="flex flex-col gap-3 sm:flex-row">
                    <input id="url" name="url" type="text" required maxlength="2048"
                        value="<?= h($submittedUrl) ?>"
                        placeholder="Contoh: https://example.com"
                        class="min-w-0 flex-1 rounded-xl border border-slate-600 bg-[#0b1220] px-4 py-3.5 text-white placeholder:text-slate-500">
                    <button type="submit" class="rounded-xl bg-violet-500 px-6 py-3.5 font-bold text-white transition hover:bg-violet-400">Periksa website ↗</button>
                </div>
                <p class="text-xs leading-5 text-slate-500">Gunakan domain publik yang dapat diakses. Alamat lokal, IP privat, dan port selain 80/443 ditolak.</p>
            </form>
        </section>

        <?php if ($error !== null): ?>
            <div role="alert" class="mt-6 rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-100"><?= h($error) ?></div>
        <?php endif; ?>

        <?php if ($result !== null): ?>
            <section class="panel mt-6 rounded-3xl p-5 sm:p-7">
                <div class="mb-6 border-b border-slate-700 pb-5">
                    <p class="text-xs font-bold uppercase tracking-widest text-emerald-300">Hasil pemeriksaan</p>
                    <h2 class="mt-2 break-all text-xl font-bold"><?= h($result['domain']) ?></h2>
                    <p class="mt-2 break-all text-sm text-slate-400"><?= h($result['url']) ?></p>
                    <div class="mt-3 flex flex-wrap gap-2 text-xs">
                        <span class="rounded-full bg-slate-800 px-3 py-1.5 text-slate-300">IP: <?= h($result['ip']) ?></span>
                        <span class="rounded-full bg-slate-800 px-3 py-1.5 text-slate-300">HTTP: <?= $result['http_code'] ?></span>
                    </div>
                </div>

                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div class="metric rounded-2xl p-4">
                        <p class="text-sm text-slate-400">Latensi TCP</p>
                        <p class="mt-2 text-2xl font-extrabold text-violet-300"><?= $result['latency'] < 0 ? 'Timeout' : h((string)$result['latency']) . ' ms' ?></p>
                        <p class="mt-1 text-xs text-slate-500">Waktu membuka koneksi TCP</p>
                    </div>
                    <div class="metric rounded-2xl p-4">
                        <p class="text-sm text-slate-400">Kualitas koneksi</p>
                        <p class="mt-2 text-xl font-bold text-amber-200"><?= h($result['network_quality']) ?></p>
                        <p class="mt-1 text-xs text-slate-500">Kategori berdasarkan latensi</p>
                    </div>
                    <div class="metric rounded-2xl p-4">
                        <p class="text-sm text-slate-400">Skor indikator</p>
                        <p class="mt-2 text-2xl font-extrabold text-emerald-300"><?= $result['health_score'] ?> / 100</p>
                        <p class="mt-1 text-xs text-slate-500">Skor heuristik, bukan audit keamanan</p>
                    </div>
                </div>

                <div class="mt-5 rounded-2xl border border-slate-700 bg-[#0d1728] p-5">
                    <h3 class="font-bold text-cyan-200">Informasi server</h3>
                    <dl class="mt-4 space-y-3 text-sm">
                        <div class="flex flex-col gap-1 sm:flex-row sm:justify-between">
                            <dt class="text-slate-400">Header Server</dt>
                            <dd class="break-all font-medium sm:max-w-[65%] sm:text-right"><?= h($result['server_software']) ?></dd>
                        </div>
                        <div class="flex flex-col gap-1 sm:flex-row sm:justify-between">
                            <dt class="text-slate-400">Estimasi lingkungan</dt>
                            <dd class="sm:max-w-[65%] sm:text-right"><?= h($result['environment']) ?></dd>
                        </div>
                    </dl>
                    <?php if ($result['curl_error'] !== ''): ?>
                        <p class="mt-4 text-sm text-amber-200">Permintaan HTTP mengalami kendala: <?= h($result['curl_error']) ?></p>
                    <?php endif; ?>
                </div>

                <p class="mt-5 text-xs leading-5 text-slate-500">Catatan: header dapat disembunyikan atau dimodifikasi oleh server. Latensi dapat berubah karena lokasi, rute jaringan, firewall, dan beban server. Spesifikasi CPU/RAM fisik tidak bisa dipastikan dari data ini.</p>
            </section>
        <?php endif; ?>

        <footer class="mt-8 text-center text-xs text-slate-500">GRILAB · Network & Server Inspector · Built with PHP</footer>
    </div>
</body>
</html>
