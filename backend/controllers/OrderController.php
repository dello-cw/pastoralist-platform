<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../models/Order.php';
require_once __DIR__ . '/../models/Listing.php';
require_once __DIR__ . '/../models/Notification.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class OrderController {

    private $db;
    private $order;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->order = new Order($this->db);
    }

    // Place order / make offer
    public function create() {
        $auth = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('listing_id', 'Listing ID')
                  ->required('offered_price', 'Offered Price')
                  ->numeric('offered_price', 'Offered Price');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        // Get listing details
        $listing = new Listing($this->db);
        $listing_data = $listing->getById($data['listing_id']);

        if (!$listing_data) {
            Response::notFound("Listing not found.");
        }

        if ($listing_data['status'] !== STATUS_ACTIVE) {
            Response::error("This listing is no longer available.", 400);
        }

        // Can't buy own listing
        if ($listing_data['seller_id'] == $auth['user_id']) {
            Response::error("You cannot place an order on your own listing.", 400);
        }

        // Check for existing pending order
        $existing = $this->order->existingOrder($data['listing_id'], $auth['user_id']);
        if ($existing) {
            Response::error("You already have a pending order for this listing.", 409);
        }

        $this->order->listing_id = $data['listing_id'];
        $this->order->buyer_id = $auth['user_id'];
        $this->order->seller_id = $listing_data['seller_id'];
        $this->order->offered_price = $data['offered_price'];
        $this->order->status = ORDER_PENDING;
        $this->order->message = isset($data['message']) ? Validator::sanitize($data['message']) : null;

        if ($this->order->create()) {
            // Create notification for seller
            $notification = new Notification($this->db);
            $notification->user_id = $listing_data['seller_id'];
            $notification->title = "New Order Received";
            $notification->message = $auth['name'] . " made an offer of KES " . number_format($data['offered_price']) . " on your listing: " . $listing_data['title'];
            $notification->type = "order";
            $notification->link = "/orders/" . $this->order->id;
            $notification->create();

            $order = $this->order->getById($this->order->id);
            Response::success($order, "Order placed successfully.", 201);
        } else {
            Response::serverError("Failed to place order.");
        }
    }

    // Get user orders
    public function getAll() {
        $auth = AuthMiddleware::authenticate();

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? min((int)$_GET['per_page'], MAX_PAGE_SIZE) : DEFAULT_PAGE_SIZE;
        $status = isset($_GET['status']) ? $_GET['status'] : null;
        $role = isset($_GET['as']) ? $_GET['as'] : 'buyer';

        $result = $this->order->getByUser($auth['user_id'], $role, $page, $per_page, $status);

        Response::paginated($result['orders'], $result['total'], $page, $per_page, "Orders retrieved.");
    }

    // Get single order
    public function getOne($id) {
        $auth = AuthMiddleware::authenticate();
        $order = $this->order->getById($id);

        if (!$order) {
            Response::notFound("Order not found.");
        }

        // Only buyer or seller can view the order
        if ($order['buyer_id'] != $auth['user_id'] && $order['seller_id'] != $auth['user_id'] && $auth['role'] !== ROLE_ADMIN) {
            Response::forbidden("You don't have access to this order.");
        }

        Response::success($order, "Order details retrieved.");
    }

    // Accept order
    public function accept($id) {
        $auth = AuthMiddleware::authenticate();
        $order = $this->order->getById($id);

        if (!$order || $order['seller_id'] != $auth['user_id']) {
            Response::forbidden("Only the seller can accept this order.");
        }

        if ($this->order->updateStatus($id, $auth['user_id'], ORDER_ACCEPTED)) {
            // Notify buyer
            $notification = new Notification($this->db);
            $notification->user_id = $order['buyer_id'];
            $notification->title = "Order Accepted!";
            $notification->message = "Your offer for " . $order['listing_title'] . " has been accepted.";
            $notification->type = "order";
            $notification->link = "/orders/" . $id;
            $notification->create();

            Response::success(null, "Order accepted.");
        } else {
            Response::error("Failed to accept order.");
        }
    }

    // Reject order
    public function reject($id) {
        $auth = AuthMiddleware::authenticate();
        $order = $this->order->getById($id);

        if (!$order || $order['seller_id'] != $auth['user_id']) {
            Response::forbidden("Only the seller can reject this order.");
        }

        if ($this->order->updateStatus($id, $auth['user_id'], ORDER_REJECTED)) {
            // Notify buyer
            $notification = new Notification($this->db);
            $notification->user_id = $order['buyer_id'];
            $notification->title = "Order Rejected";
            $notification->message = "Your offer for " . $order['listing_title'] . " has been rejected.";
            $notification->type = "order";
            $notification->link = "/orders/" . $id;
            $notification->create();

            Response::success(null, "Order rejected.");
        } else {
            Response::error("Failed to reject order.");
        }
    }

    // Counter offer
    public function counter($id) {
        $auth = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        $order = $this->order->getById($id);

        if (!$order || $order['seller_id'] != $auth['user_id']) {
            Response::forbidden("Only the seller can counter this order.");
        }

        $validator = new Validator($data);
        $validator->required('counter_price', 'Counter Price')
                  ->numeric('counter_price', 'Counter Price');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        if ($this->order->updateStatus($id, $auth['user_id'], ORDER_COUNTERED, $data['counter_price'])) {
            // Notify buyer
            $notification = new Notification($this->db);
            $notification->user_id = $order['buyer_id'];
            $notification->title = "Counter Offer Received";
            $notification->message = "Seller countered with KES " . number_format($data['counter_price']) . " for " . $order['listing_title'];
            $notification->type = "order";
            $notification->link = "/orders/" . $id;
            $notification->create();

            Response::success(null, "Counter offer sent.");
        } else {
            Response::error("Failed to send counter offer.");
        }
    }

    // Complete order
    public function complete($id) {
        $auth = AuthMiddleware::authenticate();
        $order = $this->order->getById($id);

        if (!$order || ($order['buyer_id'] != $auth['user_id'] && $order['seller_id'] != $auth['user_id'])) {
            Response::forbidden("Access denied.");
        }

        if ($this->order->updateStatus($id, $auth['user_id'], ORDER_COMPLETED)) {
            // Update listing status to sold
            $listing = new Listing($this->db);
            $listing->update($order['listing_id'], $order['seller_id'], ['status' => STATUS_SOLD]);

            // Notify both parties
            $notification = new Notification($this->db);
            $other_party = ($auth['user_id'] == $order['buyer_id']) ? $order['seller_id'] : $order['buyer_id'];
            $notification->user_id = $other_party;
            $notification->title = "Transaction Completed";
            $notification->message = "The transaction for " . $order['listing_title'] . " has been marked as complete.";
            $notification->type = "order";
            $notification->link = "/orders/" . $id;
            $notification->create();

            Response::success(null, "Order completed successfully.");
        } else {
            Response::error("Failed to complete order.");
        }
    }
}
