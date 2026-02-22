<?php
class AnimalFeed {
    private $conn;
    private $table = 'animal_feeds';

    public $id;
    public $seller_id;
    public $feed_type;
    public $brand;
    public $quantity;
    public $unit;
    public $price_per_unit;
    public $description;
    public $location;
    public $county;
    public $photo;
    public $status;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create feed listing
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (seller_id, feed_type, brand, quantity, unit, price_per_unit, description, location, county, photo, status) 
                  VALUES (:seller_id, :feed_type, :brand, :quantity, :unit, :price_per_unit, :description, :location, :county, :photo, :status)";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':seller_id', $this->seller_id);
        $stmt->bindParam(':feed_type', $this->feed_type);
        $stmt->bindParam(':brand', $this->brand);
        $stmt->bindParam(':quantity', $this->quantity);
        $stmt->bindParam(':unit', $this->unit);
        $stmt->bindParam(':price_per_unit', $this->price_per_unit);
        $stmt->bindParam(':description', $this->description);
        $stmt->bindParam(':location', $this->location);
        $stmt->bindParam(':county', $this->county);
        $stmt->bindParam(':photo', $this->photo);
        $stmt->bindParam(':status', $this->status);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    // Get all feeds with filters
    public function getAll($page = 1, $per_page = 12, $filters = []) {
        $offset = ($page - 1) * $per_page;
        $where = ["f.status = 'active'"];
        $params = [];

        if (!empty($filters['feed_type'])) {
            $where[] = "f.feed_type = :feed_type";
            $params[':feed_type'] = $filters['feed_type'];
        }
        if (!empty($filters['county'])) {
            $where[] = "f.county = :county";
            $params[':county'] = $filters['county'];
        }
        if (!empty($filters['min_price'])) {
            $where[] = "f.price_per_unit >= :min_price";
            $params[':min_price'] = $filters['min_price'];
        }
        if (!empty($filters['max_price'])) {
            $where[] = "f.price_per_unit <= :max_price";
            $params[':max_price'] = $filters['max_price'];
        }
        if (!empty($filters['search'])) {
            $where[] = "(f.feed_type LIKE :search OR f.brand LIKE :search2 OR f.description LIKE :search3)";
            $params[':search'] = '%' . $filters['search'] . '%';
            $params[':search2'] = '%' . $filters['search'] . '%';
            $params[':search3'] = '%' . $filters['search'] . '%';
        }

        $where_clause = "WHERE " . implode(' AND ', $where);

        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " f $where_clause";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->execute($params);
        $total = $count_stmt->fetch()['total'];

        $query = "SELECT f.*, u.name as seller_name, u.phone as seller_phone, u.county as seller_county, u.rating as seller_rating
                  FROM " . $this->table . " f 
                  JOIN users u ON f.seller_id = u.id
                  $where_clause 
                  ORDER BY f.created_at DESC 
                  LIMIT :limit OFFSET :offset";

        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'feeds' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Get single feed by ID
    public function getById($id) {
        $query = "SELECT f.*, u.name as seller_name, u.phone as seller_phone, u.county as seller_county, u.rating as seller_rating
                  FROM " . $this->table . " f 
                  JOIN users u ON f.seller_id = u.id 
                  WHERE f.id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Get feeds by seller
    public function getBySeller($seller_id, $page = 1, $per_page = 12) {
        $offset = ($page - 1) * $per_page;

        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " WHERE seller_id = :seller_id";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->bindParam(':seller_id', $seller_id);
        $count_stmt->execute();
        $total = $count_stmt->fetch()['total'];

        $query = "SELECT * FROM " . $this->table . " WHERE seller_id = :seller_id ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':seller_id', $seller_id);
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'feeds' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Update feed
    public function update($id, $seller_id, $data) {
        $fields = [];
        $params = [':id' => $id, ':seller_id' => $seller_id];

        $allowed = ['feed_type', 'brand', 'quantity', 'unit', 'price_per_unit', 'description', 'location', 'county', 'photo', 'status'];

        foreach ($allowed as $field) {
            if (isset($data[$field])) {
                $fields[] = "$field = :$field";
                $params[":$field"] = $data[$field];
            }
        }

        if (empty($fields)) return false;

        $fields[] = "updated_at = NOW()";
        $query = "UPDATE " . $this->table . " SET " . implode(', ', $fields) . " WHERE id = :id AND seller_id = :seller_id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute($params);
    }

    // Delete feed
    public function delete($id, $seller_id) {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id AND seller_id = :seller_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':seller_id', $seller_id);
        return $stmt->execute();
    }
}
