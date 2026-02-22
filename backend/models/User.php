<?php
class User {
    private $conn;
    private $table = 'users';

    public $id;
    public $name;
    public $phone;
    public $email;
    public $password_hash;
    public $role;
    public $county;
    public $location;
    public $id_number;
    public $profile_photo;
    public $rating;
    public $is_verified;
    public $otp_code;
    public $otp_expiry;
    public $created_at;
    public $updated_at;

    public function __construct($db) {
        $this->conn = $db;
    }

    // Create new user
    public function create() {
        $query = "INSERT INTO " . $this->table . " 
                  (name, phone, email, password_hash, role, county, location, id_number, otp_code, otp_expiry) 
                  VALUES (:name, :phone, :email, :password_hash, :role, :county, :location, :id_number, :otp_code, :otp_expiry)";

        $stmt = $this->conn->prepare($query);

        // Sanitize inputs
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->phone = htmlspecialchars(strip_tags($this->phone));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->role = htmlspecialchars(strip_tags($this->role));
        $this->county = htmlspecialchars(strip_tags($this->county));
        $this->location = htmlspecialchars(strip_tags($this->location));

        $stmt->bindParam(':name', $this->name);
        $stmt->bindParam(':phone', $this->phone);
        $stmt->bindParam(':email', $this->email);
        $stmt->bindParam(':password_hash', $this->password_hash);
        $stmt->bindParam(':role', $this->role);
        $stmt->bindParam(':county', $this->county);
        $stmt->bindParam(':location', $this->location);
        $stmt->bindParam(':id_number', $this->id_number);
        $stmt->bindParam(':otp_code', $this->otp_code);
        $stmt->bindParam(':otp_expiry', $this->otp_expiry);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    // Find user by phone
    public function findByPhone($phone) {
        $query = "SELECT * FROM " . $this->table . " WHERE phone = :phone LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':phone', $phone);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Find user by email
    public function findByEmail($email) {
        $query = "SELECT * FROM " . $this->table . " WHERE email = :email LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Find user by ID
    public function findById($id) {
        $query = "SELECT id, name, phone, email, role, county, location, profile_photo, rating, is_verified, created_at 
                  FROM " . $this->table . " WHERE id = :id LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Update profile
    public function updateProfile($id, $data) {
        $fields = [];
        $params = [':id' => $id];

        $allowed_fields = ['name', 'email', 'county', 'location', 'profile_photo'];

        foreach ($allowed_fields as $field) {
            if (isset($data[$field])) {
                $fields[] = "$field = :$field";
                $params[":$field"] = htmlspecialchars(strip_tags($data[$field]));
            }
        }

        if (empty($fields)) {
            return false;
        }

        $fields[] = "updated_at = NOW()";
        $query = "UPDATE " . $this->table . " SET " . implode(', ', $fields) . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        return $stmt->execute($params);
    }

    // Verify OTP
    public function verifyOTP($phone, $otp_code) {
        $query = "SELECT id FROM " . $this->table . " 
                  WHERE phone = :phone AND otp_code = :otp_code AND otp_expiry > NOW() LIMIT 1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':otp_code', $otp_code);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Mark user as verified
    public function markVerified($id) {
        $query = "UPDATE " . $this->table . " SET is_verified = 1, otp_code = NULL, otp_expiry = NULL WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        return $stmt->execute();
    }

    // Update OTP
    public function updateOTP($phone, $otp_code, $otp_expiry) {
        $query = "UPDATE " . $this->table . " SET otp_code = :otp_code, otp_expiry = :otp_expiry WHERE phone = :phone";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':phone', $phone);
        $stmt->bindParam(':otp_code', $otp_code);
        $stmt->bindParam(':otp_expiry', $otp_expiry);
        return $stmt->execute();
    }

    // Get all users (admin)
    public function getAll($page = 1, $per_page = 12, $role = null) {
        $offset = ($page - 1) * $per_page;
        $where = "";
        $params = [];

        if ($role) {
            $where = "WHERE role = :role";
            $params[':role'] = $role;
        }

        // Count total
        $count_query = "SELECT COUNT(*) as total FROM " . $this->table . " $where";
        $count_stmt = $this->conn->prepare($count_query);
        $count_stmt->execute($params);
        $total = $count_stmt->fetch()['total'];

        // Get paginated results
        $query = "SELECT id, name, phone, email, role, county, location, rating, is_verified, created_at 
                  FROM " . $this->table . " $where ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->conn->prepare($query);
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', (int)$per_page, PDO::PARAM_INT);
        $stmt->bindValue(':offset', (int)$offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'users' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'total' => $total
        ];
    }

    // Update user status (admin)
    public function updateStatus($id, $is_verified) {
        $query = "UPDATE " . $this->table . " SET is_verified = :status, updated_at = NOW() WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':status', $is_verified);
        return $stmt->execute();
    }

    // Update rating
    public function updateRating($id) {
        $query = "UPDATE " . $this->table . " 
                  SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE reviewed_id = :id)
                  WHERE id = :uid";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(':id', $id);
        $stmt->bindParam(':uid', $id);
        return $stmt->execute();
    }
}
