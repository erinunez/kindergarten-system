export const ACTIVITY_CATEGORIES = ['art', 'music', 'sports', 'learning', 'outdoor'] as const;

export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

export interface ActivityImage {
  id: number;
  /** A signed link that stops working after an hour. */
  url: string;
}

export interface Activity {
  id: number;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  activity_date: string;
  category: ActivityCategory;
  images: ActivityImage[];
  /** Whether the logged-in user may edit and delete it. */
  can_manage: boolean;
  created_at: string;
  updated_at: string;
}

export interface ActivityRequest {
  title: string;
  description: string;
  activity_date: string;
  category: ActivityCategory;
}

export type ActivityAction = 'created' | 'updated' | 'deleted';

/** One change to an activity. Kept after the activity or user is deleted. */
export interface ActivityLog {
  id: number;
  activity_id: number;
  activity_title: string;
  action: ActivityAction;
  user_id: number | null;
  user_name: string;
  user_role: string;
  created_at: string;
}
