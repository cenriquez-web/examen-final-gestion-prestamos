import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PrestamosStoreService } from '../../services/prestamos-store.service';
import { Prestamo } from '../../models/prestamo.model';

@Component({
  selector: 'app-prestamos-list',
  imports: [DatePipe],
  templateUrl: './prestamos-list.html',
  styleUrl: './prestamos-list.css',
})
export class PrestamosList {
  protected readonly store = inject(PrestamosStoreService);
  protected mensaje = '';
  protected readonly eliminando = signal<number | null>(null);

  eliminar(prestamo: Prestamo): void {
    this.eliminando.set(prestamo.id);
    this.store.eliminar(prestamo.id, (ok, texto) => {
      this.eliminando.set(null);
      this.mensaje = ok
        ? `Prestamo de ${prestamo.equipo_codigo} eliminado. El equipo vuelve a estar Disponible.`
        : (texto ?? 'Error al eliminar el prestamo.');
    });
  }
}
