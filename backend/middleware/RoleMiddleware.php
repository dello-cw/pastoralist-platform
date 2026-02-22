<?php
require_once __DIR__ . '/../utils/Response.php';

class RoleMiddleware {

    public static function requireRole($user_data, $allowed_roles) {
        if (!is_array($allowed_roles)) {
            $allowed_roles = [$allowed_roles];
        }

        if (!isset($user_data['role']) || !in_array($user_data['role'], $allowed_roles)) {
            Response::forbidden("You do not have permission to access this resource.");
        }

        return true;
    }

    public static function isAdmin($user_data) {
        return self::requireRole($user_data, [ROLE_ADMIN]);
    }

    public static function isPastoralist($user_data) {
        return self::requireRole($user_data, [ROLE_PASTORALIST]);
    }

    public static function isBuyer($user_data) {
        return self::requireRole($user_data, [ROLE_BUYER]);
    }

    public static function isPastoralistOrAdmin($user_data) {
        return self::requireRole($user_data, [ROLE_PASTORALIST, ROLE_ADMIN]);
    }

    public static function isBuyerOrAdmin($user_data) {
        return self::requireRole($user_data, [ROLE_BUYER, ROLE_ADMIN]);
    }
}
