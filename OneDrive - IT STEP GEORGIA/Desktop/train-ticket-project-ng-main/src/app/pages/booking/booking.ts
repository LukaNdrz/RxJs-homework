import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Navbar } from '../../components/navbar/navbar';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './booking.html',
  styleUrl: './booking.css'
})
export class Booking implements OnInit {
  trainInfo: any = {};
  vagons: any[] = [];
  passengerCount: number = 1;

  contactEmail = '';
  contactPhone = '';

  passengerList: {
    name: string;
    surname: string;
    idNumber: string;
    seatId: string | null;
    seatNumber: string;
    status: string;
  }[] = [];

  // Modal state
  showModal = false;
  modalPassengerIndex = -1;
  selectedVagon: any = null;

  loading = false;
  error = '';

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router) {}

  ngOnInit() {
  this.route.queryParams.subscribe(params => {
    this.trainInfo = params;
    this.passengerCount = Number(params['passengers']) || 1;
    this.passengerList = Array.from({ length: this.passengerCount }, () => ({
      name: '',
      surname: '',
      idNumber: '',
      seatId: null,
      seatNumber: '',
      status: 'adult'
    }));

    if (params['trainId']) {
      this.http.get<any[]>('https://railway.stepprojects.ge/api/vagons')
        .subscribe({
          next: (vagons) => {
            this.vagons = vagons.filter(v => v.trainId === Number(params['trainId']));
          },
          error: (err) => console.error('Failed to load vagons', err)
        });
    }
  });
}

  openSeatPicker(index: number) {
    this.modalPassengerIndex = index;
    this.selectedVagon = this.vagons.length > 0 ? this.vagons[0] : null;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.selectedVagon = null;
    this.modalPassengerIndex = -1;
  }

  selectVagon(vagon: any) {
    this.selectedVagon = vagon;
  }

  isSeatTaken(seat: any): boolean {
    if (seat.isOccupied) return true;
    // Also block seats already picked by other passengers
    return this.passengerList.some(
      (p, i) => i !== this.modalPassengerIndex && p.seatId === seat.seatId
    );
  }

  selectSeat(seat: any) {
    if (this.isSeatTaken(seat)) return;
    this.passengerList[this.modalPassengerIndex].seatId = seat.seatId;
    this.passengerList[this.modalPassengerIndex].seatNumber = seat.number;
    this.closeModal();
  }

  getSortedSeats(seats: any[]): any[] {
    return [...seats].sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
  }

  get totalPrice(): number {
    let total = 0;
    for (const p of this.passengerList) {
      if (p.seatId && this.vagons.length) {
        for (const v of this.vagons) {
          const seat = v.seats.find((s: any) => s.seatId === p.seatId);
          if (seat) { total += seat.price; break; }
        }
      }
    }
    return total;
  }

  register() {
    this.error = '';

    if (!this.contactEmail || !this.contactPhone) {
      this.error = 'გთხოვთ შეავსოთ საკონტაქტო ინფორმაცია';
      return;
    }
    for (const p of this.passengerList) {
      if (!p.name || !p.surname || !p.idNumber || !p.seatId) {
        this.error = 'გთხოვთ შეავსოთ ყველა მგზავრის ინფორმაცია და აირჩიოთ ადგილი';
        return;
      }
    }

    this.loading = true;

    const body = {
      trainId: Number(this.trainInfo['trainId']),
      date: new Date(this.trainInfo['date']).toISOString(),
      email: this.contactEmail,
      phoneNumber: this.contactPhone,
      people: this.passengerList.map(p => ({
        seatId: p.seatId,
        name: p.name,
        surname: p.surname,
        idNumber: p.idNumber,
        status: p.status,
        payoutCompleted: true
      }))
    };

    this.http.post<any>('https://railway.stepprojects.ge/api/tickets/register', body)
      .subscribe({
        next: (res) => {
          this.loading = false;
          const ticketId = res.id || res.ticketId || res;
          this.router.navigate(['/confirmation'], { queryParams: { ticketId } });
        },
        error: (err) => {
          this.loading = false;
          this.error = 'დაფიქსირდა შეცდომა. სცადეთ თავიდან.';
          console.error(err);
        }
      });
  }
}
