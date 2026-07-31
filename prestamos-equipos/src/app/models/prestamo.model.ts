export type EstadoPrestamo = 'Activo' | 'Devuelto';

export interface Prestamo {
  id: number;
  equipo_codigo: string;
  equipo_nombre?: string;
  equipo_laboratorio?: string;
  solicitante: string;
  fecha_prestamo: string;
  fecha_devolucion_estimada: string;
  estado: EstadoPrestamo;
  observaciones: string | null;
}

export interface NuevoPrestamo {
  equipoCodigo: string;
  solicitante: string;
  fechaDevolucionEstimada: string;
  observaciones?: string;
}
