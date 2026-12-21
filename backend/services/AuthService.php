<?php

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../utils/exceptions.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/Logger.php';

class AuthService
{
    private UserService $userService;
    private UserDao $userDao;
    private string $secret;
    private int $ttl;

    public function __construct(?UserService $userService = null, ?UserDao $userDao = null, ?array $config = null)
    {
        $this->userService = $userService ?? new UserService();
        $this->userDao = $userDao ?? new UserDao();
        $config = $config ?? require __DIR__ . '/../config/config.php';

        $secret = (string) ($config['jwt_secret'] ?? '');
        if (strlen($secret) < 32 || str_starts_with($secret, 'CHANGE_ME')) {
            throw new RuntimeException('JWT secret is not configured. Set a random secret of at least 32 characters in config.php.');
        }
        $this->secret = $secret;
        $this->ttl = (int) ($config['jwt_ttl'] ?? 14400);
    }

    public function register(array $data): array
    {
        $data['role'] = 'user'; // nobody can make themselves an admin through registration
        $user = $this->userService->add($data);

        Logger::info("Registration: user id={$user['id']} role={$user['role']}");
        return ['token' => $this->createToken($user), 'user' => $user];
    }

    public function login(array $data): array
    {
        Validator::required($data, ['email', 'password']);
        if (!is_string($data['email']) || !is_string($data['password'])) {
            throw new ValidationException('Email and password must be text.');
        }

        $email = strtolower(trim($data['email']));
        $user = $this->userDao->getByEmail($email);

        if ($user === null || !password_verify($data['password'], $user['password_hash'])) {
            $safeEmail = substr(preg_replace('/\s+/', ' ', $email), 0, 100);
            Logger::error("Failed login for email=$safeEmail");
            throw new UnauthorizedException('Invalid email or password.');
        }

        Logger::info("Login success: user id={$user['id']} role={$user['role']}");
        return [
            'token' => $this->createToken($user),
            'user' => [
                'id' => (int) $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'role' => $user['role'],
            ],
        ];
    }

    public function verifyToken(string $jwt): array
    {
        try {
            return (array) JWT::decode($jwt, new Key($this->secret, 'HS256'));
        } catch (Throwable $e) {
            throw new UnauthorizedException('Invalid or expired token.');
        }
    }

    private function createToken(array $user): string
    {
        $now = time();
        return JWT::encode([
            'iat' => $now,
            'exp' => $now + $this->ttl,
            'sub' => (int) $user['id'],
            'name' => $user['name'],
            'role' => $user['role'],
        ], $this->secret, 'HS256');
    }
}