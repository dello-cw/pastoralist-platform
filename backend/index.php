<?php
/**
 * Pastoralist Digital Platform (PDP)
 * API Entry Point
 * 
 * All requests are routed through this file
 */

// Error reporting (disable in production)
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/logs/error.log');

// Load CORS configuration
require_once __DIR__ . '/config/cors.php';
handleCors();

// Load constants
require_once __DIR__ . '/config/constants.php';

// Load router
$router = require_once __DIR__ . '/routes/api.php';

// Get request method and URI
$method = $_SERVER['REQUEST_METHOD'];
$uri = $_SERVER['REQUEST_URI'];

// Resolve the route
try {
    $router->resolve($method, $uri);
} catch (Exception $e) {
    error_log("Unhandled Exception: " . $e->getMessage());
    require_once __DIR__ . '/utils/Response.php';
    Response::serverError("An unexpected error occurred.");
}
