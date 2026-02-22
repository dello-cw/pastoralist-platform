<?php
class Livestock {
    private $conn;
    private $table = 'livestock';

    public $id;
    public $owner_id;
    public $species;
    public $breed;
    public $tag_number;
    public $gender;
    public $age;
    public $weight;
    public $health_status;
    public $color;
    public $photo;
    public $notes;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create new livestock
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (owner_id, species, breed, tag_number, gender, age, weight, health_status, color, photo, notes) 
                  VALUES (:owner_id, :species, :breed, :tag_number, :gender, :age, :weight, :health_status, :color, :photo, :notes)";

        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(':owner_id', $this->owner_id);
        $stmt->bindParam(':species', $this->species);
        $stmt->bindParam(':breed', $this->breed);
        $stmt->bindParam(':tag_number', $this->tag_number);
        $stmt->bindParam(':gender', $this->gender);
        $stmt->bindParam(':age', $this->age);
        $stmt->bindParam(':weight', $this->weight);
        $stmt->bindParam(':health_status', $this->health_status);
        $stmt->bindParam(':color', $this->color);
        $stmt->bindParam(':photo', $this->photo);
        $stmt->bindParam(':notes', $this->notes);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    // Get all livestock by owner
    public function getByOwner($owner_id, $page = 1, $per_page = 12, $species = null) {
        $offset = ($page - 1) * $per_page;
        $where = "WHERE owner_id = :owner_id";
        $params = [':owner_id' => $owner_id];

        if ($species) {
            $where .= " AND species = :species";
            $params[':species'] = $species;
        }

        // Count
        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " $where";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->execute($params);
        $total = $count_stmt->fetch()['total'];

        // Get data
        $query = "SELECT * FROM " . $this->table . " $where ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'livestock' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Get single by ID
    public function getById($id) {
        $query = "SELECT l.*, u.name as owner_name, u.phone as owner_phone, u.county as owner_county 
                  FROM " . $this->table . " l 
                  JOIN users u ON l.owner_id = u.id 
                  WHERE l.id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Update livestock
    public function update($id, $owner_id, $data) {
        $fields = [];
        $params = [':id' => $id, ':owner_id' => $owner_id];

        $allowed = ['species', 'breed', 'tag_number', 'gender', 'age', 'weight', 'health_status', 'color', 'photo', 'notes'];

        foreach ($allowed as $field) {
            if (isset($data[$field])) {
                $fields[] = "$field = :$field";
                $params[":$field"] = htmlspecialchars(strip_tags($data[$field]));
            }
        }

        if (empty($fields)) return false;

        $fields[] = "updated_at = NOW()";
        $query = "UPDATE " . $this->table . " SET " . implode(', ', $fields) . " WHERE id = :id AND owner_id = :owner_id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute($params);
    }

    // Delete livestock
    public function delete($id, $owner_id) {
        $query = "DELETE FROM " . $this->table . " WHERE id = :id AND owner_id = :owner_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':owner_id', $owner_id);
        return $stmt->execute();
    }

    // Get herd statistics
    public function getStats($owner_id) {
        $stats = [];

        // Total count
        $query = "SELECT COUNT(*) as total FROM " . $this->table . " WHERE owner_id = :owner_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':owner_id', $owner_id);
        $stmt->execute();
        $stats['total_animals'] = $stmt->fetch()['total'];

        // Count by species
        $query = "SELECT species, COUNT(*) as count FROM " . $this->table . " WHERE owner_id = :owner_id GROUP BY species";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':owner_id', $owner_id);
        $stmt->execute();
        $stats['by_species'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Count by gender
        $query = "SELECT gender, COUNT(*) as count FROM " . $this->table . " WHERE owner_id = :owner_id GROUP BY gender";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':owner_id', $owner_id);
        $stmt->execute();
        $stats['by_gender'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Count by health status
        $query = "SELECT health_status, COUNT(*) as count FROM " . $this->table . " WHERE owner_id = :owner_id GROUP BY health_status";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':owner_id', $owner_id);
        $stmt->execute();
        $stats['by_health'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return $stats;
    }
}
