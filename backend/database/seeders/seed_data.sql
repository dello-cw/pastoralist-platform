-- =============================================
-- SAMPLE DATA FOR TESTING
-- All passwords: password123
-- =============================================

USE pdp_database;

-- Sample Pastoralists
INSERT INTO users (name, phone, email, password_hash, role, county, location, is_verified) VALUES
('Hassan Abdi', '+254711111111', 'hassan@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pastoralist', 'Turkana', 'Lodwar', 1),
('Amina Wario', '+254722222222', 'amina@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pastoralist', 'Marsabit', 'Moyale', 1),
('Mohamed Guyo', '+254733333333', 'mohamed@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pastoralist', 'Isiolo', 'Isiolo Town', 1),
('Fatuma Osman', '+254744444444', 'fatuma@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pastoralist', 'Garissa', 'Garissa Town', 1);

-- Sample Buyers
INSERT INTO users (name, phone, email, password_hash, role, county, location, is_verified) VALUES
('John Kamau', '+254755555555', 'john@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', 'Nairobi', 'Westlands', 1),
('Grace Muthoni', '+254766666666', 'grace@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'buyer', 'Nairobi', 'Industrial Area', 1);

-- Sample Livestock (for Hassan - user id 2)
INSERT INTO livestock (owner_id, species, breed, tag_number, gender, age, weight, health_status, color, notes) VALUES
(2, 'cattle', 'Boran', 'TRK-001', 'male', '3 years', 350.00, 'healthy', 'Brown', 'Well-fed bull, ready for market'),
(2, 'cattle', 'Boran', 'TRK-002', 'female', '4 years', 280.00, 'healthy', 'White', 'Good milk producer'),
(2, 'cattle', 'Sahiwal', 'TRK-003', 'female', '2 years', 220.00, 'healthy', 'Red-Brown', 'Young heifer'),
(2, 'goat', 'Galla', 'TRK-004', 'male', '2 years', 45.00, 'healthy', 'White', 'Excellent breed goat'),
(2, 'goat', 'Galla', 'TRK-005', 'female', '1.5 years', 35.00, 'healthy', 'White', 'Breeding doe'),
(2, 'camel', 'Somali', 'TRK-006', 'female', '5 years', 450.00, 'healthy', 'Tan', 'Good milk camel');

-- Sample Livestock (for Amina - user id 3)
INSERT INTO livestock (owner_id, species, breed, tag_number, gender, age, weight, health_status, color, notes) VALUES
(3, 'cattle', 'Boran', 'MBT-001', 'male', '4 years', 400.00, 'healthy', 'Dark Brown', 'Strong breeding bull'),
(3, 'sheep', 'Red Maasai', 'MBT-002', 'male', '1 year', 30.00, 'healthy', 'Red', 'Fat-tailed sheep'),
(3, 'sheep', 'Red Maasai', 'MBT-003', 'female', '2 years', 25.00, 'healthy', 'Brown', 'Good condition'),
(3, 'goat', 'Small East African', 'MBT-004', 'female', '1 year', 20.00, 'healthy', 'Brown-Black', 'Young doe');

-- Sample Listings
INSERT INTO listings (seller_id, livestock_id, category, title, description, price, negotiable, location, county, status, expires_at) VALUES
(2, 1, 'livestock', 'Healthy Boran Bull - 3 Years', 'Well-fed Boran bull weighing approximately 350kg. Vaccinated and in excellent health. Ready for breeding or slaughter.', 85000.00, 1, 'Lodwar', 'Turkana', 'active', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(2, 4, 'livestock', 'Galla Goat - Premium Breed', 'Pure Galla breed male goat, 2 years old. Excellent for breeding purposes. Strong and healthy.', 15000.00, 1, 'Lodwar', 'Turkana', 'active', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(3, 7, 'livestock', 'Strong Boran Breeding Bull', 'Mature Boran bull, 4 years old, 400kg. Proven breeder with excellent genetics. Price is firm.', 120000.00, 0, 'Moyale', 'Marsabit', 'active', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(3, 8, 'livestock', 'Red Maasai Ram', 'Fat-tailed Red Maasai ram, 1 year old. Good condition and healthy.', 8000.00, 1, 'Moyale', 'Marsabit', 'active', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(4, NULL, 'livestock', '5 Goats for Sale - Bulk Deal', 'Selling 5 healthy goats as a lot. Mixed genders, all between 1-3 years old. Good for restocking.', 45000.00, 1, 'Isiolo Town', 'Isiolo', 'active', DATE_ADD(NOW(), INTERVAL 30 DAY)),
(2, 6, 'livestock', 'Somali Camel - Milk Producer', 'Female Somali camel, 5 years old. Excellent milk production. Gentle temperament.', 150000.00, 1, 'Lodwar', 'Turkana', 'active', DATE_ADD(NOW(), INTERVAL 30 DAY));

-- Sample Feed Listings
INSERT INTO animal_feeds (seller_id, feed_type, brand, quantity, unit, price_per_unit, description, location, county, status) VALUES
(2, 'hay', 'Local', 500.00, 'bale', 350.00, 'Fresh hay bales, well dried and stored. Suitable for cattle and goats.', 'Lodwar', 'Turkana', 'active'),
(3, 'mineral_supplements', 'Maclick', 50.00, 'kg', 120.00, 'Maclick mineral supplements for cattle. Helps improve health and milk production.', 'Moyale', 'Marsabit', 'active'),
(4, 'pellets', 'Unga Feeds', 200.00, 'kg', 55.00, 'High protein dairy pellets. Suitable for lactating cows.', 'Isiolo Town', 'Isiolo', 'active'),
(5, 'fodder', 'Local', 1000.00, 'kg', 15.00, 'Fresh Napier grass, cut and ready for collection.', 'Garissa Town', 'Garissa', 'active');

-- Sample Orders
INSERT INTO orders (listing_id, buyer_id, seller_id, offered_price, status, message) VALUES
(1, 6, 2, 80000.00, 'pending', 'I am interested in the bull. Can we negotiate the price?'),
(3, 6, 3, 110000.00, 'accepted', 'I would like to buy this bull for my farm.'),
(4, 7, 3, 7000.00, 'countered', 'Can you do 7000?');

SELECT '✅ Sample data inserted successfully!' AS status;
