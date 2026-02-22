<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../models/Message.php';
require_once __DIR__ . '/../models/Notification.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class MessageController {

    private $db;
    private $message;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->message = new Message($this->db);
    }

    // Send message
    public function send() {
        $auth = AuthMiddleware::authenticate();
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('receiver_id', 'Receiver')
                  ->required('message', 'Message');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        if ($data['receiver_id'] == $auth['user_id']) {
            Response::error("You cannot message yourself.", 400);
        }

        $this->message->sender_id = $auth['user_id'];
        $this->message->receiver_id = $data['receiver_id'];
        $this->message->listing_id = isset($data['listing_id']) ? $data['listing_id'] : null;
        $this->message->message = Validator::sanitize($data['message']);

        if ($this->message->create()) {
            // Create notification
            $notification = new Notification($this->db);
            $notification->user_id = $data['receiver_id'];
            $notification->title = "New Message";
            $notification->message = $auth['name'] . " sent you a message.";
            $notification->type = "message";
            $notification->link = "/messages/" . $auth['user_id'];
            $notification->create();

            Response::success(null, "Message sent.", 201);
        } else {
            Response::serverError("Failed to send message.");
        }
    }

    // Get conversation
    public function getConversation($other_user_id) {
        $auth = AuthMiddleware::authenticate();

        $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
        $per_page = isset($_GET['per_page']) ? (int)$_GET['per_page'] : 50;

        // Mark messages as read
        $this->message->markAsRead($other_user_id, $auth['user_id']);

        $messages = $this->message->getConversation($auth['user_id'], $other_user_id, $page, $per_page);

        Response::success($messages, "Conversation retrieved.");
    }

    // Get all conversations
    public function getConversations() {
        $auth = AuthMiddleware::authenticate();
        $conversations = $this->message->getConversations($auth['user_id']);
        Response::success($conversations, "Conversations retrieved.");
    }

    // Get unread count
    public function getUnreadCount() {
        $auth = AuthMiddleware::authenticate();
        $count = $this->message->getUnreadCount($auth['user_id']);
        Response::success(['unread_count' => (int)$count], "Unread count retrieved.");
    }
}
