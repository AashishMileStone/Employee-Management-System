import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { EmployeeService } from '../../../../core/services/employee';
import { Employee } from '../../../../core/models/employee.model';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [ReactiveFormsModule, AsyncPipe],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.scss'
})
export class EmployeeList implements OnInit {
private authService = inject(AuthService);
private router = inject(Router);

currentUser$ = this.authService.currentUser$;
  constructor() {

  this.searchSubject
    .pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    )
    .subscribe(search => {

      this.searchTerm.set(search);

      // Reset page when search changes
      this.currentPage.set(1);

      this.loadEmployees();

    });

}

  ngOnInit(): void {
    this.loadEmployees();
  }
 
  private employeeService = inject(EmployeeService);
  private fb = inject(FormBuilder);
  // Pagination
currentPage = signal(1);
pageSize = signal(5);

totalRecords = signal(0);
totalPages = signal(0);

// Search
searchTerm = signal('');
private searchSubject = new Subject<string>();

private destroyRef = inject(DestroyRef);

  employees = signal<Employee[]>([]);

  loading = signal(false);
  saving = signal(false);

  errorMessage = signal('');
  successMessage = signal('');

  editingEmployeeId = signal<number | null>(null);

  // Reactive Form
  employeeForm = this.fb.nonNullable.group({
    name: ['', [
      Validators.required,
      Validators.maxLength(100)
    ]],

    email: ['', [
      Validators.required,
      Validators.email,
      Validators.maxLength(150)
    ]],

    department: ['', [
      Validators.required,
      Validators.maxLength(100)
    ]],

    salary: [0, [
      Validators.required,
      Validators.min(1)
    ]],
     gender: ['', [
      Validators.required,
      Validators.maxLength(10)
    ]],
  });


  // Search input handler
onSearchChange(value: string): void {

  this.searchSubject.next(value);

}

// GET employees with pagination and search
loadEmployees(): void {

  this.loading.set(true);
  this.errorMessage.set('');

  this.employeeService.getEmployees(
    this.currentPage(),
    this.pageSize(),
    this.searchTerm()
  ).subscribe({

    next: (response) => {

      this.employees.set(response.data);

      this.totalRecords.set(response.totalRecords);
      this.totalPages.set(response.totalPages);

      // If the last record on a page was deleted,
      // move back to the previous available page.
      if (response.data.length === 0 && this.currentPage() > 1) {

        this.currentPage.update(page => page - 1);

        this.loadEmployees();
        return;

      }

      this.loading.set(false);

    },

    error: (error) => {

      console.error('GET API Error:', error);

      this.errorMessage.set(
        error.error?.message || 'Unable to load employees.'
      );

      this.loading.set(false);

    }

  });

}

// Navigate to a specific page
goToPage(page: number): void {

  if (page < 1 || page > this.totalPages()) {
    return;
  }

  if (page === this.currentPage()) {
    return;
  }

  this.currentPage.set(page);

  this.loadEmployees();

}

// Previous page
previousPage(): void {

  this.goToPage(this.currentPage() - 1);

}

// Next page
nextPage(): void {

  this.goToPage(this.currentPage() + 1);

}

// Change page size
onPageSizeChange(value: string): void {

  const size = Number(value);

  if (!Number.isInteger(size) || size < 1 || size > 100) {
    return;
  }

  this.pageSize.set(size);
  this.currentPage.set(1);

  this.loadEmployees();

}

  // POST employee
  submitEmployee(): void {

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const employee: Employee =
      this.employeeForm.getRawValue();

    this.employeeService.createEmployee(employee).subscribe({

      next: (response) => {

        console.log('Employee created:', response);

        this.successMessage.set('Employee added successfully!');

        this.employeeForm.reset({
          name: '',
          email: '',
          department: '',
          salary: 0,
          gender: ''
        });

        this.saving.set(false);

        // Refresh employee list after successful POST
        this.loadEmployees();

      },

      error: (error) => {

        console.error('POST API Error:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to create employee.'
        );

        this.saving.set(false);

      }

    });

  }

