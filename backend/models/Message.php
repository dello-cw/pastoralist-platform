<?php
class Message {
    private $conn;
    private $table = 'messages';

    public $id;
    public $sender_id;
    public $receiver_id;
    public $listing_id;
    public $message;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Send message
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (sender_id, receiver_id, listing_id, message) 
                  VALUES (:sender_id, :receiver_id, :listing_id, :message)";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sender_id', $this->sender_id);
        $stmt->bindParam(':receiver_id', $this->receiver_id);
        $stmt->bindParam(':listing_id', $this->listing_id);
        $stmt->bindParam(':message', $this->message);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    // Get conversation between two users
    public function getConversation($user1_id, $user2_id, $page = 1, $per_page = 50) {
        $offset = ($page - 1) * $per_page;

        $query = "SELECT m.*, 
                  s.name as sender_name, s.profile_photo as sender_photo,
                  r.name as receiver_name
                  FROM " . $this->table . " m
                  JOIN users s ON m.sender_id = s.id
                  JOIN users r ON m.receiver_id = r.id
                  WHERE (m.sender_id = :u1 AND m.receiver_id = :u2)
                  OR (m.sender_id = :u3 AND m.receiver_id = :u4)
                  ORDER BY m.created_at ASC 
                  LIMIT :limit OFFSET :offset";

        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':u1', $user1_id);
        $stmt->bindValue(':u2', $user2_id);
        $stmt->bindValue(':u3', $user2_id);
        $stmt->bindValue(':u4', $user1_id);
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Get all conversations for a user
    public function getConversations($user_id) {
        $query = "SELECT 
                    CASE 
                        WHEN m.sender_id = :uid THEN m.receiver_id 
                        ELSE m.sender_id 
                    END as other_user_id,
                    u.name as other_user_name,
                    u.profile_photo as other_user_photo,
                    m.message as last_message,
                    m.created_at as last_message_time,
                    (SELECT COUNT(*) FROM " . $this->table . " 
                     WHERE sender_id = other_user_id AND receiver_id = :uid2 AND is_read = 0) as unread_count
                  FROM " . $this->table . " m
                  JOIN users u ON u.id = CASE WHEN m.sender_id = :uid3 THEN m.receiver_id ELSE m.sender_id END
                  WHERE m.sender_id = :uid4 OR m.receiver_id = :uid5
                  GROUP BY other_user_id
                  ORDER BY last_message_time DESC";

        // Simplified approach
        $query = "SELECT DISTINCT
                    CASE WHEN m.sender_id = :uid THEN m.receiver_id ELSE m.sender_id END as other_user_id,
                    u.name as other_user_name,
                    u.profile_photo as other_user_photo
                  FROM " . $this->table . " m
                  JOIN users u ON u.id = CASE WHEN m.sender_id = :uid2 THEN m.receiver_id ELSE m.sender_id END
                  WHERE m.sender_id = :uid3 OR m.receiver_id = :uid4
                  ORDER BY m.created_at DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':uid', $user_id);
        $stmt->bindValue(':uid2', $user_id);
        $stmt->bindValue(':uid3', $user_id);
        $stmt->bindValue(':uid4', $user_id);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Mark messages as read
    public function markAsRead($sender_id, $receiver_id) {
        $query = "UPDATE " . $this->table . " SET is_read = 1 WHERE sender_id = :sender_id AND receiver_id = :receiver_id AND is_read = 0";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':sender_id', $sender_id);
        $stmt->bindParam(':receiver_id', $receiver_id);
        return $stmt->execute();
    }

    // Get unread count
    public function getUnreadCount($user_id) {
        $query = "SELECT COUNT(*) as count FROM " . $this->table . " WHERE receiver_id = :user_id AND is_read = 0";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        return $stmt->fetch()['count'];
    }
}
