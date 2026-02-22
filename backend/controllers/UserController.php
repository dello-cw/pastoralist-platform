<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/FileUpload.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class UserController {

    private $db;
    private $user;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->user = new User($this->db);
    }

    // Get current user profile
    public function getProfile() {
        $auth = AuthMiddleware::authenticate();
        $user = $this->user->findById($auth['user_id']);

        if (!$user) {
            Response::notFound("User not found.");
        }

        Response::success($user, "Profile retrieved.");
    }

    // Update profile
    public function updateProfile() {
        $auth = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        if ($this->user->updateProfile($auth['user_id'], $data)) {
            $updated_user = $this->user->findById($auth['user_id']);
            Response::success($updated_user, "Profile updated successfully.");
        } else {
            Response::error("Failed to update profile.");
        }
    }

    // Upload profile photo
    public function uploadPhoto() {
        $auth = AuthMiddleware::authenticate();

        if (!isset($_FILES['photo'])) {
            Response::error("No photo uploaded.", 400);
        }

        $result = FileUpload::uploadImage($_FILES['photo'], 'profiles');

        if ($result['success']) {
            $this->user->updateProfile($auth['user_id'], ['profile_photo' => $result['path']]);
            Response::success(['photo_url' => $result['path']], "Photo uploaded successfully.");
        } else {
            Response::error($result['message'], 400);
        }
    }

    // Get public user profile
    public function getPublicProfile($id) {
        $user = $this->user->findById($id);

        if (!$user) {
            Response::notFound("User not found.");
        }

        // Remove sensitive data for public view
        unset($user['email']);

        Response::success($user, "User profile retrieved.");
    }
}
