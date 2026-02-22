<?php
// Application Settings
define('APP_NAME', 'Pastoralist Digital Platform');
define('APP_VERSION', '1.0.0');
define('APP_URL', getenv('APP_URL') ?: 'http://localhost/pastoralist-platform/backend');

// JWT Settings
define('JWT_SECRET', getenv('JWT_SECRET') ?: 'pdp_jwt_secret_key_change_in_production_2024');
define('JWT_EXPIRY', 86400); // 24 hours in seconds

// Upload Settings
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('MAX_FILE_SIZE', 5 * 1024 * 1024); // 5MB
define('ALLOWED_IMAGE_TYPES', ['image/jpeg', 'image/png', 'image/webp']);

// Pagination
define('DEFAULT_PAGE_SIZE', 12);
define('MAX_PAGE_SIZE', 50);

// User Roles
define('ROLE_ADMIN', 'admin');
define('ROLE_PASTORALIST', 'pastoralist');
define('ROLE_BUYER', 'buyer');

// Listing Status
define('STATUS_ACTIVE', 'active');
define('STATUS_SOLD', 'sold');
define('STATUS_EXPIRED', 'expired');
define('STATUS_DRAFT', 'draft');

// Order Status
define('ORDER_PENDING', 'pending');
define('ORDER_ACCEPTED', 'accepted');
define('ORDER_REJECTED', 'rejected');
define('ORDER_COUNTERED', 'countered');
define('ORDER_COMPLETED', 'completed');
define('ORDER_CANCELLED', 'cancelled');

// Livestock Species
define('SPECIES_LIST', ['cattle', 'goat', 'sheep', 'camel', 'donkey', 'poultry']);

// Feed Types
define('FEED_TYPES', ['hay', 'silage', 'pellets', 'mineral_supplements', 'concentrates', 'fodder', 'other']);

// Counties (Kenya ASAL Counties)
define('ASAL_COUNTIES', [
    'Turkana', 'Marsabit', 'Samburu', 'Isiolo', 'Mandera',
    'Wajir', 'Garissa', 'Tana River', 'Lamu', 'Kilifi',
    'Kwale', 'Kajiado', 'Narok', 'Baringo', 'West Pokot',
    'Elgeyo Marakwet', 'Laikipia', 'Nyeri', 'Meru', 'Embu',
    'Tharaka Nithi', 'Kitui', 'Machakos', 'Makueni', 'Taita Taveta'
]);
