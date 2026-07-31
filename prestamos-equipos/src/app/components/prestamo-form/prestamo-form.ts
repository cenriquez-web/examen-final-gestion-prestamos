import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EquiposStoreService } from '../../services/equipos-store.service';
import { PrestamosStoreService } from '../../services/prestamos-store.service';
import { claseEstado } from '../../models/equipo.model';

@Component({
  selector: 'app-prestamo-form',
  imports: [FormsModule],
  templateUrl: './prestamo-form.html',
  styleUrl: './prestamo-form.css',
})
export class PrestamoForm {
  protected readonly equiposStore = inject(EquiposStoreService);
  private readonly prestamosStore = inject(PrestamosStoreService);

  protected solicitante = '';
  protected fechaDevolucionEstimada = '';
  protected observaciones = '';
  protected readonly guardando = signal(false);
  protected readonly mensaje = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  claseEstado = claseEstado;

  cancelarSeleccion(): void {
    this.equiposStore.limpiarSeleccion();
  }

  registrar(): void {
    const equipo = this.equiposStore.seleccionado();
    if (!equipo || !this.solicitante.trim() || !this.fechaDevolucionEstimada) return;

    this.guardando.set(true);
    this.mensaje.set(null);
    this.prestamosStore.registrar(
      {
        equipoCodigo: equipo.codigo,
        solicitante: this.solicitante.trim(),
        fechaDevolucionEstimada: this.fechaDevolucionEstimada,
        observaciones: this.observaciones.trim() || undefined,
      },
      (ok, texto) => {
        this.guardando.set(false);
        if (ok) {
          this.mensaje.set({ tipo: 'ok', texto: `Prestamo registrado correctamente para ${equipo.codigo}.` });
          this.solicitante = '';
          this.fechaDevolucionEstimada = '';
          this.observaciones = '';
        } else {
          this.mensaje.set({ tipo: 'error', texto: texto ?? 'No se pudo registrar el prestamo.' });
        }
      }
    );
  }
}
