<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/Review.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Order.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ReviewController {

    private $db;
    private $review;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->review = new Review($this->db);
    }

    // Submit review
    public function create() {
        $auth = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('order_id', 'Order ID')
                  ->required('rating', 'Rating')
                  ->numeric('rating', 'Rating')
                  ->min('rating', 1, 'Rating');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        if ($data['rating'] > 5) {
            Response::error("Rating must be between 1 and 5.", 422);
        }

        // Verify order exists and is completed
        $order = new Order($this->db);
        $order_data = $order->getById($data['order_id']);

        if (!$order_data || $order_data['status'] !== 'completed') {
            Response::error("Can only review completed orders.", 400);
        }

        // Determine who is being reviewed
        if ($auth['user_id'] == $order_data['buyer_id']) {
            $reviewed_id = $order_data['seller_id'];
        } elseif ($auth['user_id'] == $order_data['seller_id']) {
            $reviewed_id = $order_data['buyer_id'];
        } else {
            Response::forbidden("You're not part of this order.");
        }

        // Check if already reviewed
        $existing = $this->review->existsForOrder($data['order_id'], $auth['user_id']);
        if ($existing) {
            Response::error("You have already reviewed this order.", 409);
        }

        $this->review->reviewer_id = $auth['user_id'];
        $this->review->reviewed_id = $reviewed_id;
        $this->review->order_id = $data['order_id'];
        $this->review->rating = $data['rating'];
        $this->review->comment = isset($data['comment']) ? Validator::sanitize($data['comment']) : null;

        if ($this->review->create()) {
            // Update user rating
            $user = new User($this->db);
            $user->updateRating($reviewed_id);

            Response::success(null, "Review submitted successfully.", 201);
        } else {
            Response::serverError("Failed to submit review.");
        }
    }

    // Get reviews for a user
    public function getByUser($user_id) {
        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 10;

        $result = $this->review->getByUser($user_id, $page, $per_page);

        Response::paginated($result['reviews'], $result['total'], $page, $per_page, "Reviews retrieved.");
    }
}
