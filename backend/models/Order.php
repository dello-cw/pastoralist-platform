<?php
class Order {
    private $conn;
    private $table = 'orders';

    public $id;
    public $listing_id;
    public $buyer_id;
    public $seller_id;
    public $offered_price;
    public $status;
    public $message;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create order
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (listing_id, buyer_id, seller_id, offered_price, status, message) 
                  VALUES (:listing_id, :buyer_id, :seller_id, :offered_price, :status, :message)";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':listing_id', $this->listing_id);
        $stmt->bindParam(':buyer_id', $this->buyer_id);
        $stmt->bindParam(':seller_id', $this->seller_id);
        $stmt->bindParam(':offered_price', $this->offered_price);
        $stmt->bindParam(':status', $this->status);
        $stmt->bindParam(':message', $this->message);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    // Get orders for user (buyer or seller)
    public function getByUser($user_id, $role = 'buyer', $page = 1, $per_page = 12, $status = null) {
        $offset = ($page - 1) * $per_page;
        $role_field = ($role === 'seller') ? 'seller_id' : 'buyer_id';

        $where = "WHERE o.$role_field = :user_id";
        $params = [':user_id' => $user_id];

        if ($status) {
            $where .= " AND o.status = :status";
            $params[':status'] = $status;
        }

        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " o $where";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->execute($params);
        $total = $count_stmt->fetch()['total'];

        $query = "SELECT o.*, l.title as listing_title, l.price as listing_price, l.photos as listing_photos,
                  buyer.name as buyer_name, buyer.phone as buyer_phone,
                  seller.name as seller_name, seller.phone as seller_phone
                  FROM " . $this->table . " o 
                  JOIN listings l ON o.listing_id = l.id
                  JOIN users buyer ON o.buyer_id = buyer.id
                  JOIN users seller ON o.seller_id = seller.id
                  $where 
                  ORDER BY o.created_at DESC 
                  LIMIT :limit OFFSET :offset";

        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'orders' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Get order by ID
    public function getById($id) {
        $query = "SELECT o.*, l.title as listing_title, l.price as listing_price, l.photos as listing_photos, l.category,
                  buyer.name as buyer_name, buyer.phone as buyer_phone, buyer.county as buyer_county,
                  seller.name as seller_name, seller.phone as seller_phone, seller.county as seller_county
                  FROM " . $this->table . " o 
                  JOIN listings l ON o.listing_id = l.id
                  JOIN users buyer ON o.buyer_id = buyer.id
                  JOIN users seller ON o.seller_id = seller.id
                  WHERE o.id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Update order status
    public function updateStatus($id, $user_id, $status, $counter_price = null) {
        $fields = "status = :status, updated_at = NOW()";
        $params = [':id' => $id, ':user_id' => $user_id, ':status' => $status];

        if ($counter_price !== null) {
            $fields .= ", offered_price = :counter_price";
            $params[':counter_price'] = $counter_price;
        }

        $query = "UPDATE " . $this->table . " SET $fields WHERE id = :id AND (buyer_id = :user_id OR seller_id = :user_id2)";
        $params[':user_id2'] = $user_id;
        $stmt = $this->conn->prepare($query);
        return $stmt->execute($params);
    }

    // Check if buyer already has pending order for listing
    public function existingOrder($listing_id, $buyer_id) {
        $query = "SELECT id FROM " . $this->table . " WHERE listing_id = :listing_id AND buyer_id = :buyer_id AND status IN ('pending', 'countered')";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':listing_id', $listing_id);
        $stmt->bindParam(':buyer_id', $buyer_id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
