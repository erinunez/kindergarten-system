export interface MessageResponse {
  message: string;
}

/** Update endpoints wrap the saved record in `data`. */
export interface UpdateResponse<T> extends MessageResponse {
  data: T;
}

/** The parts of Laravel's paginated response that the app uses. */
export interface Page<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}
