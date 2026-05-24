import { Component } from '@angular/core';
import { RouterLink } from '@angular/router'; // 1. Imported RouterLink

@Component({
  selector: 'app-navbar',
  standalone: true, // Ensured standalone is true for routing to work
  imports: [RouterLink], // 2. Added RouterLink to imports
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {}
