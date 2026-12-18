import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {

  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private router = inject(Router);

  isLoading = signal(false);
  errorMessage = signal('');

  clearError(): void {
    this.errorMessage.set('');
  }

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

 onSubmit(): void {

  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    return;
  }

  this.isLoading.set(true);
  this.errorMessage.set('');

  const loginData = {
    email: this.loginForm.value.email!,
    password: this.loginForm.value.password!
  };

  this.authService.login(loginData).subscribe({

    next: (response) => {

      if (response.success && response.data.token) {

        sessionStorage.setItem(
          'authToken',
          response.data.token
        );

        sessionStorage.setItem(
          'currentUser',
          JSON.stringify(response.data.user)
        );

        const returnUrl =
          this.route.snapshot.queryParams['returnUrl'] || '/employees';

        this.router.navigateByUrl(returnUrl);

      }

      this.isLoading.set(false);

    },

    error: (error) => {

      console.error('Login error:', error);

      if (error.status === 401) {

        this.errorMessage.set(
          'Incorrect email or password. Please try again.'
        );

      } else if (error.status === 0) {

        this.errorMessage.set(
          'Unable to connect to the server. Please try again later.'
        );

      } else {

        this.errorMessage.set(
          error.error?.message || 'Something went wrong. Please try again.'
        );

      }

      this.isLoading.set(false);

    }

  });

}

}
