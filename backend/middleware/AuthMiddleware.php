<?php
require_once __DIR__ . '/../utils/JWTHandler.php';
require_once __DIR__ . '/../utils/Response.php';

class AuthMiddleware {

    public static function authenticate() {
        $token = JWTHandler::getTokenFromHeader();

        if (!$token) {
            Response::unauthorized("Access token is required.");
        }

        $decoded = JWTHandler::validateToken($token);

        if (!$decoded) {
            Response::unauthorized("Invalid or expired token.");
        }

        return $decoded;
    }

    public static function optionalAuth() {
        $token = JWTHandler::getTokenFromHeader();

        if (!$token) {
            return null;
        }

        return JWTHandler::validateToken($token);
    }
}
