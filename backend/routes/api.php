<?php
require_once __DIR__ . '/../controllers/AuthController.php';
require_once __DIR__ . '/../controllers/UserController.php';
require_once __DIR__ . '/../controllers/LivestockController.php';
require_once __DIR__ . '/../controllers/ListingController.php';
require_once __DIR__ . '/../controllers/FeedController.php';
require_once __DIR__ . '/../controllers/OrderController.php';
require_once __DIR__ . '/../controllers/MessageController.php';
require_once __DIR__ . '/../controllers/NotificationController.php';
require_once __DIR__ . '/../controllers/ReviewController.php';
require_once __DIR__ . '/../controllers/AdminController.php';
require_once __DIR__ . '/../utils/Response.php';

class Router {
    private $routes = [];

    public function get($path, $callback) {
        $this->routes['GET'][$path] = $callback;
    }

    public function post($path, $callback) {
        $this->routes['POST'][$path] = $callback;
    }

    public function put($path, $callback) {
        $this->routes['PUT'][$path] = $callback;
    }

    public function delete($path, $callback) {
        $this->routes['DELETE'][$path] = $callback;
    }

    public function resolve($method, $uri) {
        // Remove query string
        $uri = parse_url($uri, PHP_URL_PATH);

        // Remove base path (adjust based on your setup)
        $base = '/pastoralist-platform/backend/api';
        $uri = str_replace($base, '', $uri);

        // Remove trailing slash
        $uri = rtrim($uri, '/');
        if (empty($uri)) $uri = '/';

        // Check exact match first
        if (isset($this->routes[$method][$uri])) {
            return call_user_func($this->routes[$method][$uri]);
        }

        // Check for parameterized routes
        foreach ($this->routes[$method] ?? [] as $route => $callback) {
            $pattern = preg_replace('/\{([a-zA-Z]+)\}/', '([a-zA-Z0-9]+)', $route);
            $pattern = "#^" . $pattern . "$#";

            if (preg_match($pattern, $uri, $matches)) {
                array_shift($matches);
                return call_user_func_array($callback, $matches);
            }
        }

        Response::notFound("Endpoint not found: $method $uri");
    }
}

// Initialize Router
$router = new Router();

// ==========================================
//  AUTHENTICATION ROUTES
// ==========================================
$router->post('/auth/register', function() {
    $controller = new AuthController();
    $controller->register();
});

$router->post('/auth/login', function() {
    $controller = new AuthController();
    $controller->login();
});

$router->post('/auth/verify-otp', function() {
    $controller = new AuthController();
    $controller->verifyOTP();
});

$router->post('/auth/forgot-password', function() {
    $controller = new AuthController();
    $controller->forgotPassword();
});

$router->post('/auth/reset-password', function() {
    $controller = new AuthController();
    $controller->resetPassword();
});

// ==========================================
//  USER ROUTES
// ==========================================
$router->get('/users/profile', function() {
    $controller = new UserController();
    $controller->getProfile();
});

$router->put('/users/profile', function() {
    $controller = new UserController();
    $controller->updateProfile();
});

$router->post('/users/profile/photo', function() {
    $controller = new UserController();
    $controller->uploadPhoto();
});

$router->get('/users/{id}', function($id) {
    $controller = new UserController();
    $controller->getPublicProfile($id);
});

// ==========================================
//  LIVESTOCK ROUTES
// ==========================================
$router->get('/livestock', function() {
    $controller = new LivestockController();
    $controller->getAll();
});

$router->post('/livestock', function() {
    $controller = new LivestockController();
    $controller->create();
});

$router->get('/livestock/stats', function() {
    $controller = new LivestockController();
    $controller->getStats();
});

$router->get('/livestock/{id}', function($id) {
    $controller = new LivestockController();
    $controller->getOne($id);
});

$router->put('/livestock/{id}', function($id) {
    $controller = new LivestockController();
    $controller->update($id);
});

$router->delete('/livestock/{id}', function($id) {
    $controller = new LivestockController();
    $controller->delete($id);
});

$router->post('/livestock/{id}/photo', function($id) {
    $controller = new LivestockController();
    $controller->uploadPhoto($id);
});

// ==========================================
//  MARKETPLACE / LISTING ROUTES
// ==========================================
$router->get('/listings', function() {
    $controller = new ListingController();
    $controller->getAll();
});

