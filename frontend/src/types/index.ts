export type UserRole = 'USER' | 'ADMIN';
export type ItemType = 'LOST' | 'FOUND';
export type ItemStatus = 'OPEN' | 'CLAIMED';
export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
}

export interface Item {
  id: number;
  reporterId: number;
  categoryId: number;
  type: ItemType;
  name: string;
  description: string;
  location: string;
  eventDate: string;
  imageUrl: string | null;
  status: ItemStatus;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  reporter?: Pick<User, 'id' | 'name' | 'email'>;
}

export interface Claim {
  id: number;
  itemId: number;
  claimantId: number;
  proofDescription: string;
  status: ClaimStatus;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  item?: Item;
  claimant?: Pick<User, 'id' | 'name'> & { email?: string };
}

export interface AdminAuditLog {
  id: number;
  adminId: number | null;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: number | null;
  details: string | null;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
