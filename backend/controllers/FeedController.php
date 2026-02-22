<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../models/AnimalFeed.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/FileUpload.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';

class FeedController {

    private $db;
    private $feed;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->feed = new AnimalFeed($this->db);
    }

    // Create feed listing
    public function create() {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::requireRole($auth, [ROLE_PASTORALIST, ROLE_ADMIN]);

        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('feed_type', 'Feed Type')
                  ->required('quantity', 'Quantity')
                  ->numeric('quantity', 'Quantity')
                  ->required('price_per_unit', 'Price per Unit')
                  ->numeric('price_per_unit', 'Price per Unit')
                  ->required('county', 'County');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        $this->feed->seller_id = $auth['user_id'];
        $this->feed->feed_type = Validator::sanitize($data['feed_type']);
        $this->feed->brand = isset($data['brand']) ? Validator::sanitize($data['brand']) : null;
        $this->feed->quantity = $data['quantity'];
        $this->feed->unit = isset($data['unit']) ? Validator::sanitize($data['unit']) : 'kg';
        $this->feed->price_per_unit = $data['price_per_unit'];
        $this->feed->description = isset($data['description']) ? Validator::sanitize($data['description']) : null;
        $this->feed->location = isset($data['location']) ? Validator::sanitize($data['location']) : null;
        $this->feed->county = Validator::sanitize($data['county']);
        $this->feed->photo = isset($data['photo']) ? $data['photo'] : null;
        $this->feed->status = STATUS_ACTIVE;

        if ($this->feed->create()) {
            $feed = $this->feed->getById($this->feed->id);
            Response::success($feed, "Feed listing created successfully.", 201);
        } else {
            Response::serverError("Failed to create feed listing.");
        }
    }

    // Browse all feeds
    public function getAll() {
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;

        $filters = [
            'feed_type' => isset($_GET['feed_type']) ? $_GET['feed_type'] : null,
            'county' => isset($_GET['county']) ? $_GET['county'] : null,
            'min_price' => isset($_GET['min_price']) ? $_GET['min_price'] : null,
            'max_price' => isset($_GET['max_price']) ? $_GET['max_price'] : null,
            'search' => isset($_GET['search']) ? $_GET['search'] : null,
        ];

        $result = $this->feed->getAll($page, $per_page, $filters);

        Response::paginated($result['feeds'], $result['total'], $page, $per_page, "Feeds retrieved.");
    }

    // Get single feed
    public function getOne($id) {
        $feed = $this->feed->getById($id);

        if (!$feed) {
            Response::notFound("Feed listing not found.");
        }

        Response::success($feed, "Feed details retrieved.");
    }

    // Get my feeds
    public function getMyFeeds() {
        $auth = AuthMiddleware::authenticate();

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;

        $result = $this->feed->getBySeller($auth['user_id'], $page, $per_page);

        Response::paginated($result['feeds'], $result['total'], $page, $per_page, "Your feeds retrieved.");
    }

    // Update feed
    public function update($id) {
        $auth = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        if ($this->feed->update($id, $auth['user_id'], $data)) {
            $feed = $this->feed->getById($id);
            Response::success($feed, "Feed listing updated.");
        } else {
            Response::error("Failed to update feed listing.");
        }
    }

    // Delete feed
    public function delete($id) {
        $auth = AuthMiddleware::authenticate();

        if ($this->feed->delete($id, $auth['user_id'])) {
            Response::success(null, "Feed listing deleted.");
        } else {
            Response::error("Failed to delete feed listing.");
        }
    }

    // Search feeds
    public function search() {
        $search_term = isset($_GET['q']) ? $_GET['q'] : '';
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;

        $filters = ['search' => $search_term];
        $result = $this->feed->getAll($page, $per_page, $filters);

        Response::paginated($result['feeds'], $result['total'], $page, $per_page, "Search results.");
    }
}