$router->post('/listings', function() {
    $controller = new ListingController();
    $controller->create();
});

$router->get('/listings/my-listings', function() {
    $controller = new ListingController();
    $controller->getMyListings();
});

$router->get('/listings/search', function() {
    $controller = new ListingController();
    $controller->search();
});

$router->get('/listings/{id}', function($id) {
    $controller = new ListingController();
    $controller->getOne($id);
});

$router->put('/listings/{id}', function($id) {
    $controller = new ListingController();
    $controller->update($id);
});

$router->delete('/listings/{id}', function($id) {
    $controller = new ListingController();
    $controller->delete($id);
});

// ==========================================
//  ANIMAL FEEDS ROUTES
// ==========================================
$router->get('/feeds', function() {
    $controller = new FeedController();
    $controller->getAll();
});

$router->post('/feeds', function() {
    $controller = new FeedController();
    $controller->create();
});

$router->get('/feeds/my-feeds', function() {
    $controller = new FeedController();
    $controller->getMyFeeds();
});

$router->get('/feeds/search', function() {
    $controller = new FeedController();
    $controller->search();
});

$router->get('/feeds/{id}', function($id) {
    $controller = new FeedController();
    $controller->getOne($id);
});

$router->put('/feeds/{id}', function($id) {
    $controller = new FeedController();
    $controller->update($id);
});

$router->delete('/feeds/{id}', function($id) {
    $controller = new FeedController();
    $controller->delete($id);
});

// ==========================================
//  ORDER ROUTES
// ==========================================
$router->get('/orders', function() {
    $controller = new OrderController();
    $controller->getAll();
});

$router->post('/orders', function() {
    $controller = new OrderController();
    $controller->create();
});

$router->get('/orders/{id}', function($id) {
    $controller = new OrderController();
    $controller->getOne($id);
});

$router->put('/orders/{id}/accept', function($id) {
    $controller = new OrderController();
    $controller->accept($id);
});

$router->put('/orders/{id}/reject', function($id) {
    $controller = new OrderController();
    $controller->reject($id);
});

$router->put('/orders/{id}/counter', function($id) {
    $controller = new OrderController();
    $controller->counter($id);
});

$router->put('/orders/{id}/complete', function($id) {
    $controller = new OrderController();
    $controller->complete($id);
});

// ==========================================
//  MESSAGE ROUTES
// ==========================================
$router->post('/messages', function() {
    $controller = new MessageController();
    $controller->send();
});

$router->get('/messages/conversations', function() {
    $controller = new MessageController();
    $controller->getConversations();
});

$router->get('/messages/unread', function() {
    $controller = new MessageController();
    $controller->getUnreadCount();
});

$router->get('/messages/{userId}', function($userId) {
    $controller = new MessageController();
    $controller->getConversation($userId);
});

// ==========================================
//  NOTIFICATION ROUTES
// ==========================================
$router->get('/notifications', function() {
    $controller = new NotificationController();
    $controller->getAll();
});

$router->get('/notifications/unread', function() {
    $controller = new NotificationController();
    $controller->getUnreadCount();
});

$router->put('/notifications/read-all', function() {
    $controller = new NotificationController();
    $controller->markAllAsRead();
});

$router->put('/notifications/{id}/read', function($id) {
    $controller = new NotificationController();
    $controller->markAsRead($id);
});

// ==========================================
//  REVIEW ROUTES
// ==========================================
$router->post('/reviews', function() {
    $controller = new ReviewController();
    $controller->create();
});

$router->get('/reviews/user/{id}', function($id) {
    $controller = new ReviewController();
    $controller->getByUser($id);
});

// ==========================================
//  ADMIN ROUTES
// ==========================================
$router->get('/admin/users', function() {
    $controller = new AdminController();
    $controller->getUsers();
});

$router->put('/admin/users/{id}/status', function($id) {
    $controller = new AdminController();
    $controller->updateUserStatus($id);
});

$router->get('/admin/stats', function() {
    $controller = new AdminController();
    $controller->getStats();
});

$router->get('/admin/listings', function() {
    $controller = new AdminController();
    $controller->getAllListings();
});

$router->delete('/admin/listings/{id}', function($id) {
    $controller = new AdminController();
    $controller->deleteListing($id);
});

return $router;
