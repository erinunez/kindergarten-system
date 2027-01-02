export type UserRole = 'admin' | 'teacher' | 'parent';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  /** A signed link that stops working after an hour, null without a photo. */
  photo_url?: string | null;
  email_verified_at?: string | null;
  created_at: string;
  updated_at: string;
}

/** GET /user returns each user with the students linked to them. */
export interface UserWithChildren extends User {
  children: { id: number; student_name: string }[];
}

/** GET /teachers is public, so it returns only what the Contacts page shows. */
export type Teacher = Pick<User, 'id' | 'name' | 'photo_url'>;

export interface CreateUserRequest {
  name: string;
  email: string;
  role: UserRole;
  password: string;
}

export type UpdateUserRequest = Partial<Omit<CreateUserRequest, 'password'>>;
