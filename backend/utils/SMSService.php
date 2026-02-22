<?php
class SMSService {

    private $api_key;
    private $sender_id;

    public function __construct() {
        $this->api_key = getenv('SMS_API_KEY') ?: '';
        $this->sender_id = getenv('SMS_SENDER_ID') ?: 'PDP';
    }

    /**
     * Send SMS message
     * Integration ready for Africa's Talking, Twilio, or local providers
     */
    public function sendSMS($phone_number, $message) {
        // Normalize phone number to international format
        $phone = $this->normalizePhone($phone_number);

        // Log the SMS for development
        $log_entry = date('Y-m-d H:i:s') . " | TO: $phone | MSG: $message\n";
        file_put_contents(__DIR__ . '/../logs/sms.log', $log_entry, FILE_APPEND);

        // TODO: Integrate with SMS provider
        // Example for Africa's Talking:
        /*
        $url = 'https://api.africastalking.com/version1/messaging';
        $data = [
            'username' => 'your_username',
            'to' => $phone,
            'message' => $message,
            'from' => $this->sender_id
        ];

        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'apiKey: ' . $this->api_key,
            'Accept: application/json'
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $response = curl_exec($ch);
        curl_close($ch);

        return json_decode($response, true);
        */

        return [
            'success' => true,
            'message' => 'SMS logged (development mode)',
            'phone' => $phone
        ];
    }

    /**
     * Send OTP verification code
     */
    public function sendOTP($phone_number, $otp_code) {
        $message = "Your PDP verification code is: $otp_code. It expires in 10 minutes. Do not share this code.";
        return $this->sendSMS($phone_number, $message);
    }

    /**
     * Send order notification
     */
    public function sendOrderNotification($phone_number, $order_type, $details) {
        $message = "PDP: You have a new $order_type. $details. Login to your account to respond.";
        return $this->sendSMS($phone_number, $message);
    }

    /**
     * Generate random OTP code
     */
    public static function generateOTP($length = 6) {
        return str_pad(random_int(0, pow(10, $length) - 1), $length, '0', STR_PAD_LEFT);
    }

    /**
     * Normalize phone number to Kenyan international format
     */
    private function normalizePhone($phone) {
        $phone = preg_replace('/[^0-9+]/', '', $phone);

        if (strpos($phone, '0') === 0) {
            $phone = '+254' . substr($phone, 1);
        } elseif (strpos($phone, '254') === 0) {
            $phone = '+' . $phone;
        } elseif (strpos($phone, '+') !== 0) {
            $phone = '+254' . $phone;
        }

        return $phone;
    }
}
