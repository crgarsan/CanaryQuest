export interface ContextoReto<T> {
  cuerpo: HTMLElement;
  estado: T | undefined;
  practica: boolean;
  enEspigon?: boolean;
  irAlEspigon?(): void;
  guardar(estado: T): void;
  completar(estado?: T): void;
  cerrar(): void;
  navegar(destino: 'agaete' | 'las-canteras' | 'isleta'): void;
}
