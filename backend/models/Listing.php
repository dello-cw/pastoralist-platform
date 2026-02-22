<?php
class Listing {
    private $conn;
    private $table = 'listings';

    public $id;
    public $seller_id;
    public $livestock_id;
    public $category;
    public $title;
    public $description;
    public $price;
    public $negotiable;
    public $location;
    public $county;
    public $photos;
    public $status;
    public $views_count;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create new listing
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (seller_id, livestock_id, category, title, description, price, negotiable, location, county, photos, status, expires_at) 
                  VALUES (:seller_id, :livestock_id, :category, :title, :description, :price, :negotiable, :location, :county, :photos, :status, DATE_ADD(NOW(), INTERVAL 30 DAY))";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':seller_id', $this->seller_id);
        $stmt->bindParam(':livestock_id', $this->livestock_id);
        $stmt->bindParam(':category', $this->category);
        $stmt->bindParam(':title', $this->title);
        $stmt->bindParam(':description', $this->description);
        $stmt->bindParam(':price', $this->price);
        $stmt->bindParam(':negotiable', $this->negotiable);
        $stmt->bindParam(':location', $this->location);
        $stmt->bindParam(':county', $this->county);
        $stmt->bindParam(':photos', $this->photos);
        $stmt->bindParam(':status', $this->status);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    // Browse all active listings with filters
    public function getAll($page = 1, $per_page = 12, $filters = []) {
        $offset = ($page - 1) * $per_page;
        $where = ["l.status = 'active'"];
        $params = [];

        if (!empty($filters['category'])) {
            $where[] = "l.category = :category";
            $params[':category'] = $filters['category'];
        }
        if (!empty($filters['county'])) {
            $where[] = "l.county = :county";
            $params[':county'] = $filters['county'];
        }
        if (!empty($filters['min_price'])) {
            $where[] = "l.price >= :min_price";
            $params[':min_price'] = $filters['min_price'];
        }
        if (!empty($filters['max_price'])) {
            $where[] = "l.price <= :max_price";
            $params[':max_price'] = $filters['max_price'];
        }
        if (!empty($filters['search'])) {
            $where[] = "(l.title LIKE :search OR l.description LIKE :search2)";
            $params[':search'] = '%' . $filters['search'] . '%';
            $params[':search2'] = '%' . $filters['search'] . '%';
        }

        $where_clause = "WHERE " . implode(' AND ', $where);

        // Count
        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " l $where_clause";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->execute($params);
        $total = $count_stmt->fetch()['total'];

        // Get data with seller info
        $query = "SELECT l.*, u.name as seller_name, u.phone as seller_phone, u.county as seller_county, u.rating as seller_rating
                  FROM " . $this->table . " l 
                  JOIN users u ON l.seller_id = u.id
                  $where_clause 
                  ORDER BY l.created_at DESC 
                  LIMIT :limit OFFSET :offset";

        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'listings' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Get single listing by ID
    public function getById($id) {
        $query = "SELECT l.*, u.name as seller_name, u.phone as seller_phone, u.county as seller_county, u.rating as seller_rating, u.profile_photo as seller_photo
                  FROM " . $this->table . " l 
                  JOIN users u ON l.seller_id = u.id 
                  WHERE l.id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Get listings by seller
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
            'listings' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Update listing
    public function update($id, $seller_id, $data) {
        $fields = [];
        $params = [':id' => $id, ':seller_id' => $seller_id];

        $allowed = ['title', 'description', 'price', 'negotiable', 'location', 'county', 'photos', 'status'];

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

    // Delete listing
    public function delete($id, $seller_id) {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id AND seller_id = :seller_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':seller_id', $seller_id);
        return $stmt->execute();
    }

    // Increment view count
    public function incrementViews($id) {
        $query = "UPDATE " . $this->table . " SET views_count = views_count + 1 WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }
}
