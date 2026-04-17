-- Потребители (Всички пароли са password123)
-- Хеширана парола: $2b$10$vI8tm3fOebM4xO/.9UfXeeDNDp1uD4wD8H7w6P/.0NqN6Uv5i/5u6
INSERT OR IGNORE INTO users (id, email, password, name, role, createdAt) VALUES 
('u1', 'maria@art.bg', '$2b$10$vI8tm3fOebM4xO/.9UfXeeDNDp1uD4wD8H7w6P/.0NqN6Uv5i/5u6', 'Мария Иванова', 'user', '2026-04-02'),
('u2', 'petar@eco.bg', '$2b$10$vI8tm3fOebM4xO/.9UfXeeDNDp1uD4wD8H7w6P/.0NqN6Uv5i/5u6', 'Петър Георгиев', 'user', '2026-04-02'),
('u3', 'alex@tech.bg', '$2b$10$vI8tm3fOebM4xO/.9UfXeeDNDp1uD4wD8H7w6P/.0NqN6Uv5i/5u6', 'Александър Димитров', 'user', '2026-04-02'),

-- Категории
INSERT OR IGNORE INTO categories (id, name) VALUES ('c1', 'Изкуство и занаяти');
INSERT OR IGNORE INTO categories (id, name) VALUES ('c2', 'Храни и напитки');
INSERT OR IGNORE INTO categories (id, name) VALUES ('c3', 'Технологии');
INSERT OR IGNORE INTO categories (id, name) VALUES ('c4', 'Еко продукти');
INSERT OR IGNORE INTO categories (id, name) VALUES ('c5', 'Мода');
INSERT OR IGNORE INTO categories (id, name) VALUES ('c6', 'Градина');

-- Магазини
INSERT OR IGNORE INTO stores (id, userId, name, description, logo, coverImage, ownerName, school, category, isApproved, createdAt, rating, productCount) 
VALUES ('1', 'u1', 'Арт Ателие', 'Ръчно изработени картички, бижута и декорации', 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0', 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b', 'Мария Иванова', 'ПГИ "Д-р Иван Богоров" - Варна', 'Изкуство и занаяти', 1, '2024-01-15', 4.8, 12);
INSERT OR IGNORE INTO stores (id, userId, name, description, logo, coverImage, ownerName, school, category, isApproved, createdAt, rating, productCount) 
VALUES ('2', 'u2', 'Еко Градина', 'Подправки, чайове и натурални продукти', 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399', 'Петър Георгиев', 'СУ "Христо Ботев" - Пловдив', 'Храни и напитки', 1, '2024-02-01', 4.9, 8);
INSERT OR IGNORE INTO stores (id, userId, name, description, logo, coverImage, ownerName, school, category, isApproved, createdAt, rating, productCount) 
VALUES ('3', 'u3', 'Тех Иноватори', '3D принтирани аксесоари', 'https://images.unsplash.com/photo-1518770660439-4636190af475', 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158', 'Александър Димитров', 'ТУЕС - София', 'Технологии', 1, '2024-01-20', 4.7, 15);

-- Продукти
INSERT OR IGNORE INTO products (id, storeId, name, description, price, image, category, rating, reviewCount) 
VALUES ('p1', '1', 'Ръчно рисувана картичка', 'Уникална акварелна картичка', 5.50, 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38', 'Изкуство и занаяти', 4.9, 23);
INSERT OR IGNORE INTO products (id, storeId, name, description, price, image, category, rating, reviewCount) 
VALUES ('p2', '1', 'Гривна от мъниста', 'Елегантна гривна', 12.00, 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a', 'Изкуство и занаяти', 4.7, 15);
INSERT OR IGNORE INTO products (id, storeId, name, description, price, image, category, rating, reviewCount) 
VALUES ('p4', '2', 'Микс подправки', 'Сушени подправки', 4.00, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d', 'Храни и напитки', 5.0, 31);
INSERT OR IGNORE INTO products (id, storeId, name, description, price, image, category, rating, reviewCount) 
VALUES ('p6', '3', '3D принтиран калъф', 'Персонализиран калъф', 15.00, 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb', 'Технологии', 4.6, 42);

-- Отзиви
INSERT OR IGNORE INTO reviews (id, productId, authorName, rating, comment, date) 
VALUES ('r1', 'p1', 'Георги Петров', 5, 'Прекрасна картичка!', '2024-02-20');
INSERT OR IGNORE INTO reviews (id, productId, authorName, rating, comment, date) 
VALUES ('r2', 'p1', 'Анна Димитрова', 5, 'Идеална за подарък!', '2024-02-18');
