import { Component, inject } from '@angular/core';
import { EquiposStoreService } from '../../services/equipos-store.service';
import { PrestamosStoreService } from '../../services/prestamos-store.service';

// Funcionalidad adicional (Parte 6): dashboard de estadisticas en vivo,
// calculado con signals computed a partir de los equipos y prestamos ya
// cargados en los stores, sin llamadas extra al backend.
@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly equiposStore = inject(EquiposStoreService);
  protected readonly prestamosStore = inject(PrestamosStoreService);
}
