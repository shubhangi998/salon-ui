export const STORAGE_KEYS = {
  catalog: 'salon-catalog',
  employees: 'salon-employees',
  customers: 'salon-customers',
  bills: 'salon-bills',
};

export const BODY_AREAS = [
  'Face',
  'Hair',
  'Hands',
  'Feet',
  'Full body',
  'Eyebrows',
  'Back',
  'Half Legs',
  'Full Legs',
  'Half Arms',
  'Full Arms',
  'Underarms',
  'Stomach',
  'Upperlip',
  'Forehead',
  'Chin',
  'Side Locks',
  'Full Face',
  'Face & Neck',
  'Medium Length Hair',
  'Long Hair',
  'Palms',
  'Wrists',
  'Half Hands',
  '3/4 Hands',
  'Bridal Arm (elbow) + Feet',
  'Bridal Arm + Half Legs'

];

export const SERVICE_NAMES = [
  'Threading',
  'Waxing',
  'Face Wax',
  'Bleach',
  'D tan',
  'Clean Up',
  'Haircut',
  'Facial',
  'Massage',
  'Manicure',
  'Pedicure',
  'Coloring',
  'Styling',
  'Makeup & HairStyling',
  'Blow Dry',
  'Hair Wash'
];

export const SERVICE_TYPES = [
  'Honey',
  'Chocolate',
  'O+3',
  'Rica',
  'Fruit',
  'Gold',
  'Lotus',
  'Raga D-Tan',
  'Rich Feel',
  'Rich Feel Whitening',
  'Anti Aging',
  'O+3 Whitening Premium',
  'O+3 Shine & Glow',
  'O+3 Rediance 10 Steps',
  'O+3 Glass Skin',
  'Sara Rose',
  'Sara D-Tan',
  'O+3 Bomb',
  'Ice Cream Spa',
  'AVL',
  'Straight Cut',
  'Layer Cut',
  'Bob Cut',
  'Pixie Cut',
  'U Cut',
  'V Cut',
  'Step Cut',
  'Layered Cut',
  'Feather Cut',
  'Step with Layers',
  'Loreal Rotts',
  'Spa Loreal',
  'Ammonial Free Schwarzkopf',
  'Basic Makeup + Hairs',
  'Bridal Look',
  'Basic HD Makeup + Hairs',
  'Full HD Makeup + Hairs',
  'Bridal HD Makeup + Hairs',
  'Party Look'
]

export const PAYMENT_MODES = ['Cash', 'Card', 'UPI'];

import { LayoutDashboard, Receipt, CreditCard, Scissors, Users, UserCircle } from 'lucide-react';

export const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'newbill', label: 'New bill', icon: Receipt },
  { id: 'bills', label: 'Bills', icon: CreditCard },
  { id: 'catalog', label: 'Services', icon: Scissors },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'customers', label: 'Customers', icon: UserCircle },
];
