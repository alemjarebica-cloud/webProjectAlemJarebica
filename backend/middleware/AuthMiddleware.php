<?php

require_once __DIR__ . '/../utils/exceptions.php';

class AuthMiddleware
{
    public function before(array $params): void
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if ($header === '' && function_exists('getallheaders')) {
            foreach (getallheaders() as $name => $value) {
                if (strtolower($name) === 'authorization') {
                    $header = $value;
                }
            }
        }

        if (!preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            throw new UnauthorizedException('Missing or malformed Authorization header.');
        }

        $payload = Flight::auth_service()->verifyToken($matches[1]);
        Flight::set('user', [
            'id' => (int) $payload['sub'],
            'name' => (string) ($payload['name'] ?? ''),
            'role' => (string) ($payload['role'] ?? 'user'),
        ]);
    }
}