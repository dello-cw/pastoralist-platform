<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/JWTHandler.php';
require_once __DIR__ . '/../utils/SMSService.php';

class AuthController {

    private $db;
    private $user;

    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
        $this->user = new User($this->db);
    }

    // Register
    public function register() {
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('name', 'Full Name')
                  ->required('phone', 'Phone Number')
                  ->phone('phone', 'Phone Number')
                  ->required('password', 'Password')
                  ->minLength('password', 6, 'Password')
                  ->required('role', 'Role')
                  ->inArray('role', [ROLE_PASTORALIST, ROLE_BUYER], 'Role')
                  ->required('county', 'County');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        // Check if phone already exists
        $existing = $this->user->findByPhone($data['phone']);
        if ($existing) {
            Response::error("Phone number already registered.", 409);
        }

        // Check if email exists (if provided)
        if (!empty($data['email'])) {
            $existing_email = $this->user->findByEmail($data['email']);
            if ($existing_email) {
                Response::error("Email already registered.", 409);
            }
        }

        // Generate OTP
        $otp_code = SMSService::generateOTP();
        $otp_expiry = date('Y-m-d H:i:s', strtotime('+10 minutes'));

        // Set user data
        $this->user->name = Validator::sanitize($data['name']);
        $this->user->phone = Validator::sanitize($data['phone']);
        $this->user->email = isset($data['email']) ? Validator::sanitize($data['email']) : null;
        $this->user->password_hash = password_hash($data['password'], PASSWORD_BCRYPT);
        $this->user->role = $data['role'];
        $this->user->county = Validator::sanitize($data['county']);
        $this->user->location = isset($data['location']) ? Validator::sanitize($data['location']) : null;
        $this->user->id_number = isset($data['id_number']) ? Validator::sanitize($data['id_number']) : null;
        $this->user->otp_code = $otp_code;
        $this->user->otp_expiry = $otp_expiry;

        if ($this->user->create()) {
            // Send OTP via SMS
            $sms = new SMSService();
            $sms->sendOTP($data['phone'], $otp_code);

            Response::success([
                'user_id' => $this->user->id,
                'phone' => $data['phone'],
                'otp_sent' => true
            ], "Registration successful. Please verify your phone number.", 201);
        } else {
            Response::serverError("Registration failed. Please try again.");
        }
    }

    // Verify OTP
    public function verifyOTP() {
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('phone', 'Phone Number')
                  ->required('otp_code', 'OTP Code');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        $result = $this->user->verifyOTP($data['phone'], $data['otp_code']);

        if ($result) {
            $this->user->markVerified($result['id']);
            $user = $this->user->findById($result['id']);
            $token = JWTHandler::generateToken($user['id'], $user['role'], $user['name']);

            Response::success([
                'token' => $token,
                'user' => $user
            ], "Phone verified successfully.");
        } else {
            Response::error("Invalid or expired OTP code.", 400);
        }
    }

    // Login
    public function login() {
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('phone', 'Phone Number')
                  ->required('password', 'Password');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        $user = $this->user->findByPhone($data['phone']);

        if (!$user) {
            Response::error("Invalid phone number or password.", 401);
        }

        if (!password_verify($data['password'], $user['password_hash'])) {
            Response::error("Invalid phone number or password.", 401);
        }

        if (!$user['is_verified']) {
            // Resend OTP
            $otp_code = SMSService::generateOTP();
            $otp_expiry = date('Y-m-d H:i:s', strtotime('+10 minutes'));
            $this->user->updateOTP($data['phone'], $otp_code, $otp_expiry);

            $sms = new SMSService();
            $sms->sendOTP($data['phone'], $otp_code);

            Response::error("Phone not verified. A new OTP has been sent.", 403);
        }

        $token = JWTHandler::generateToken($user['id'], $user['role'], $user['name']);

        $user_data = $this->user->findById($user['id']);

        Response::success([
            'token' => $token,
            'user' => $user_data
        ], "Login successful.");
    }

    // Forgot password
    public function forgotPassword() {
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('phone', 'Phone Number');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        $user = $this->user->findByPhone($data['phone']);

        if (!$user) {
            // Don't reveal if phone exists
            Response::success(null, "If this phone number is registered, an OTP has been sent.");
        }

        $otp_code = SMSService::generateOTP();
        $otp_expiry = date('Y-m-d H:i:s', strtotime('+10 minutes'));
        $this->user->updateOTP($data['phone'], $otp_code, $otp_expiry);

        $sms = new SMSService();
        $sms->sendOTP($data['phone'], $otp_code);

        Response::success(null, "If this phone number is registered, an OTP has been sent.");
    }

    // Reset password
    public function resetPassword() {
        $data = json_decode(file_get_contents("php://input"), true);

        $validator = new Validator($data);
        $validator->required('phone', 'Phone Number')
                  ->required('otp_code', 'OTP Code')
                  ->required('new_password', 'New Password')
                  ->minLength('new_password', 6, 'New Password');

        if (!$validator->isValid()) {
            Response::error("Validation failed.", 422, $validator->getErrors());
        }

        $result = $this->user->verifyOTP($data['phone'], $data['otp_code']);

        if (!$result) {
            Response::error("Invalid or expired OTP code.", 400);
        }

        $new_hash = password_hash($data['new_password'], PASSWORD_BCRYPT);
        $query = "UPDATE users SET password_hash = :password, otp_code = NULL, otp_expiry = NULL WHERE id = :id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':password', $new_hash);
        $stmt->bindParam(':id', $result['id']);
        $stmt->execute();

        Response::success(null, "Password reset successfully. You can now login.");
    }
}
