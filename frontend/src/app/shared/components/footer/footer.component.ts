import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  private readonly router = inject(Router);

  handleQuickAction(action: string): void {
    switch (action) {
      case 'ai-lawyer':
        this.router.navigate(['/chat']);
        break;
      case 'chat-pdf':
        this.router.navigate(['/chat-pdf']);
        break;
      case 'forum':
        this.router.navigate(['/forum']);
        break;
      case 'message':
        this.router.navigate(['/message']);
        break;
      default:
        break;
    }
  }

  scrollToSection(sectionId: string): void {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      this.router.navigate(['/'], { fragment: sectionId });
    }
  }
}
