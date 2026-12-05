import type { DropdownOption } from '../components/Dropdown';
import type { ItemType } from '../types';

export const ITEM_TYPE_OPTIONS: DropdownOption<ItemType>[] = [
  { value: 'LOST', label: 'Hilang' },
  { value: 'FOUND', label: 'Ditemukan' },
];
