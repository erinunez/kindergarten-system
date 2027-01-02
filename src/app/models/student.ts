import { User } from './user';

export interface Student {
  id: number;
  student_name: string;
  /** YYYY-MM-DD */
  date_of_birth: string;
  gender: string;
  address: string | null;
  /** YYYY-MM-DD */
  enrollment_date: string | null;
  /** A signed link that stops working after an hour, null without a photo. */
  photo_url: string | null;
  parent_id: number | null;
  /** The API returns linked parents as a list, empty when none is linked. */
  parent: Pick<User, 'id' | 'name' | 'email' | 'role'>[];
  created_at: string;
  updated_at: string;
}

export interface StudentRequest {
  student_name: string;
  date_of_birth: string;
  gender: string;
  address: string | null;
  enrollment_date: string | null;
  parent_id?: number | null;
}
