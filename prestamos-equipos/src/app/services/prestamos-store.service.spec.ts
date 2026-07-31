import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PrestamosStoreService } from './prestamos-store.service';
import { EquiposStoreService } from './equipos-store.service';
import { environment } from '../../environments/environment';
import { Prestamo } from '../models/prestamo.model';

const PRESTAMOS: Prestamo[] = [
  {
    id: 1,
    equipo_codigo: 'EQ-002',
    equipo_nombre: 'Router Cisco 2911',
    equipo_laboratorio: 'Laboratorio de Redes',
    solicitante: 'Cristina Belén Enríquez Sánchez',
    fecha_prestamo: '2026-07-28T09:00:00.000Z',
    fecha_devolucion_estimada: '2026-08-04',
    estado: 'Activo',
    observaciones: null,
  },
];

describe('PrestamosStoreService', () => {
  let store: PrestamosStoreService;
  let equiposStore: EquiposStoreService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(PrestamosStoreService);
    equiposStore = TestBed.inject(EquiposStoreService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('carga el listado de prestamos desde la API', () => {
    store.cargar();
    const req = httpMock.expectOne(`${environment.apiUrl}/prestamos`);
    req.flush(PRESTAMOS);

    expect(store.prestamos()).toEqual(PRESTAMOS);
    expect(store.activos().length).toBe(1);
  });

  it('al registrar un prestamo, recarga prestamos y equipos para sincronizar las vistas', () => {
    store.registrar({ equipoCodigo: 'EQ-002', solicitante: 'Cristina Belén Enríquez Sánchez', fechaDevolucionEstimada: '2026-08-04' }, () => {});

    const postReq = httpMock.expectOne(`${environment.apiUrl}/prestamos`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush(PRESTAMOS[0]);

    httpMock.expectOne(`${environment.apiUrl}/prestamos`).flush(PRESTAMOS);
    httpMock.expectOne(`${environment.apiUrl}/equipos`).flush([]);

    expect(store.ultimoRegistrado()).toEqual(PRESTAMOS[0]);
  });

  it('al eliminar un prestamo, recarga prestamos y equipos', () => {
    let ok: boolean | undefined;
    store.eliminar(1, (resultado) => (ok = resultado));

    const delReq = httpMock.expectOne(`${environment.apiUrl}/prestamos/1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush({ id: 1, eliminado: true });

    httpMock.expectOne(`${environment.apiUrl}/prestamos`).flush([]);
    httpMock.expectOne(`${environment.apiUrl}/equipos`).flush([]);

    expect(ok).toBe(true);
  });
});
