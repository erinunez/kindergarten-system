import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Child {
  id: string;
  name: string;
  parentName: string;
  parentEmail: string;
  dateOfBirth: Date;
  enrollmentDate: Date;
  photoUrl?: string;
}

export interface AttendanceRecord {
  id: string;
  childId: string;
  childName: string;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'early_pickup';
  checkInTime?: Date;
  checkOutTime?: Date;
  notes?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private children: Child[] = [
    {
      id: '1',
      name: 'Emma Johnson',
      parentName: 'Sarah Johnson',
      parentEmail: 'sarah@example.com',
      dateOfBirth: new Date('2020-05-15'),
      enrollmentDate: new Date('2023-09-01'),
      photoUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=200'
    },
    {
      id: '2',
      name: 'Liam Smith',
      parentName: 'Michael Smith',
      parentEmail: 'michael@example.com',
      dateOfBirth: new Date('2020-08-20'),
      enrollmentDate: new Date('2023-09-01'),
      photoUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=200'
    },
    {
      id: '3',
      name: 'Sophia Brown',
      parentName: 'Jennifer Brown',
      parentEmail: 'jennifer@example.com',
      dateOfBirth: new Date('2020-03-10'),
      enrollmentDate: new Date('2023-09-01'),
      photoUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=200'
    },
    {
      id: '4',
      name: 'Noah Williams',
      parentName: 'David Williams',
      parentEmail: 'david@example.com',
      dateOfBirth: new Date('2020-11-25'),
      enrollmentDate: new Date('2023-10-15'),
      photoUrl: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=200'
    }
  ];

  private attendanceRecords: AttendanceRecord[] = [
    {
      id: '1',
      childId: '1',
      childName: 'Emma Johnson',
      date: new Date(),
      status: 'present',
      checkInTime: new Date(new Date().setHours(8, 30)),
      checkOutTime: new Date(new Date().setHours(16, 0))
    },
    {
      id: '2',
      childId: '2',
      childName: 'Liam Smith',
      date: new Date(),
      status: 'present',
      checkInTime: new Date(new Date().setHours(8, 45)),
      checkOutTime: new Date(new Date().setHours(16, 15))
    },
    {
      id: '3',
      childId: '3',
      childName: 'Sophia Brown',
      date: new Date(),
      status: 'late',
      checkInTime: new Date(new Date().setHours(9, 15)),
      checkOutTime: new Date(new Date().setHours(16, 0))
    },
    {
      id: '4',
      childId: '4',
      childName: 'Noah Williams',
      date: new Date(),
      status: 'absent',
      notes: 'Sick day'
    }
  ];

  getAllChildren(): Observable<Child[]> {
    return of(this.children);
  }

  getChildById(id: string): Observable<Child | undefined> {
    return of(this.children.find(c => c.id === id));
  }

  getAttendanceRecords(date?: Date): Observable<AttendanceRecord[]> {
    if (date) {
      return of(this.attendanceRecords.filter(r => 
        r.date.toDateString() === date.toDateString()
      ));
    }
    return of(this.attendanceRecords);
  }

  getAttendanceByChild(childId: string): Observable<AttendanceRecord[]> {
    return of(this.attendanceRecords.filter(r => r.childId === childId));
  }

  updateAttendance(record: AttendanceRecord): Observable<AttendanceRecord> {
    const index = this.attendanceRecords.findIndex(r => r.id === record.id);
    if (index >= 0) {
      this.attendanceRecords[index] = record;
    } else {
      this.attendanceRecords.push(record);
    }
    return of(record);
  }

  registerChild(child: Omit<Child, 'id' | 'enrollmentDate'>): Observable<Child> {
    const newChild: Child = {
      ...child,
      id: Date.now().toString(),
      enrollmentDate: new Date()
    };
    this.children.push(newChild);
    return of(newChild);
  }

  updateChild(id: string, updates: Partial<Omit<Child, 'id'>>): Observable<Child | undefined> {
    const index = this.children.findIndex(c => c.id === id);
    if (index < 0) {
      return of(undefined);
    }
    const prev = this.children[index];
    const updated: Child = { ...prev, ...updates };
    this.children[index] = updated;
    if (updates.name && updates.name !== prev.name) {
      this.attendanceRecords.forEach(r => {
        if (r.childId === id) {
          r.childName = updated.name;
        }
      });
    }
    return of(updated);
  }

  deleteChild(id: string): Observable<boolean> {
    const index = this.children.findIndex(c => c.id === id);
    if (index < 0) {
      return of(false);
    }
    this.children.splice(index, 1);
    this.attendanceRecords = this.attendanceRecords.filter(r => r.childId !== id);
    return of(true);
  }

  createAttendance(record: Omit<AttendanceRecord, 'id'>): Observable<AttendanceRecord> {
    // Check if record already exists for this child and date
    const existingIndex = this.attendanceRecords.findIndex(r => 
      r.childId === record.childId && 
      r.date.toDateString() === record.date.toDateString()
    );

    const newRecord: AttendanceRecord = {
      ...record,
      id: Date.now().toString()
    };

    if (existingIndex >= 0) {
      // Update existing record
      this.attendanceRecords[existingIndex] = newRecord;
    } else {
      // Add new record
      this.attendanceRecords.push(newRecord);
    }

    return of(newRecord);
  }
}
