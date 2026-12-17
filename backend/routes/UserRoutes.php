<?php

Flight::group('', function () {

    Flight::route('GET /users/@id:[0-9]+', function ($id) {
        Access::requireSelfOrAdmin($id);
        Flight::json(Flight::user_service()->getById($id));
    });

    Flight::route('GET /users/@id:[0-9]+/attempts', function ($id) {
        Access::requireSelfOrAdmin($id);
        Flight::json(Flight::attempt_service()->getByUser($id));
    });

    Flight::route('PUT /users/@id:[0-9]+', function ($id) {
        Access::requireSelfOrAdmin($id);
        $data = Flight::request()->data->getData();
        if (!Access::isAdmin()) {
            unset($data['role']); // nobody can promote themselves
        }
        Flight::json(Flight::user_service()->update($id, $data));
    });

}, [new AuthMiddleware()]);

Flight::group('', function () {

    Flight::route('GET /users', function () {
        Flight::json(Flight::user_service()->getAll());
    });

    Flight::route('POST /users', function () {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::user_service()->add($data), 201);
    });

    Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
        Flight::user_service()->delete($id);
        Flight::json(['message' => 'User deleted.']);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['admin'])]);