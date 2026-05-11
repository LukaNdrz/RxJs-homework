import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ProductService } from './product.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  categories: any[] = [];

  private allProducts$ = new BehaviorSubject<any[]>([]);
  private selectedCategory$ = new BehaviorSubject<string>('');
  minSpiciness$ = new BehaviorSubject<number>(-1);
  private hasNuts$ = new BehaviorSubject<boolean>(false);
  private isVegetarian$ = new BehaviorSubject<boolean>(false);

  filteredProducts$: Observable<any[]> = combineLatest([
    this.allProducts$,
    this.selectedCategory$,
    this.minSpiciness$,
    this.hasNuts$,
    this.isVegetarian$
  ]).pipe(
    map(([products, category, minSpiciness, nuts, vegetarian]) =>
      (products as any[]).filter((p: any) => {
        if (category && p.categoryId !== Number(category)) return false;
        if (minSpiciness >= 0 && p.spiciness !== minSpiciness) return false;
        if (nuts && !p.nuts) return false;
        if (vegetarian && !p.vegeterian) return false;
        return true;
      })
    )
  );

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe((products: any[]) => {
      this.allProducts$.next(products);
    });
    this.productService.getCategories().subscribe((cats: any[]) => {
      this.categories = cats;
    });
  }

  onCategoryChange(val: string) { this.selectedCategory$.next(val); }
  onSpicinessChange(val: number) { this.minSpiciness$.next(Number(val)); }
  onNutsChange(val: boolean) { this.hasNuts$.next(val); }
  onVegetarianChange(val: boolean) { this.isVegetarian$.next(val); }
}