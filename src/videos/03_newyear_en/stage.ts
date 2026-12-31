import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Fx = {ball: number; ballGlow: number; fireworks: number; ash: number; ban: number; ship: number; build: number; year: string; crystal: number; dark: number; sign: string};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const crowdWho = ['woman','shopper','kid','shopper2','grandma','cop'] as const;
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, u = Math.min(1, s.t), P: PersonP[] = [];
  const fx: Fx = {ball: 0, ballGlow: 1, fireworks: 0, ash: 0, ban: 0, ship: 0, build: 0, year: '', crystal: 0, dark: 0, sign: 'TIMES SQUARE'};
  const crowd = (cx: number, act: any, expr: any, z = 7.0) => crowdWho.forEach((who, i) => {
    const off = [-2.5,-1.65,-0.85,0.85,1.65,2.5][i]; P.push({who: who as any, p: [cx + off, 0, z + (i % 2) * 0.55], act, expr, gaze: [cx, 6, 2]});
  });
  const hero = (who: string, p: V3, list: any, gaze: any = 'cam') => P.push({who: who as any, p, ...seq(lf, list), gaze});
  switch (s.name) {
    case 'hook': fx.ball = u; fx.year = u > 0.75 ? '?' : ''; crowd(0, 'cheer', 'grin'); hero('youngman', [0, 0, 8.7], [[0,'present','proud'],[70,'shrug','surprised']]); break;
    case 'ochs': fx.sign = 'TIMES SQUARE'; fx.ball = 0; hero('man', [-1.2, 0, 8.7], [[0,'present','proud'],[60,'point','grin']], [0,5,2]); crowd(1.6, 'idle', 'happy'); break;
    case 'fireworks': fx.fireworks = 1; crowd(0, 'cheer', 'grin'); hero('man', [0, 0, 8.7], [[0,'cheer','grin']]); break;
    case 'ash': fx.fireworks = 0.4; fx.ash = 1; crowd(0, 'idle', 'worried'); hero('youngman', [0, 0, 8.7], [[0,'shrug','worried']]); break;
    case 'ban': fx.ban = Math.min(1, u * 3); fx.sign = 'NO FIREWORKS'; crowd(0, 'slump', 'sad'); hero('cop', [0, 0, 8.7], [[0,'cross','smug'],[40,'point','smug']]); break;
    case 'laugh': fx.ball = 0.15; fx.year = '?'; crowd(0, 'bounce', 'grin'); hero('youngman', [0, 0, 8.7], [[0,'shrug','surprised']]); break;
    case 'sailors': fx.ship = 1; fx.ball = u; hero('rancher', [13.2, 0, 8.6], [[0,'present','proud'],[70,'point','happy']], [16,5,9]); crowd(17.9, 'idle', 'happy', 8.2); break;
    case 'lost': fx.ship = 1; fx.ball = 1; hero('rancher', [14.6, 0, 8.6], [[0,'think','worried'],[60,'shrug','shock']]); crowd(18.2, 'idle', 'worried', 8.4); break;
    case 'build': fx.build = u; fx.ball = 0.55; hero('youngman', [-13.6, 0, 8.6], [[0,'present','happy'],[70,'proud','grin']], [-11.5,2.2,5]); crowd(-16.5, 'idle', 'happy', 8.0); break;
    case 'drop': fx.ball = u; fx.year = u > 0.72 ? '1908' : ''; fx.fireworks = u > 0.72 ? 0.8 : 0; crowd(0, 'cheer', 'grin'); hero('man', [0, 0, 8.7], [[0,'present','proud'],[150,'cheer','grin']]); break;
    case 'never': fx.ball = (u * 2) % 1; fx.dark = (u > 0.55 && u < 0.75) ? 1 : 0; fx.year = u < 0.5 ? '1909' : (fx.dark ? '' : '1944'); crowd(0, 'cheer', 'happy'); hero('youngman', [0, 0, 8.7], [[0,'wave','happy'],[90,'cheer','grin']]); break;
    case 'today': fx.ball = u; fx.crystal = 1; fx.year = '2027'; crowd(0, 'cheer', 'grin'); hero('youngwoman', [0, 0, 8.7], [[0,'present','proud'],[60,'cheer','grin']]); break;
    case 'ending': fx.ball = 0.85; fx.crystal = 1; fx.fireworks = 0.6; fx.year = '2027'; crowd(0, 'cheer', 'grin'); hero('youngman', [0, 0, 8.7], [[0,'present','happy'],[80,'wave','grin']]); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 23.9, nStoryCars: 0, fx};
}
