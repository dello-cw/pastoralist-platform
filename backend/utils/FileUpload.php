<?php
require_once __DIR__ . '/../config/constants.php';

class FileUpload {

    public static function uploadImage($file, $directory) {
        // Validate file exists
        if (!isset($file['tmp_name']) || empty($file['tmp_name'])) {
            return ['success' => false, 'message' => 'No file uploaded.'];
        }

        // Validate file size
        if ($file['size'] > MAX_FILE_SIZE) {
            return ['success' => false, 'message' => 'File size exceeds 5MB limit.'];
        }

        // Validate file type
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime_type = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!in_array($mime_type, ALLOWED_IMAGE_TYPES)) {
            return ['success' => false, 'message' => 'Only JPEG, PNG, and WebP images are allowed.'];
        }

        // Create upload directory if it doesn't exist
        $upload_path = UPLOAD_DIR . $directory . '/';
        if (!is_dir($upload_path)) {
            mkdir($upload_path, 0755, true);
        }

        // Generate unique filename
        $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = uniqid('pdp_', true) . '.' . strtolower($extension);
        $full_path = $upload_path . $filename;

        // Move uploaded file
        if (move_uploaded_file($file['tmp_name'], $full_path)) {
            $relative_path = 'uploads/' . $directory . '/' . $filename;
            return [
                'success' => true,
                'filename' => $filename,
                'path' => $relative_path
            ];
        }

        return ['success' => false, 'message' => 'Failed to upload file.'];
    }

    public static function uploadMultipleImages($files, $directory, $max_files = 5) {
        $uploaded = [];
        $errors = [];

        if (!isset($files['tmp_name']) || !is_array($files['tmp_name'])) {
            return ['success' => false, 'message' => 'No files uploaded.'];
        }

        $file_count = count($files['tmp_name']);

        if ($file_count > $max_files) {
            return ['success' => false, 'message' => "Maximum $max_files files allowed."];
        }

        for ($i = 0; $i < $file_count; $i++) {
            if ($files['error'][$i] === UPLOAD_ERR_OK) {
                $single_file = [
                    'name' => $files['name'][$i],
                    'type' => $files['type'][$i],
                    'tmp_name' => $files['tmp_name'][$i],
                    'error' => $files['error'][$i],
                    'size' => $files['size'][$i]
                ];

                $result = self::uploadImage($single_file, $directory);

                if ($result['success']) {
                    $uploaded[] = $result['path'];
                } else {
                    $errors[] = $result['message'];
                }
            }
        }

        return [
            'success' => !empty($uploaded),
            'paths' => $uploaded,
            'errors' => $errors
        ];
    }

    public static function deleteImage($path) {
        $full_path = __DIR__ . '/../' . $path;
        if (file_exists($full_path)) {
            return unlink($full_path);
        }
        return false;
    }
}
