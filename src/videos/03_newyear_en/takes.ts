import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {tower: [[0,3.6,2],[2.2,3.6,1.4]], ship: [[16,3.2,9.5],[3.4,3.2,1.4]], buildball: [[-11.5,2,5],[1.2,1.2,1.2]]};
export const TAKES: Take[] = [
  {name: 'hook', why: 'hook', keys: [K(R.hook, 'youngman', 'EWS', -8, 10, 52, {push: 1.05, sy: 0.38}), K(R.hook + 2.4, 'youngman', 'WS', 12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'ochs', why: 'ochs', keys: [K(R.ochs, 'man', 'WS', 12, 6, 42, {push: 1.08}), K(R.ochs + 2.4, 'man', 'WS', -12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'fireworks', why: 'fireworks', keys: [K(R.fireworks, 'man', 'EWS', -8, 10, 52, {push: 1.05, sy: 0.38}), K(R.fireworks + 2.4, 'man', 'WS', 12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'ash', why: 'ash', keys: [K(R.ash, 'youngman', 'WS', 12, 6, 42, {push: 1.08}), K(R.ash + 2.4, 'youngman', 'WS', -12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'ban', why: 'ban', keys: [K(R.ban, 'cop', 'WS', -12, 6, 42, {push: 1.08}), K(R.ban + 2.4, 'cop', 'WS', 12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'laugh', why: 'laugh', keys: [K(R.laugh, 'youngman', 'WS', 12, 6, 42, {push: 1.08}), K(R.laugh + 2.4, 'youngman', 'WS', -12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'sailors', why: 'sailors', keys: [K(R.sailors, 'rancher', 'EWS', -8, 10, 52, {push: 1.05, sy: 0.38}), K(R.sailors + 2.4, 'rancher', 'WS', 12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'lost', why: 'lost', keys: [K(R.lost, 'rancher', 'WS', 12, 6, 42, {push: 1.08}), K(R.lost + 2.4, 'rancher', 'WS', -12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'build', why: 'build', keys: [K(R.build, 'youngman', 'WS', -12, 6, 42, {push: 1.08}), K(R.build + 2.4, 'youngman', 'WS', 12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'drop', why: 'drop', keys: [K(R.drop, 'man', 'EWS', 8, 10, 52, {push: 1.05, sy: 0.38}), K(R.drop + 2.4, 'man', 'WS', -12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'never', why: 'never', keys: [K(R.never, 'youngman', 'EWS', -8, 10, 52, {push: 1.05, sy: 0.38}), K(R.never + 2.4, 'youngman', 'WS', 12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'today', why: 'today', keys: [K(R.today, 'youngwoman', 'EWS', 8, 10, 52, {push: 1.05, sy: 0.38}), K(R.today + 2.4, 'youngwoman', 'WS', -12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
  {name: 'ending', why: 'ending', keys: [K(R.ending, 'youngman', 'EWS', -8, 10, 52, {push: 1.05, sy: 0.38}), K(R.ending + 2.4, 'youngman', 'WS', 12, 6, 46, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.05})] },
];
export const KICKS: Kick[] = []; export const WHIPS: Whip[] = []; export const FLASHES: Flash[] = [];
