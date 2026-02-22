<?php
class Review {
    private $conn;
    private $table = 'reviews';

    public $id;
    public $reviewer_id;
    public $reviewed_id;
    public $order_id;
    public $rating;
    public $comment;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create review
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (reviewer_id, reviewed_id, order_id, rating, comment) 
                  VALUES (:reviewer_id, :reviewed_id, :order_id, :rating, :comment)";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':reviewer_id', $this->reviewer_id);
        $stmt->bindParam(':reviewed_id', $this->reviewed_id);
        $stmt->bindParam(':order_id', $this->order_id);
        $stmt->bindParam(':rating', $this->rating);
        $stmt->bindParam(':comment', $this->comment);

        return $stmt->execute();
    }

    // Get reviews for a user
    public function getByUser($user_id, $page = 1, $per_page = 10) {
        $offset = ($page - 1) * $per_page;

        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " WHERE reviewed_id = :user_id";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->bindParam(':user_id', $user_id);
        $count_stmt->execute();
        $total = $count_stmt->fetch()['total'];

        $query = "SELECT r.*, u.name as reviewer_name, u.profile_photo as reviewer_photo 
                  FROM " . $this->table . " r 
                  JOIN users u ON r.reviewer_id = u.id 
                  WHERE r.reviewed_id = :user_id 
                  ORDER BY r.created_at DESC 
                  LIMIT :limit OFFSET :offset";
        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':user_id', $user_id);
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'reviews' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Check if review exists for order
    public function existsForOrder($order_id, $reviewer_id) {
        $query = "SELECT id FROM " . $this->table . " WHERE order_id = :order_id AND reviewer_id = :reviewer_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':order_id', $order_id);
        $stmt->bindParam(':reviewer_id', $reviewer_id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
