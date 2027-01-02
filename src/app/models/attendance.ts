export const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'early_pickup'] as const;

export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: 'Present',
  absent: 'Absent',
  late: 'Late',
  early_pickup: 'Early Pickup',
};

/** A student as shown on the attendance pages. */
export interface Child {
  id: number;
  name: string;
  parentName: string;
  photoUrl: string | null;
}

export interface Attendance {
  id: number;
  student_id: number;
  /** YYYY-MM-DD */
  attendance_date: string;
  status: AttendanceStatus;
  /** HH:MM, null when the student is absent. */
  check_in_time: string | null;
  /** HH:MM */
  check_out_time: string | null;
  /** In °C, null when it was not taken. */
  temperature: number | null;
  notes: string | null;
  /** A signed link that stops working after an hour, null without a photo. */
  photo_url: string | null;
  student: { id: number; student_name: string };
  created_at: string;
  updated_at: string;
}

/** What clocking out changes in the record that was made when clocking in. */
export type ClockOutRequest = Pick<Attendance, 'status' | 'check_out_time' | 'notes'>;

export interface AttendanceRequest {
  student_id: number;
  attendance_date: string;
  status: AttendanceStatus;
  check_in_time: string | null;
  check_out_time: string | null;
  temperature: number | null;
  notes: string | null;
}
