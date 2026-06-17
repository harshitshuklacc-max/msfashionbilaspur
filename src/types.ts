// Types for MS Fashion Shop Premium 3D E-Commerce App

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewsCount: number;
  category: string; // 'Men' | 'Women' | 'Kids'
  subcategory: string; // 'Shirts' | 'Sarees' | 'Kurtis' | 'Jeans' | 'Jackets' | 'T-Shirts' | etc.
  image: string;
  description: string;
  isNewArrival: boolean;
  isBestSeller: boolean;
  discountPercentage: number;
  sizes: string[];
  inStock: boolean;
  featured: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  location: string;
  isVerified: boolean;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Paid' | 'Cash on Delivery Approved';
  orderStatus: 'Placed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered';
  date: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSpend?: number;
  description: string;
}
