<?php

require_once __DIR__ . '/../utils/Logger.php';

class RequestLogMiddleware
{
    public static function register(): void
    {
        $start = microtime(true);
        $method = $_SERVER['REQUEST_METHOD'] ?? 'CLI';
        $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        $base = dirname($_SERVER['SCRIPT_NAME'] ?? '');
        if ($base !== '/' && $base !== '.' && str_starts_with($path, $base)) {
            $path = substr($path, strlen($base));
        }

        register_shutdown_function(function () use ($start, $method, $path) {
            $user = Flight::get('user');
            $who = $user ? "user={$user['id']} role={$user['role']}" : 'user=guest';
            $ms = (int) round((microtime(true) - $start) * 1000);
            Logger::info("$method $path " . http_response_code() . " $who {$ms}ms");
        });
    }
}