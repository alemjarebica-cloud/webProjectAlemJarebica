<?php

use OpenApi\Attributes as OA;

class AuthPaths
{
    #[OA\Post(
        path: '/auth/register', tags: ['auth'], summary: 'Register a new user (the role is always "user") and get a JWT',
        security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/RegisterInput')),
        responses: [
            new OA\Response(response: 201, description: 'Registered; returns the token and the user', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data or the email is already used', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function postRegister() {}

    #[OA\Post(
        path: '/auth/login', tags: ['auth'], summary: 'Log in and get a JWT',
        security: [],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/LoginInput')),
        responses: [
            new OA\Response(response: 200, description: 'Logged in; returns the token and the user', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Missing email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Wrong email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function postLogin() {}
}