import { BookOpen, ClipboardList, Home, Milk, Pill, ShoppingBag, User } from 'lucide-react';

export const PRIMARY_NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/medicines', label: 'Medicines', icon: Pill },
  { to: '/products', label: 'Products', icon: ShoppingBag },
];

export const SECONDARY_NAV_ITEMS = [
  { to: '/milk-products', label: 'Milk Products', icon: Milk },
  { to: '/orders', label: 'My Orders', icon: ClipboardList },
  { to: '/diary-details', label: 'My Diary Details', icon: BookOpen },
  { to: '/account', label: 'My Account', icon: User },
];
