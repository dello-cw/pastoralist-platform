export const COUNTIES = [
  'Turkana', 'Marsabit', 'Samburu', 'Isiolo', 'Mandera',
  'Wajir', 'Garissa', 'Tana River', 'Lamu', 'Kilifi',
  'Kwale', 'Kajiado', 'Narok', 'Baringo', 'West Pokot',
  'Laikipia', 'Kitui', 'Machakos', 'Makueni', 'Nairobi'
];

export const SPECIES = ['cattle', 'goat', 'sheep', 'camel', 'donkey', 'poultry'];

export const FEED_TYPES = ['hay', 'silage', 'pellets', 'mineral_supplements', 'concentrates', 'fodder', 'other'];

export const ORDER_STATUS = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  accepted: { label: 'Accepted', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800' },
  countered: { label: 'Countered', color: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Completed', color: 'bg-purple-100 text-purple-800' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
};

export const LISTING_STATUS = {
  active: { label: 'Active', color: 'bg-green-100 text-green-800' },
  sold: { label: 'Sold', color: 'bg-red-100 text-red-800' },
  expired: { label: 'Expired', color: 'bg-gray-100 text-gray-800' },
  draft: { label: 'Draft', color: 'bg-yellow-100 text-yellow-800' },
};
