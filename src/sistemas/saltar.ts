import { iniciarOrquestador } from './Orquestador';
import { SaveManager } from './SaveManager';

/** Escenas que necesitan el HUD de Phaser; las vistas 3D lo duermen ellas mismas. */
const CON_HUD = new Set(['Island', 'Detail', 'TravelMap']);

/** Salta a cualquier escena desde donde se esté: el selector de lugares y el menú de desarrollo. */
export function irA(escena: string, datos: object): void {
  const game = window.game;
  // Mientras se cargan los recursos no hay adónde saltar.
  if (game.scene.isActive('Boot') || game.scene.isActive('Preload')) return;
  // Desde la portada aún no hay partida ni orquestador.
  if (!game.registry.get('partida')) {
    game.registry.set('partida', SaveManager.cargar() ?? SaveManager.nueva());
    iniciarOrquestador(game);
  }
  for (const s of game.scene.getScenes(true)) if (s.scene.key !== 'UI') game.scene.stop(s.scene.key);
  if (CON_HUD.has(escena)) {
    if (game.scene.isSleeping('UI')) game.scene.wake('UI');
    else if (!game.scene.isActive('UI')) game.scene.run('UI');
  }
  // Si se salta antes de la portada, la pantalla de carga ya no pinta nada.
  document.getElementById('carga')?.remove();
  game.scene.start(escena, datos);
}
