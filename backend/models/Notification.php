<?php
class Notification {
    private $conn;
    private $table = 'notifications';

    public $id;
    public $user_id;
    public $title;
    public $message;
    public $type;
    public $link;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create notification
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (user_id, title, message, type, link) 
                  VALUES (:user_id, :title, :message, :type, :link)";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $this->user_id);
        $stmt->bindParam(':title', $this->title);
        $stmt->bindParam(':message', $this->message);
        $stmt->bindParam(':type', $this->type);
        $stmt->bindParam(':link', $this->link);

        return $stmt->execute();
    }

    // Get user notifications
    public function getByUser($user_id, $page = 1, $per_page = 20) {
        $offset = ($page - 1) * $per_page;

        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " WHERE user_id = :user_id";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->bindParam(':user_id', $user_id);
        $count_stmt->execute();
        $total = $count_stmt->fetch()['total'];

        $query = "SELECT * FROM " . $this->table . " WHERE user_id = :user_id ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':user_id', $user_id);
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'notifications' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Mark as read
    public function markAsRead($id, $user_id) {
        $query = "UPDATE " . $this->table . " SET is_read = 1 WHERE id = :id AND user_id = :user_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':user_id', $user_id);
        return $stmt->execute();
    }

    // Get unread count
    public function getUnreadCount($user_id) {
        $query = "SELECT COUNT(*) as count FROM " . $this->table . " WHERE user_id = :user_id AND is_read = 0";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        return $stmt->fetch()['count'];
    }

    // Mark all as read
    public function markAllAsRead($user_id) {
        $query = "UPDATE " . $this->table . " SET is_read = 1 WHERE user_id = :user_id AND is_read = 0";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        return $stmt->execute();
    }
}
