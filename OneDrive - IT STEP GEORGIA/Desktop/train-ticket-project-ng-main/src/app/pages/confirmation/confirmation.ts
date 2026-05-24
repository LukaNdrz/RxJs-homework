import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-confirmation',
  standalone: true,
  imports: [CommonModule, Navbar],
  templateUrl: './confirmation.html',
  styleUrl: './confirmation.css'
})
export class Confirmation implements OnInit {
  ticket: any = null;
  loading = true;
  error = '';

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const ticketId = params['ticketId'];
      if (!ticketId) {
        this.error = 'ბილეთის ID ვერ მოიძებნა';
        this.loading = false;
        return;
      }
      this.http.get<any>(`https://railway.stepprojects.ge/api/tickets/confirm/${ticketId}`)
        .subscribe({
          next: (data) => {
            this.ticket = data;
            this.loading = false;
          },
          error: (err) => {
            this.error = 'ბილეთის ინფორმაცია ვერ ჩაიტვირთა';
            this.loading = false;
            console.error(err);
          }
        });
    });
  }

  goHome() {
    this.router.navigate(['/']);
  }
}
