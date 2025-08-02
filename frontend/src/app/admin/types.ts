export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive?: boolean;
}

export interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  size: string;
  description: string;
  images: string[];
  tags: string[];
}

export interface Order {
  _id: string;
  orderId: string;
  userId: string;
  total: number;
  status: string;
  createdAt: string;
} 