editEmployee(employee: Employee): void {

  this.editingEmployeeId.set(employee.id!);

  // this.successMessage = '';
  // this.errorMessage = '';

  this.employeeForm.patchValue({
    name: employee.name,
    email: employee.email,
    department: employee.department,
    salary: Number(employee.salary),
    gender: employee.gender
  });

  this.errorMessage.set('');
  this.successMessage.set('');

  this.isFormModalOpen.set(true);

}

updateEmployee(): void {

  if (this.employeeForm.invalid) {
    this.employeeForm.markAllAsTouched();
    return;
  }

  if (this.editingEmployeeId() === null) {
    return;
  }

  this.saving.set(true);
  this.errorMessage.set('');
  this.successMessage.set('');

  const employee: Employee =
    this.employeeForm.getRawValue();

  this.employeeService
    .updateEmployee(this.editingEmployeeId()!, employee)
    .subscribe({

      next: (response) => {

        this.successMessage.set(
          'Employee updated successfully!'
        );

        console.log('Updated employee:', response);

        this.closeEmployeeModal();

        this.saving.set(false);

        this.loadEmployees();

      },

      error: (error) => {

        console.error('Update Error:', error);

        this.errorMessage.set(
          error.error?.message || 'Unable to update employee.'
        );

        this.saving.set(false);

      }

    });

}

// Employee form modal visibility
isFormModalOpen = signal(false);

// Open Add Employee popup
openAddEmployeeModal(): void {

  this.editingEmployeeId.set(null);

  this.employeeForm.reset({
    name: '',
    email: '',
    department: '',
    salary: 0,
    gender: ''
  });

  this.errorMessage.set('');
  this.successMessage.set('');

  this.isFormModalOpen.set(true);

}

// Close popup
closeEmployeeModal(): void {

  this.isFormModalOpen.set(false);

  this.editingEmployeeId.set(null);

  this.employeeForm.reset({
    name: '',
    email: '',
    department: '',
    salary: 0,
    gender: ''
  });

}

// Generate page numbers
getPageNumbers(): number[] {

  return Array.from(
    { length: this.totalPages() },
    (_, index) => index + 1
  );

}

// First record number
getStartRecord(): number {

  if (this.totalRecords() === 0) {
    return 0;
  }

  return (this.currentPage() - 1) * this.pageSize() + 1;

}

// Last record number
getEndRecord(): number {

  return Math.min(
    this.currentPage() * this.pageSize(),
    this.totalRecords()
  );

}

cancelEdit(): void {

  this.editingEmployeeId.set(null);

  this.employeeForm.reset({
    name: '',
    email: '',
    department: '',
    salary: 0,
    gender: ''
  });

}

deleteEmployee(id: number): void {

  const confirmed = window.confirm(
    'Are you sure you want to delete this employee?'
  );

  if (!confirmed) {
    return;
  }

  this.errorMessage.set('');
  this.successMessage.set('');

  this.employeeService.deleteEmployee(id).subscribe({

    next: () => {

      this.successMessage.set(
        'Employee deleted successfully!'
      );

      // If deleted employee was being edited, clear the form
      if (this.editingEmployeeId() === id) {
        this.cancelEdit();
      }

      this.loadEmployees();

    },

    error: (error) => {

      console.error('Delete Error:', error);

      this.errorMessage.set(
        error.error?.message || 'Unable to delete employee.'
      );

    }

  });

}

logout(): void {

  this.authService.logout().subscribe({

    next: (response) => {

      console.log(response.message);

      this.router.navigate(['/login']);

    },

    error: (error) => {

      console.error('Logout API error:', error);

      // Local authentication is cleared by finalize()
      this.router.navigate(['/login']);

    }

  });

}
}
