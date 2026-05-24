import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Trains } from './pages/trains/trains';
import { Booking } from './pages/booking/booking';
import { Confirmation } from './pages/confirmation/confirmation';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'trains', component: Trains },
  { path: 'booking', component: Booking },
  { path: 'confirmation', component: Confirmation },
];