import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map, switchMap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Activity, ActivityAction, ActivityImage, ActivityLog, ActivityRequest } from '../models/activity';
import { MessageResponse, Page, UpdateResponse } from '../models/api';

@Injectable({
  providedIn: 'root',
})
export class ActivitiesService {
  private http = inject(HttpClient);
  private activitiesUrl = `${environment.apiUrl}/activities`;

  getActivities(): Observable<Activity[]> {
    return this.http
      .get<Activity[]>(this.activitiesUrl)
      .pipe(map((activities) => activities.map(withImageUrls)));
  }

  getActivity(id: number): Observable<Activity> {
    return this.http.get<Activity>(`${this.activitiesUrl}/${id}`).pipe(map(withImageUrls));
  }

  /** Downloads the images' files, in the same order. Fails if any of them fails. */
  getImageFiles(activityId: number, images: ActivityImage[]): Observable<Blob[]> {
    // Image links expire, so ask for new ones in case the page was left open.
    return this.getActivity(activityId).pipe(
      switchMap((activity) =>
        forkJoin(
          images.map((image) => {
            const latest = activity.images.find(({ id }) => id === image.id) ?? image;
            return this.http.get(latest.url, { responseType: 'blob' });
          }),
        ),
      ),
    );
  }

  addActivity(activity: ActivityRequest, images: File[]): Observable<Activity> {
    return this.http
      .post<Activity>(this.activitiesUrl, toFormData(activity, images))
      .pipe(map(withImageUrls));
  }

  updateActivity(
    id: number,
    activity: ActivityRequest,
    newImages: File[],
    removedImageIds: number[],
  ): Observable<Activity> {
    const body = toFormData(activity, newImages);
    removedImageIds.forEach((imageId) => body.append('removed_image_ids[]', String(imageId)));
    // PHP only reads uploaded files from POST, so Laravel is told it is a PUT.
    body.append('_method', 'PUT');
    return this.http
      .post<UpdateResponse<Activity>>(`${this.activitiesUrl}/${id}`, body)
      .pipe(map((response) => withImageUrls(response.data)));
  }

  deleteActivity(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.activitiesUrl}/delete/${id}`);
  }

  getActivityLogs(page: number, action: ActivityAction | null): Observable<Page<ActivityLog>> {
    let params = new HttpParams().set('page', page);
    if (action) {
      params = params.set('action', action);
    }
    return this.http.get<Page<ActivityLog>>(`${environment.apiUrl}/activity-logs`, { params });
  }
}

/** The API returns image links without its own address. */
function withImageUrls(activity: Activity): Activity {
  return {
    ...activity,
    images: activity.images.map((image) => ({
      ...image,
      url: `${environment.baseUrl}${image.url}`,
    })),
  };
}

function toFormData(activity: ActivityRequest, images: File[]): FormData {
  const body = new FormData();
  Object.entries(activity).forEach(([field, value]) => body.append(field, value));
  images.forEach((image) => body.append('images[]', image));
  return body;
}
