<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../models/Listing.php';
require_once __DIR__ . '/../models/Notification.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/FileUpload.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../middleware/RoleMiddleware.php';

class ListingController {

    private $db;
    private $listing;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->listing = new Listing($this->db);
    }

    // Create listing
    public function create() {
        $auth = AuthMiddleware::authenticate();
        RoleMiddleware::requireRole($auth, [ROLE_PASTORALIST, ROLE_ADMIN]);

        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('title', 'Title')
                  ->required('category', 'Category')
                  ->inArray('category', ['livestock', 'feeds'], 'Category')
                  ->required('price', 'Price')
                  ->numeric('price', 'Price')
                  ->min('price', 1, 'Price')
                  ->required('description', 'Description')
                  ->required('county', 'County');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        $this->listing->seller_id = $auth['user_id'];
        $this->listing->livestock_id = isset($data['livestock_id']) ? $data['livestock_id'] : null;
        $this->listing->category = $data['category'];
        $this->listing->title = Validator::sanitize($data['title']);
        $this->listing->description = Validator::sanitize($data['description']);
        $this->listing->price = $data['price'];
        $this->listing->negotiable = isset($data['negotiable']) ? (int)$data['negotiable'] : 0;
        $this->listing->location = isset($data['location']) ? Validator::sanitize($data['location']) : null;
        $this->listing->county = Validator::sanitize($data['county']);
        $this->listing->photos = isset($data['photos']) ? $data['photos'] : null;
        $this->listing->status = STATUS_ACTIVE;

        if ($this->listing->create()) {
            $listing = $this->listing->getById($this->listing->id);
            Response::success($listing, "Listing created successfully.", 201);
        } else {
            Response::serverError("Failed to create listing.");
        }
    }

    // Browse all listings (public)
    public function getAll() {
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;

        $filters = [
            'category' => isset($_GET['category']) ? $_GET['category'] : null,
            'county' => isset($_GET['county']) ? $_GET['county'] : null,
            'min_price' => isset($_GET['min_price']) ? $_GET['min_price'] : null,
            'max_price' => isset($_GET['max_price']) ? $_GET['max_price'] : null,
            'search' => isset($_GET['search']) ? $_GET['search'] : null,
        ];

        $result = $this->listing->getAll($page, $per_page, $filters);

        Response::paginated($result['listings'], $result['total'], $page, $per_page, "Listings retrieved.");
    }

    // Get single listing (public)
    public function getOne($id) {
        $listing = $this->listing->getById($id);

        if (!$listing) {
            Response::notFound("Listing not found.");
        }

        // Increment view count
        $this->listing->incrementViews($id);

        Response::success($listing, "Listing details retrieved.");
    }

    // Get my listings
    public function getMyListings() {
        $auth = AuthMiddleware::authenticate();

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;

        $result = $this->listing->getBySeller($auth['user_id'], $page, $per_page);

        Response::paginated($result['listings'], $result['total'], $page, $per_page, "Your listings retrieved.");
    }

    // Update listing
    public function update($id) {
        $auth = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        if ($this->listing->update($id, $auth['user_id'], $data)) {
            $listing = $this->listing->getById($id);
            Response::success($listing, "Listing updated successfully.");
        } else {
            Response::error("Failed to update listing.");
        }
    }

    // Delete listing
    public function delete($id) {
        $auth = AuthMiddleware::authenticate();

        if ($this->listing->delete($id, $auth['user_id'])) {
            Response::success(null, "Listing deleted successfully.");
        } else {
            Response::error("Failed to delete listing.");
        }
    }

    // Search listings
    public function search() {
        $search_term = isset($_GET['q']) ? $_GET['q'] : '';
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;

        $filters = ['search' => $search_term];
        $result = $this->listing->getAll($page, $per_page, $filters);

        Response::paginated($result['listings'], $result['total'], $page, $per_page, "Search results.");
    }
}
