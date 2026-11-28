import tenerife from '../public/assets/maps/islas/tenerife.tmj?raw';
import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const LUGAR = 'canadas';
const pisa = (x: number, z: number) => transitable(x, z, LUGAR);
const alto = (x: number, z: number) => alturaPaseo(x, z, LUGAR);

describe('Las Cañadas del Teide', () => {
  it('se pisan el mirador, los senderos y la explanada, no los roques ni los edificios', () => {
    expect(pisa(-2.5, -2)).toBe(true); // La Ruleta
    expect(pisa(4.5, -15)).toBe(true); // sendero del este
    expect(pisa(-12.5, -14)).toBe(true); // sendero del oeste
    expect(pisa(-20, 7)).toBe(true); // mirador del Llano de Ucanca
    expect(pisa(24, 8)).toBe(true); // explanada del Parador
    expect(pisa(0.8, -12.5)).toBe(false); // Roque Cinchado
    expect(pisa(-18, -14)).toBe(false); // La Catedral
    expect(pisa(25, 1.5)).toBe(false); // Parador
    expect(pisa(16.5, 7.5)).toBe(false); // ermita
    expect(pisa(-40, 20)).toBe(false); // el llano, fuera del mirador
  });

  it('el sendero baja al llano sin escalones', () => {
    expect(alto(-20, 7)).toBeLessThan(alto(0, 0) - 2);
    for (const [x, z] of [
      [-4, 3], // La Ruleta y los escalones
      [-8, 4.5], // escalones y mirador del llano
      [-12.5, 4], // sendero del oeste y mirador
      [-12.5, -30], // sendero del oeste y recodo norte
      [4.5, -30], // recodo y sendero del este
      [4.5, -3], // sendero del este y La Ruleta
      [14, 1], // aparcamiento y explanada
    ])
      expect(Math.abs(alto(x - 0.01, z - 0.01) - alto(x + 0.01, z + 0.01))).toBeLessThan(0.1);
  });

  it('se llega desde La Ruleta a cada rincón', () => {
    for (const r of PUEBLOS[LUGAR].rincones) expect(rutaPuerto(inicio(LUGAR), r, LUGAR).at(-1)).toEqual(r);
  });

  it('tiene su entrada en el mapa de Tenerife, aparte del Teide y dentro de la isla', () => {
    const mapa = JSON.parse(tenerife);
    const pois = mapa.layers.find((l: { name: string }) => l.name === 'pois').objects;
    const canadas = pois.find((p: { name: string }) => p.name === LUGAR);
    expect(canadas).toMatchObject({ id: 12, type: 'entrada' });
    expect(mapa.nextobjectid).toBeGreaterThan(12);
    for (const otro of pois.filter((p: { name: string; type: string }) => p.name !== LUGAR && p.type !== 'spawn'))
      expect(Math.hypot(canadas.x - otro.x, canadas.y - otro.y), otro.name).toBeGreaterThan(96);
    const costa: { x: number; y: number }[] = mapa.layers.find((l: { name: string }) => l.name === 'colisiones').objects[0].polygon;
    let dentro = false;
    for (let i = 0, j = costa.length - 1; i < costa.length; j = i++) {
      const a = costa[i],
        b = costa[j];
      if (a.y > canadas.y !== b.y > canadas.y && canadas.x < ((b.x - a.x) * (canadas.y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
    }
    expect(dentro).toBe(true);
  });
});
