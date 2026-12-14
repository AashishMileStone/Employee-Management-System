import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Employee } from '../models/employee.model';

interface ApiResponse<T> {
  success: boolean;
  count?: number;
  message?: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})

export class EmployeeService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/employees';

  // GET all employees
  getEmployees(): Observable<Employee[]> {

    return this.http
      .get<ApiResponse<Employee[]>>(this.apiUrl)
      .pipe(
        map(response => response.data)
      );

  }

  // POST new employee
  createEmployee(employee: Employee): Observable<Employee> {

    return this.http
      .post<ApiResponse<Employee>>(this.apiUrl, employee)
      .pipe(
        map(response => response.data)
      );

  }


// PUT - Update employee
updateEmployee(
  id: number,
  employee: Employee
): Observable<Employee> {

  return this.http
    .put<ApiResponse<Employee>>(
      `${this.apiUrl}/${id}`,
      employee
    )
    .pipe(
      map(response => response.data)
    );

}


// DELETE - Delete employee
deleteEmployee(id: number): Observable<void> {

  return this.http
    .delete<void>(`${this.apiUrl}/${id}`);

}

}