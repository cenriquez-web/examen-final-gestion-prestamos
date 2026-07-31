export type EstadoEquipo = 'Disponible' | 'Prestado' | 'Mantenimiento' | 'Baja';

export const ESTADOS_EQUIPO: EstadoEquipo[] = ['Disponible', 'Prestado', 'Mantenimiento', 'Baja'];

export interface Equipo {
  codigo: string;
  nombre: string;
  categoria: string;
  laboratorio: string;
  estado: EstadoEquipo;
  responsable: string;
}

export function claseEstado(estado: EstadoEquipo): string {
  const mapa: Record<EstadoEquipo, string> = {
    Disponible: 'text-bg-success',
    Prestado: 'text-bg-primary',
    Mantenimiento: 'text-bg-warning',
    Baja: 'text-bg-danger',
  };
  return `badge ${mapa[estado]}`;
}
