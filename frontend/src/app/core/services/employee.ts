
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Employee } from '../models/employee.model';

// API response interface
interface ApiResponse<T> {
  success: boolean;
  count?: number;
  message?: string;
  data: T;
}

// Pagination response interface
export interface EmployeePaginationResponse {
  success: boolean;
  count: number;
  totalRecords: number;
  currentPage: number;
  totalPages: number;
  data: Employee[];
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/employees';

  // GET employees with pagination and search
  getEmployees(
    page: number = 1,
    limit: number = 10,
    search: string = ''
  ): Observable<EmployeePaginationResponse> {

    const params = new HttpParams()
      .set('page', page)
      .set('limit', limit)
      .set('search', search);

    return this.http.get<EmployeePaginationResponse>(
      this.apiUrl,
      { params }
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
