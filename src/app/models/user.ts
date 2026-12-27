export type UserRole = 'admin' | 'teacher' | 'parent';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  email_verified_at?: string | null;
  created_at: string;
  updated_at: string;
}

/** GET /user returns each user with the students linked to them. */
export interface UserWithChildren extends User {
  children: { id: number; student_name: string }[];
}

export interface CreateUserRequest {
  name: string;
  email: string;
  role: UserRole;
  password: string;
}

export type UpdateUserRequest = Partial<Omit<CreateUserRequest, 'password'>>;
