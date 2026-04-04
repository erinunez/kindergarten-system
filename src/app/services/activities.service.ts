import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Activity {
  id: string;
  title: string;
  description: string;
  date: Date;
  category: 'art' | 'music' | 'sports' | 'learning' | 'outdoor';
  imageUrl?: string;
}

export interface ActivityLog {
  id: string;
  childName: string;
  activityId: string;
  activityTitle: string;
  date: Date;
  notes: string;
  photos?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ActivitiesService {
  private activities: Activity[] = [
    {
      id: '1',
      title: 'Art & Craft Session',
      description: 'Children will create beautiful artwork using various materials and colors.',
      date: new Date('2024-01-20'),
      category: 'art',
      imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400'
    },
    {
      id: '2',
      title: 'Music & Movement',
      description: 'Fun music activities to help children develop rhythm and coordination.',
      date: new Date('2024-01-22'),
      category: 'music',
      imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400'
    },
    {
      id: '3',
      title: 'Outdoor Play',
      description: 'Physical activities and games in our safe outdoor playground.',
      date: new Date('2024-01-25'),
      category: 'outdoor',
      imageUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400'
    },
    {
      id: '4',
      title: 'Story Time',
      description: 'Interactive storytelling session to enhance language and listening skills.',
      date: new Date('2024-01-27'),
      category: 'learning',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'
    },
    {
      id: '5',
      title: 'Sports Day',
      description: 'Fun sports activities and mini competitions for all children.',
      date: new Date('2024-01-30'),
      category: 'sports',
      imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400'
    }
  ];

  private activityLogs: ActivityLog[] = [
    {
      id: '1',
      childName: 'Emma Johnson',
      activityId: '1',
      activityTitle: 'Art & Craft Session',
      date: new Date('2024-01-20'),
      notes: 'Emma created a beautiful painting and showed great creativity.',
      photos: []
    },
    {
      id: '2',
      childName: 'Liam Smith',
      activityId: '2',
      activityTitle: 'Music & Movement',
      date: new Date('2024-01-22'),
      notes: 'Liam participated enthusiastically in all music activities.',
      photos: []
    },
    {
      id: '3',
      childName: 'Sophia Brown',
      activityId: '3',
      activityTitle: 'Outdoor Play',
      date: new Date('2024-01-25'),
      notes: 'Sophia enjoyed playing on the swings and made new friends.',
      photos: []
    }
  ];

  getPublicActivities(): Observable<Activity[]> {
    return of(this.activities);
  }

  getActivityById(id: string): Observable<Activity | undefined> {
    return of(this.activities.find(a => a.id === id));
  }

  getActivityLogs(): Observable<ActivityLog[]> {
    return of(this.activityLogs);
  }

  getActivityLogsByChild(childName: string): Observable<ActivityLog[]> {
    return of(this.activityLogs.filter(log => log.childName === childName));
  }

  addActivityLog(log: Omit<ActivityLog, 'id'>): Observable<ActivityLog> {
    const newLog: ActivityLog = {
      ...log,
      id: Date.now().toString()
    };
    this.activityLogs.push(newLog);
    return of(newLog);
  }

  createActivity(activity: Omit<Activity, 'id'>): Observable<Activity> {
    const newActivity: Activity = {
      ...activity,
      id: Date.now().toString()
    };
    this.activities.push(newActivity);
    return of(newActivity);
  }
}
