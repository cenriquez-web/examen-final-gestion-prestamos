import { Component, inject } from '@angular/core';
import { EquiposStoreService } from '../../services/equipos-store.service';
import { PrestamosStoreService } from '../../services/prestamos-store.service';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  protected readonly equiposStore = inject(EquiposStoreService);
  protected readonly prestamosStore = inject(PrestamosStoreService);
}
