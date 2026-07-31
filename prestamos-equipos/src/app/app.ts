import { Component, OnInit, inject } from '@angular/core';
import { Header } from './components/header/header';
import { Footer } from './components/footer/footer';
import { OfflineBanner } from './components/offline-banner/offline-banner';
import { Dashboard } from './components/dashboard/dashboard';
import { EquipoList } from './components/equipo-list/equipo-list';
import { PrestamoForm } from './components/prestamo-form/prestamo-form';
import { PrestamoResumen } from './components/prestamo-resumen/prestamo-resumen';
import { PrestamosList } from './components/prestamos-list/prestamos-list';
import { EquiposStoreService } from './services/equipos-store.service';
import { PrestamosStoreService } from './services/prestamos-store.service';

@Component({
  selector: 'app-root',
  imports: [Header, Footer, OfflineBanner, Dashboard, EquipoList, PrestamoForm, PrestamoResumen, PrestamosList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly equiposStore = inject(EquiposStoreService);
  private readonly prestamosStore = inject(PrestamosStoreService);

  ngOnInit(): void {
    this.equiposStore.cargar();
    this.prestamosStore.cargar();
  }
}
