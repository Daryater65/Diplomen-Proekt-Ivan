export interface Product {
  id: string;
  storeId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Store {
  id: string;
  userId?: string;
  name: string;
  description: string;
  logo: string;
  coverImage: string;
  ownerName: string;
  school: string;
  category: string;
  isApproved: boolean | number;
  createdAt: string;
  rating: number;
  productCount: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items?: CartItem[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: 'pending' | 'confirmed' | 'completed';
  createdAt: string;
  total: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: string;
  password?: string;
  token?: string;
}
