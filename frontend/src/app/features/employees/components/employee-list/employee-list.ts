
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { EmployeeService } from '../../../../core/services/employee';
import { Employee } from '../../../../core/models/employee.model';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.scss'
})
export class EmployeeList {
 
  private employeeService = inject(EmployeeService);
  private fb = inject(FormBuilder);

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

  // GET employees
  loadEmployees(): void {

    this.loading.set(true);
    this.errorMessage.set('');

    this.employeeService.getEmployees().subscribe({

      next: (response) => {
        this.employees.set(response);
        this.loading.set(false);
      },

      error: (error) => {
        console.error(error);
        this.errorMessage.set('Unable to load employees.');
        this.loading.set(false);
      }

    });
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

        this.cancelEdit();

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
}
