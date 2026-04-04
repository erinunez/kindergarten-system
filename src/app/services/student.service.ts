import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  collectionData,
  doc,
  updateDoc,
  deleteDoc,
  query,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Student } from '../models/student';

@Injectable({
  providedIn: 'root',
})
export class StudentService {
  private firestore = inject(Firestore);
  private studentRef = collection(this.firestore, 'students');

  // ✅ CREATE
  addStudent(student: Student) {
    return addDoc(this.studentRef, student);
  }

  // ✅ READ (real-time)
  getStudents(): Observable<Student[]> {
    // You don't actually need the query() wrapper if you aren't filtering/sorting.
    // collectionData can take the collection reference directly.
    return collectionData(this.studentRef, {
      idField: 'id',
    }) as Observable<Student[]>;
  }
  // ✅ UPDATE
  updateStudent(id: string, data: Partial<Student>) {
    const docRef = doc(this.firestore, `students/${id}`);
    return updateDoc(docRef, data);
  }

  // ✅ DELETE
  deleteStudent(id: string) {
    const docRef = doc(this.firestore, `students/${id}`);
    return deleteDoc(docRef);
  }
}
