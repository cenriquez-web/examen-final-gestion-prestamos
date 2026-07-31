import { Injectable, computed, inject, signal } from '@angular/core';
import { NuevoPrestamo, Prestamo } from '../models/prestamo.model';
import { PrestamoService } from './prestamo.service';
import { EquiposStoreService } from './equipos-store.service';

const CACHE_KEY = 'gestion_prestamos_prestamos_cache';

interface CachePayload {
  prestamos: Prestamo[];
  guardadoEn: string;
}

// Store central de prestamos: consume la API via PrestamoService y cae a la ultima
// copia en localStorage sin conexion. Cada registro/eliminacion vuelve a cargar
// tambien el store de equipos, para que el estado ("Prestado"/"Disponible") quede
// sincronizado de inmediato en todas las vistas sin recargar la pagina.
@Injectable({ providedIn: 'root' })
export class PrestamosStoreService {
  private readonly prestamoService = inject(PrestamoService);
  private readonly equiposStore = inject(EquiposStoreService);

  private readonly _prestamos = signal<Prestamo[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _usandoCache = signal(false);
  private readonly _ultimoRegistrado = signal<Prestamo | null>(null);

  readonly prestamos = this._prestamos.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly usandoCache = this._usandoCache.asReadonly();
  readonly ultimoRegistrado = this._ultimoRegistrado.asReadonly();

  readonly activos = computed(() => this._prestamos().filter((p) => p.estado === 'Activo'));
  readonly total = computed(() => this._prestamos().length);

  cargar(): void {
    this._loading.set(true);
    this._error.set(null);

    this.prestamoService.getAll().subscribe({
      next: (prestamos) => {
        this._prestamos.set(prestamos);
        this._usandoCache.set(false);
        this._loading.set(false);
        this.guardarEnCache(prestamos);
      },
      error: () => {
        this._loading.set(false);
        const cache = this.leerCache();
        if (cache) {
          this._prestamos.set(cache.prestamos);
          this._usandoCache.set(true);
          this._error.set('Sin conexion con el servidor: mostrando los ultimos prestamos consultados.');
        } else {
          this._error.set('Sin conexion con el servidor y no hay prestamos guardados localmente todavia.');
        }
      },
    });
  }

  registrar(nuevoPrestamo: NuevoPrestamo, onDone: (ok: boolean, mensaje?: string) => void): void {
    this.prestamoService.registrar(nuevoPrestamo).subscribe({
      next: (prestamo) => {
        this._ultimoRegistrado.set(prestamo);
        onDone(true);
        this.cargar();
        this.equiposStore.cargar();
        this.equiposStore.limpiarSeleccion();
      },
      error: (err) => onDone(false, err?.error?.error ?? 'No se pudo registrar el prestamo'),
    });
  }

  eliminar(id: number, onDone: (ok: boolean, mensaje?: string) => void): void {
    this.prestamoService.eliminar(id).subscribe({
      next: () => {
        onDone(true);
        this.cargar();
        this.equiposStore.cargar();
      },
      error: (err) => onDone(false, err?.error?.error ?? 'No se pudo eliminar el prestamo'),
    });
  }

  private guardarEnCache(prestamos: Prestamo[]): void {
    const payload: CachePayload = { prestamos, guardadoEn: new Date().toISOString() };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  }

  private leerCache(): CachePayload | null {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CachePayload;
    } catch {
      return null;
    }
  }
}
