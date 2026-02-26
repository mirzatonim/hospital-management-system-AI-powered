import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  data = {
    username: '',
    password: ''
  };

  error: string = '';
  loading: boolean = false;
  showPassword: boolean = false;

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    if (!this.data.username || !this.data.password) {
      this.error = 'Please fill in all fields';
      return;
    }

    this.loading = true;

    this.auth.login(this.data).subscribe({
      next: (response) => {
        this.auth.saveSession(response.token, response.role, this.data.username);
        console.log(response.role);
        this.loading = false;

        switch (response.role) {
          case 'ADMIN': this.router.navigate(['/dashboard']); break;
          case 'RECEPTIONIST': this.router.navigate(['/reception']); break;
          case 'DOCTOR': this.router.navigate(['/patients']); break;
          default: this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        this.loading = false;
        this.error = error.error?.message || 'Login failed. Please check your credentials.';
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

  forgotPassword(event: Event) {
    event.preventDefault();
    alert('Password reset feature coming soon!');
  }
}
