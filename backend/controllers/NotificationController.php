<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/Notification.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class NotificationController {

    private $db;
    private $notification;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->notification = new Notification($this->db);
    }

    // Get notifications
    public function getAll() {
        $auth = AuthMiddleware::authenticate();

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 20;

        $result = $this->notification->getByUser($auth['user_id'], $page, $per_page);

        Response::paginated($result['notifications'], $result['total'], $page, $per_page, "Notifications retrieved.");
    }

    // Mark as read
    public function markAsRead($id) {
        $auth = AuthMiddleware::authenticate();

        if ($this->notification->markAsRead($id, $auth['user_id'])) {
            Response::success(null, "Notification marked as read.");
        } else {
            Response::error("Failed to update notification.");
        }
    }

    // Get unread count
    public function getUnreadCount() {
        $auth = AuthMiddleware::authenticate();
        $count = $this->notification->getUnreadCount($auth['user_id']);
        Response::success(['unread_count' => (int)$count], "Unread count retrieved.");
    }

    // Mark all as read
    public function markAllAsRead() {
        $auth = AuthMiddleware::authenticate();
        $this->notification->markAllAsRead($auth['user_id']);
        Response::success(null, "All notifications marked as read.");
    }
}
