<?php

require_once __DIR__ . '/exceptions.php';

class Access
{
    public static function user(): array
    {
        return Flight::get('user') ?? throw new UnauthorizedException();
    }

    public static function isAdmin(): bool
    {
        return self::user()['role'] === 'admin';
    }

    public static function requireSelfOrAdmin(int $id): void
    {
        $user = self::user();
        if ($user['role'] !== 'admin' && $user['id'] !== $id) {
            throw new ForbiddenException('You can only access your own data.');
        }
    }
}