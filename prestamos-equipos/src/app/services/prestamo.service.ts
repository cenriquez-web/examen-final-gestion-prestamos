import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { NuevoPrestamo, Prestamo } from '../models/prestamo.model';

@Injectable({ providedIn: 'root' })
export class PrestamoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/prestamos`;

  getAll(): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(this.baseUrl);
  }

  registrar(prestamo: NuevoPrestamo): Observable<Prestamo> {
    return this.http.post<Prestamo>(this.baseUrl, prestamo);
  }

  eliminar(id: number): Observable<{ id: number; eliminado: boolean }> {
    return this.http.delete<{ id: number; eliminado: boolean }>(`${this.baseUrl}/${id}`);
  }
}
