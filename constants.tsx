
import { MenuItem, Category } from './types';

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Appetizers', icon: '🥗' },
  { id: '2', name: 'Main Course', icon: '🍛' },
  { id: '3', name: 'Desserts', icon: '🍰' },
  { id: '4', name: 'Beverages', icon: '🥤' },
  { id: '5', name: 'Pizza', icon: '🍕' },
  { id: '6', name: 'Burgers', icon: '🍔' },
];

export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'm1',
    name: 'Truffle Mushroom Pizza',
    description: 'Wild mushrooms, truffle oil, mozzarella, and fresh thyme.',
    price: 18.5,
    // Fix: Added missing discountPercentage property
    discountPercentage: 0,
    category: 'Pizza',
    image: 'https://picsum.photos/seed/pizza1/400/300',
    available: true,
    isVeg: true,
    rating: 4.8
  },
  {
    id: 'm2',
    name: 'Wagyu Beef Burger',
    description: 'Premium Wagyu patty, caramelized onions, brioche bun.',
    price: 22.0,
    // Fix: Added missing discountPercentage property
    discountPercentage: 0,
    category: 'Burgers',
    image: 'https://picsum.photos/seed/burger1/400/300',
    available: true,
    isVeg: false,
    rating: 4.9
  },
  {
    id: 'm3',
    name: 'Spicy Salmon Roll',
    description: 'Fresh salmon with sriracha mayo and avocado.',
    price: 14.0,
    // Fix: Added missing discountPercentage property
    discountPercentage: 0,
    category: 'Appetizers',
    image: 'https://picsum.photos/seed/sushi1/400/300',
    available: true,
    isVeg: false,
    rating: 4.5
  },
  {
    id: 'm4',
    name: 'Garlic Butter Shrimp',
    description: 'Large prawns sautéed in garlic infused butter.',
    price: 19.5,
    // Fix: Added missing discountPercentage property
    discountPercentage: 0,
    category: 'Main Course',
    image: 'https://picsum.photos/seed/shrimp1/400/300',
    available: true,
    isVeg: false,
    rating: 4.7
  },
  {
    id: 'm5',
    name: 'Greek Salad',
    description: 'Crisp cucumbers, tomatoes, red onion, feta cheese, and olives.',
    price: 12.0,
    // Fix: Added missing discountPercentage property
    discountPercentage: 0,
    category: 'Appetizers',
    image: 'https://picsum.photos/seed/salad1/400/300',
    available: true,
    isVeg: true,
    rating: 4.2
  },
  {
    id: 'm6',
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with a molten center, served with vanilla bean gelato.',
    price: 9.5,
    // Fix: Added missing discountPercentage property
    discountPercentage: 0,
    category: 'Desserts',
    image: 'https://picsum.photos/seed/dessert1/400/300',
    available: true,
    isVeg: true,
    rating: 4.9
  },
  {
    id: 'm7',
    name: 'Matcha Iced Latte',
    description: 'Ceremonial grade matcha with oat milk and honey.',
    price: 6.5,
    // Fix: Added missing discountPercentage property
    discountPercentage: 0,
    category: 'Beverages',
    image: 'https://picsum.photos/seed/drink1/400/300',
    available: true,
    isVeg: true,
    rating: 4.4
  }
];
