import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/** What the user did with a photo field. Without a file, the photo is kept or removed. */
export interface PhotoChange {
  file: File | null;
  removed: boolean;
}

export const NO_PHOTO_CHANGE: PhotoChange = { file: null, removed: false };

/** The API returns photo links without its own address. */
export function withPhotoUrl<T extends { photo_url?: string | null }>(record: T): T {
  return record.photo_url
    ? { ...record, photo_url: `${environment.baseUrl}${record.photo_url}` }
    : record;
}

/** Files can only be sent as form data, so without a new photo this sends JSON. */
export function postWithPhoto<T>(
  http: HttpClient,
  url: string,
  fields: object,
  { file }: PhotoChange,
): Observable<T> {
  return http.post<T>(url, file ? toFormData(fields, file) : fields);
}

export function putWithPhoto<T>(
  http: HttpClient,
  url: string,
  fields: object,
  { file, removed }: PhotoChange,
): Observable<T> {
  if (!file) {
    return http.put<T>(url, removed ? { ...fields, remove_photo: true } : fields);
  }
  const body = toFormData(fields, file);
  // PHP only reads uploaded files from POST, so Laravel is told it is a PUT.
  body.append('_method', 'PUT');
  return http.post<T>(url, body);
}

/** Form data has no null, but Laravel reads an empty field as null. */
function toFormData(fields: object, photo: File): FormData {
  const body = new FormData();
  Object.entries(fields).forEach(([field, value]) => {
    if (value !== undefined) body.append(field, value === null ? '' : String(value));
  });
  body.append('photo', photo);
  return body;
}
