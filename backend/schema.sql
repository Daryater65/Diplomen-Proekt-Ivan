CREATE TABLE IF NOT EXISTS stores (
  id TEXT PRIMARY KEY,
  userId TEXT,
  name TEXT,
  description TEXT,
  logo TEXT,
  coverImage TEXT,
  ownerName TEXT,
  school TEXT,
  category TEXT,
  isApproved BOOLEAN,
  createdAt TEXT,
  rating REAL,
  productCount INTEGER,
  FOREIGN KEY (userId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  storeId TEXT,
  name TEXT,
  description TEXT,
  price REAL,
  image TEXT,
  category TEXT,
  rating REAL,
  reviewCount INTEGER,
  FOREIGN KEY (storeId) REFERENCES stores(id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  productId TEXT,
  authorName TEXT,
  rating REAL,
  comment TEXT,
  date TEXT,
  FOREIGN KEY (productId) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customerName TEXT,
  customerEmail TEXT,
  customerPhone TEXT,
  status TEXT,
  createdAt TEXT,
  total REAL
);

CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  orderId TEXT,
  productId TEXT,
  quantity INTEGER,
  FOREIGN KEY (orderId) REFERENCES orders(id),
  FOREIGN KEY (productId) REFERENCES products(id)
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  password TEXT,
  name TEXT,
  role TEXT DEFAULT 'user',
  createdAt TEXT
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE
);
