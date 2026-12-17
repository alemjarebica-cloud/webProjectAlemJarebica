<?php

require_once __DIR__ . '/../utils/exceptions.php';

class RoleMiddleware
{
    private array $roles;

    public function __construct(array $roles)
    {
        $this->roles = $roles;
    }

    public function before(array $params): void
    {
        $user = Flight::get('user');
        if ($user === null || !in_array($user['role'], $this->roles, true)) {
            throw new ForbiddenException('You do not have permission to do this.');
        }
    }
}