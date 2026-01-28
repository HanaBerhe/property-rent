/**
 * Equipment Categories Constants
 */

export const EQUIPMENT_CATEGORIES = {
  CAR: 'car',
  TRUCK: 'truck',
  CONSTRUCTION_MACHINERY: 'construction_machinery',
  FIELD_EQUIPMENT: 'field_equipment',
  OTHER: 'other',
};

export const CATEGORY_LABELS = {
  [EQUIPMENT_CATEGORIES.CAR]: 'Cars',
  [EQUIPMENT_CATEGORIES.TRUCK]: 'Trucks',
  [EQUIPMENT_CATEGORIES.CONSTRUCTION_MACHINERY]: 'Construction Machinery',
  [EQUIPMENT_CATEGORIES.FIELD_EQUIPMENT]: 'Field Equipment',
  [EQUIPMENT_CATEGORIES.OTHER]: 'Other',
};

export const CATEGORY_ICONS = {
  [EQUIPMENT_CATEGORIES.CAR]: 'car',
  [EQUIPMENT_CATEGORIES.TRUCK]: 'truck',
  [EQUIPMENT_CATEGORIES.CONSTRUCTION_MACHINERY]: 'excavator',
  [EQUIPMENT_CATEGORIES.FIELD_EQUIPMENT]: 'tools',
  [EQUIPMENT_CATEGORIES.OTHER]: 'dots-horizontal',
};

// Subcategories
export const SUBCATEGORIES = {
  [EQUIPMENT_CATEGORIES.CAR]: ['Sedan', 'SUV', 'Van', 'Pickup'],
  [EQUIPMENT_CATEGORIES.TRUCK]: ['Light Truck', 'Heavy Truck', 'Dump Truck'],
  [EQUIPMENT_CATEGORIES.CONSTRUCTION_MACHINERY]: [
    'Excavator',
    'Bulldozer',
    'Crane',
    'Loader',
    'Grader',
    'Compactor',
  ],
  [EQUIPMENT_CATEGORIES.FIELD_EQUIPMENT]: [
    'Generator',
    'Compressor',
    'Welding Machine',
    'Concrete Mixer',
    'Scaffolding',
  ],
  [EQUIPMENT_CATEGORIES.OTHER]: ['Other'],
};

// Ethiopian Cities
export const ETHIOPIAN_CITIES = [
  'Addis Ababa',
  'Dire Dawa',
  'Mekelle',
  'Gondar',
  'Bahir Dar',
  'Hawassa',
  'Adama',
  'Jimma',
  'Dessie',
  'Harar',
];

// Ethiopian Regions
export const ETHIOPIAN_REGIONS = [
  'Addis Ababa',
  'Afar',
  'Amhara',
  'Benishangul-Gumuz',
  'Dire Dawa',
  'Gambela',
  'Harari',
  'Oromia',
  'Sidama',
  'Somali',
  'Southern Nations',
  'Tigray',
];
