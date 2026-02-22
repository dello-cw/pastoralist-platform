<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../models/Livestock.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/FileUpload.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';

class LivestockController {

    private $db;
    private $livestock;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->livestock = new Livestock($this->db);
    }

    // Add new animal
    public function create() {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::requireRole($auth, [ROLE_PASTORALIST, ROLE_ADMIN]);

        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('species', 'Species')
                  ->inArray('species', SPECIES_LIST, 'Species')
                  ->required('breed', 'Breed')
                  ->required('gender', 'Gender')
                  ->inArray('gender', ['male', 'female'], 'Gender');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        $this->livestock->owner_id = $auth['user_id'];
        $this->livestock->species = Validator::sanitize($data['species']);
        $this->livestock->breed = Validator::sanitize($data['breed']);
        $this->livestock->tag_number = isset($data['tag_number']) ? Validator::sanitize($data['tag_number']) : null;
        $this->livestock->gender = $data['gender'];
        $this->livestock->age = isset($data['age']) ? Validator::sanitize($data['age']) : null;
        $this->livestock->weight = isset($data['weight']) ? $data['weight'] : null;
        $this->livestock->health_status = isset($data['health_status']) ? Validator::sanitize($data['health_status']) : 'healthy';
        $this->livestock->color = isset($data['color']) ? Validator::sanitize($data['color']) : null;
        $this->livestock->photo = isset($data['photo']) ? $data['photo'] : null;
        $this->livestock->notes = isset($data['notes']) ? Validator::sanitize($data['notes']) : null;

        if ($this->livestock->create()) {
            $animal = $this->livestock->getById($this->livestock->id);
            Response::success($animal, "Animal added successfully.", 201);
        } else {
            Response::serverError("Failed to add animal.");
        }
    }

    // Get all livestock for current user
    public function getAll() {
        $auth = AuthMiddleware::authenticate();

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;
        $species = isset($_GET['species']) ? $_GET['species'] : null;

        $result = $this->livestock->getByOwner($auth['user_id'], $page, $per_page, $species);

        Response::paginated($result['livestock'], $result['total'], $page, $per_page, "Livestock retrieved.");
    }

    // Get single animal
    public function getOne($id) {
        $auth = AuthMiddleware::authenticate();
        $animal = $this->livestock->getById($id);

        if (!$animal) {
            Response::notFound("Animal not found.");
        }

        // Only owner can view their own livestock details
        if ($animal['owner_id'] != $auth['user_id'] && $auth['role'] !== ROLE_ADMIN) {
            Response::forbidden("You can only view your own livestock.");
        }

        Response::success($animal, "Animal details retrieved.");
    }

    // Update animal
    public function update($id) {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::requireRole($auth, [ROLE_PASTORALIST, ROLE_ADMIN]);

        $data = json_decode(file_get_contents("php://input"), true);

        if ($this->livestock->update($id, $auth['user_id'], $data)) {
            $animal = $this->livestock->getById($id);
            Response::success($animal, "Animal updated successfully.");
        } else {
            Response::error("Failed to update animal or no changes made.");
        }
    }

    // Delete animal
    public function delete($id) {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::requireRole($auth, [ROLE_PASTORALIST, ROLE_ADMIN]);

        if ($this->livestock->delete($id, $auth['user_id'])) {
            Response::success(null, "Animal removed successfully.");
        } else {
            Response::error("Failed to delete animal.");
        }
    }

    // Upload animal photo
    public function uploadPhoto($id) {
        $auth = AuthMiddleware::authenticate();

        if (!isset($_FILES['photo'])) {
            Response::error("No photo uploaded.", 400);
        }

        $result = FileUpload::uploadImage($_FILES['photo'], 'livestock');

        if ($result['success']) {
            $this->livestock->update($id, $auth['user_id'], ['photo' => $result['path']]);
            Response::success(['photo_url' => $result['path']], "Photo uploaded.");
        } else {
            Response::error($result['message'], 400);
        }
    }

    // Get herd statistics
    public function getStats() {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::requireRole($auth, [ROLE_PASTORALIST, ROLE_ADMIN]);

        $stats = $this->livestock->getStats($auth['user_id']);
        Response::success($stats, "Herd statistics retrieved.");
    }
}
