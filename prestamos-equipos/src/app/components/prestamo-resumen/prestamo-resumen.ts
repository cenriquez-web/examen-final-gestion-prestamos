import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PrestamosStoreService } from '../../services/prestamos-store.service';

// Resumen del ultimo prestamo registrado: se actualiza de inmediato porque
// PrestamosStoreService.registrar() setea el signal "ultimoRegistrado" con la
// respuesta del POST, sin esperar a que termine el recargo del listado completo.
@Component({
  selector: 'app-prestamo-resumen',
  imports: [DatePipe],
  templateUrl: './prestamo-resumen.html',
  styleUrl: './prestamo-resumen.css',
})
export class PrestamoResumen {
  protected readonly store = inject(PrestamosStoreService);
}
