import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  data = {
    username: '',
    password: '',
    role: ''
  };

  termsAccepted: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;
  showPassword: boolean = false;

  // Password strength
  strengthClass: string = 'strength-weak';
  strengthText: string = 'Weak';

  constructor(private auth: AuthService, private router: Router) {}

  isFormValid(): boolean {
    return !!this.data.username &&
           !!this.data.password &&
           !!this.data.role &&
           this.termsAccepted &&
           this.data.password.length >= 6;
  }

  signup() {
    if (!this.isFormValid()) {
      this.errorMessage = 'Please fill in all required fields and accept the terms';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.auth.signup(this.data).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMessage = 'Account created successfully! Redirecting to login...';

        // Redirect after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.error?.message ||
                           error.error?.error ||
                           'Registration failed. Please try again.';
        console.error('Signup error:', error);
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
    const passwordInput = document.querySelector('input[name="password"]') as HTMLInputElement;
    if (passwordInput) {
      passwordInput.type = this.showPassword ? 'text' : 'password';
    }
  }

  checkPasswordStrength() {
    const password = this.data.password;
    let strength = 0;

    // Length check
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;

    // Complexity checks
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    // Set strength class and text
    switch (strength) {
      case 0:
      case 1:
        this.strengthClass = 'strength-weak';
        this.strengthText = 'Weak';
        break;
      case 2:
      case 3:
        this.strengthClass = 'strength-medium';
        this.strengthText = 'Medium';
        break;
      case 4:
        this.strengthClass = 'strength-strong';
        this.strengthText = 'Strong';
        break;
      case 5:
        this.strengthClass = 'strength-very-strong';
        this.strengthText = 'Very Strong';
        break;
    }
  }
}
