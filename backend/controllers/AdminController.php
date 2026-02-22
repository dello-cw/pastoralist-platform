<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Listing.php';
require_once __DIR__ . '/../models/Order.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';

class AdminController {

    private $db;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }

    // Get all users
    public function getUsers() {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($auth);

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 20;
        $role = isset($_GET['role']) ? $_GET['role'] : null;

        $user = new User($this->db);
        $result = $user->getAll($page, $per_page, $role);

        Response::paginated($result['users'], $result['total'], $page, $per_page, "Users retrieved.");
    }

    // Update user status
    public function updateUserStatus($id) {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($auth);

        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['is_verified'])) {
            Response::error("Status is required.", 422);
        }

        $user = new User($this->db);
        if ($user->updateStatus($id, $data['is_verified'])) {
            Response::success(null, "User status updated.");
        } else {
            Response::error("Failed to update user status.");
        }
    }

    // Get platform statistics
    public function getStats() {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($auth);

        $stats = [];

        // Total users
        $stmt = $this->db->query("SELECT COUNT(*) as total FROM users");
        $stats['total_users'] = $stmt->fetch()['total'];

        // Users by role
        $stmt = $this->db->query("SELECT role, COUNT(*) as count FROM users GROUP BY role");
        $stats['users_by_role'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Total listings
        $stmt = $this->db->query("SELECT COUNT(*) as total FROM listings");
        $stats['total_listings'] = $stmt->fetch()['total'];

        // Active listings
        $stmt = $this->db->query("SELECT COUNT(*) as total FROM listings WHERE status = 'active'");
        $stats['active_listings'] = $stmt->fetch()['total'];

        // Total orders
        $stmt = $this->db->query("SELECT COUNT(*) as total FROM orders");
        $stats['total_orders'] = $stmt->fetch()['total'];

        // Orders by status
        $stmt = $this->db->query("SELECT status, COUNT(*) as count FROM orders GROUP BY status");
        $stats['orders_by_status'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Total feeds
        $stmt = $this->db->query("SELECT COUNT(*) as total FROM animal_feeds");
        $stats['total_feeds'] = $stmt->fetch()['total'];

        // Listings by county
        $stmt = $this->db->query("SELECT county, COUNT(*) as count FROM listings WHERE status = 'active' GROUP BY county ORDER BY count DESC LIMIT 10");
        $stats['listings_by_county'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Recent registrations (last 30 days)
        $stmt = $this->db->query("SELECT COUNT(*) as total FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)");
        $stats['new_users_30_days'] = $stmt->fetch()['total'];

        // Completed transactions
        $stmt = $this->db->query("SELECT COUNT(*) as total FROM orders WHERE status = 'completed'");
        $stats['completed_orders'] = $stmt->fetch()['total'];

        Response::success($stats, "Platform statistics retrieved.");
    }

    // Get all listings (admin view)
    public function getAllListings() {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($auth);

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 20;

        $listing = new Listing($this->db);

        // Override to show all statuses for admin
        $offset = ($page - 1) * $per_page;
        $stmt = $this->db->prepare("SELECT l.*, u.name as seller_name, u.phone as seller_phone 
                                     FROM listings l JOIN users u ON l.seller_id = u.id 
                                     ORDER BY l.created_at DESC LIMIT :limit OFFSET :offset");
        $stmt->bindValue(':limit', $per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();
        $listings = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $count_stmt = $this->db->query("SELECT COUNT(*) as total FROM listings");
        $total = $count_stmt->fetch()['total'];

        Response::paginated($listings, $total, $page, $per_page, "All listings retrieved.");
    }

    // Delete listing (admin)
    public function deleteListing($id) {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::isAdmin($auth);

        $stmt = $this->db->prepare("DELETE FROM listings WHERE id = :id");
        $stmt->bindParam(':id', $id);

        if ($stmt->execute()) {
            Response::success(null, "Listing removed by admin.");
        } else {
            Response::error("Failed to remove listing.");
        }
    }
}
