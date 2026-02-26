import { Component, OnInit, Inject, PLATFORM_ID, HostListener } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.css']
})
export class MainLayoutComponent implements OnInit {
  userName: string = '';
  userRole: string = '';
  isSidebarCollapsed = false;
  showUserDropdown = false;

  navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: '📊',
      path: '/dashboard',
      badge: null
    },
    {
      id: 'reception',
      label: 'Reception',
      icon: '📋',
      path: '/reception',
      badge: null
    },
    {
      id: 'lab',
      label: "Lab",
      icon: '🧪',
      path: '/lab',
      badge: null
    },
    {
      id: 'patients',
      label: 'Patients',
      icon: '👥',
      path: '/patients',
      badge: null
    },
    {
      id: 'doctors',
      label: 'Doctors',
      icon: '👨‍⚕️',
      path: '/doctors',
      badge: null
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: '📅',
      path: '/appointments',
      badge: null
    },
    {
      id: 'pharmacy',
      label: 'Pharmacy',
      icon: '💊',
      path: '/pharmacy',
      badge: null
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: '📈',
      path: '/reports',
      badge: null
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: '⚙️',
      path: '/settings',
      badge: null
    }
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadUserInfo();
    }
  }

  loadUserInfo() {
    const token = this.authService.getToken();
    if (token) {
      this.userName = localStorage.getItem('username') || 'Admin User';
      this.userRole = localStorage.getItem('role') || 'Administrator';
    }
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  logout() {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  toggleUserDropdown(event: Event) {
    event.stopPropagation();
    this.showUserDropdown = !this.showUserDropdown;
  }

  navigateTo(path: string) {
    this.router.navigate([path]);
    this.showUserDropdown = false;
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event) {
    const target = event.target as HTMLElement;
    const userProfile = target.closest('.user-profile');

    if (!userProfile) {
      this.showUserDropdown = false;
    }
  }

  onDropdownItemClick(action: string, event: Event) {
    event.preventDefault();
    event.stopPropagation();

    switch(action) {
      case 'profile':
        this.router.navigate(['/profile']);
        break;
      case 'settings':
        this.router.navigate(['/settings']);
        break;
      case 'logout':
        this.logout();
        break;
    }

    this.showUserDropdown = false;
  }

  getAuthService() {
    return this.authService;
  }
}
