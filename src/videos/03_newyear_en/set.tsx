import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town} from '../../engine/kits/downtown/town';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'newyear/voice-en.mp3', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const tex = (txt: string, bg: string, fg: string, w = 512, h = 128) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0,0,w,h);
  g.fillStyle = fg; g.font = `900 ${Math.min(72, w / Math.max(4, txt.length) * 1.55)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, w/2, h/2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const Sign: React.FC<{txt: string; pos: [number,number,number]; size: [number,number]; bg?: string; fg?: string}> = ({txt,pos,size,bg='#1b1430',fg='#ffe9a8'}) => {
  const t = useMemo(() => tex(txt,bg,fg), [txt,bg,fg]);
  return <mesh position={pos}><planeGeometry args={size} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>;
};
const Ball: React.FC<{pos: [number,number,number]; r: number; crystal: number; dark: number}> = ({pos,r,crystal,dark}) => (
  <group position={pos}>
    <mesh castShadow><sphereGeometry args={[r, 28, 20]} /><meshStandardMaterial color={dark ? '#333344' : crystal ? '#bfe8ff' : '#ffd76a'} emissive={dark ? '#000000' : crystal ? '#4db8ff' : '#ff9d00'} emissiveIntensity={dark ? 0 : 1.6} roughness={0.25} metalness={0.15} /></mesh>
    {Array.from({length: 26}).map((_,i) => { const a = i * 2.399, y = -0.85 + (i % 9) * 0.21, rr = Math.sqrt(Math.max(0.05, 1 - y*y)) * r;
      return <mesh key={i} position={[Math.cos(a)*rr, y*r, Math.sin(a)*rr]}><sphereGeometry args={[r*0.11, 8, 8]} /><meshBasicMaterial color={dark ? '#555566' : '#fff6c9'} toneMapped={false} /></mesh>; })}
    <pointLight intensity={dark ? 0 : 26} distance={13} color={crystal ? '#9fdcff' : '#ffcf7a'} />
  </group>
);
const Fireworks: React.FC<{f: number; k: number}> = ({f,k}) => {
  if (k <= 0) return null;
  const bursts = [[-3.6,5.9,3.6,'#ff5a7a'],[0,6.7,3.4,'#ffd166'],[3.6,6.1,3.6,'#6ee7ff'],[-1.8,7.2,3.2,'#b8ff7a'],[2.1,7.4,3.2,'#ff9dff']];
  return <>{bursts.map(([x,y,z,col]: any, bi) => {
    const ph = ((f + bi * 17) % 42) / 42, rad = 0.25 + ph * 1.9, op = (1 - ph) * k;
    return <group key={bi} position={[x,y,z]}>{Array.from({length: 18}).map((_,i) => { const a = i / 18 * Math.PI * 2;
      return <mesh key={i} position={[Math.cos(a)*rad, Math.sin(a)*rad, 0]}><sphereGeometry args={[0.075,6,6]} /><meshBasicMaterial color={col} transparent opacity={op} toneMapped={false} /></mesh>; })}</group>;
  })}</>;
};
const Ash: React.FC<{f: number; k: number}> = ({f,k}) => k <= 0 ? null : <>{Array.from({length: 70}).map((_,i) => {
  const x = -4 + ((i * 37) % 80) / 10, y = 7.5 - (((f * (0.05 + (i%5)*0.012)) + i * 0.73) % 8.6), z = 5.4 + (i % 4) * 0.5;
  return <mesh key={i} position={[x,y,z]}><sphereGeometry args={[0.045 + (i%3)*0.02,6,6]} /><meshBasicMaterial color="#ffb36b" transparent opacity={0.85*k} toneMapped={false} /></mesh>;
})}</>;
export const SetBefore: React.FC<P> = ({f, st, tod}) => {
  const fx = st.fx, ballY = 4.95 - fx.ball * 1.55;
  return (<>
    <Town tod={tod} />
    {/* Times tower */}
    <group position={[0,0,1.6]}>
      <mesh position={[0,3.4,0]} castShadow receiveShadow><boxGeometry args={[4.4,6.8,2.6]} /><meshStandardMaterial color="#4a3a5e" roughness={0.8} /></mesh>
      <mesh position={[0,7.05,0]}><boxGeometry args={[3.2,0.5,2.2]} /><meshStandardMaterial color="#2c2140" /></mesh>
      <mesh position={[0,8.6,0]}><cylinderGeometry args={[0.055,0.055,2.8,8]} /><meshStandardMaterial color="#d9d9e6" /></mesh>
      {Array.from({length: 24}).map((_,i) => <mesh key={i} position={[-1.65 + (i%4)*1.1, 0.95 + Math.floor(i/4)*1.08, 1.34]}><planeGeometry args={[0.62,0.72]} /><meshBasicMaterial color={fx.dark ? '#222233' : (i%3 ? '#ffe6a3' : '#bfe8ff')} toneMapped={false} /></mesh>)}
    </group>
    <Sign txt={fx.sign} pos={[0,6.25,3.0]} size={[4.1,0.85]} />
    {fx.year && <Sign txt={fx.year} pos={[0,5.15,3.02]} size={[2.5,1.0]} bg="#120d24" fg="#fff3a6" />}
    {fx.ban > 0 && <Sign txt="BANNED" pos={[0,3.7,3.05]} size={[3.4*fx.ban,1.0]} bg="#b91c1c" fg="#ffffff" />}
    <Ball pos={[0,ballY,3.4]} r={fx.crystal ? 1.05 : 0.88} crystal={fx.crystal} dark={fx.dark} />
    <mesh position={[0,(ballY+8.2)/2,3.4]}><cylinderGeometry args={[0.025,0.025,Math.max(0.1,8.2-ballY),6]} /><meshBasicMaterial color="#eeeeee" /></mesh>
    <Fireworks f={f} k={fx.fireworks} />
    <Ash f={f} k={fx.ash} />
    {/* ship / port at x=16 */}
    <group position={[16,0,5.2]}>
      <mesh position={[0,-0.08,2.6]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[15,7]} /><meshStandardMaterial color="#1d5f7a" roughness={0.35} /></mesh>
      <mesh position={[0,0.85,0]} castShadow><boxGeometry args={[6.4,1.3,1.9]} /><meshStandardMaterial color="#6b3a2a" /></mesh>
      <mesh position={[3.7,0.85,0]} rotation={[0,0,0.5]}><boxGeometry args={[1.7,1.15,1.8]} /><meshStandardMaterial color="#7a4632" /></mesh>
      <mesh position={[-1.4,3.6,0]}><cylinderGeometry args={[0.09,0.11,6.2,8]} /><meshStandardMaterial color="#4a2f22" /></mesh>
      <mesh position={[0.9,2.1,0]}><boxGeometry args={[2.2,1.5,1.5]} /><meshStandardMaterial color="#f2e3c0" /></mesh>
    </group>
    {fx.ship > 0 && <Ball pos={[14.6, ballY - 0.6, 5.2]} r={0.8} crystal={0} dark={0} />}
    <Ball pos={[-11.5, 2.0 + fx.build*0.15, 5]} r={0.95} crystal={0} dark={0} />
    <mesh position={[-11.5,0.55,5]} castShadow><boxGeometry args={[2.7,1.1,1.5]} /><meshStandardMaterial color="#7a5230" /></mesh>
    <Sign txt="1907" pos={[-11.5,3.7,5.2]} size={[2.0,0.75]} />
  </>);
};
export const SetAfter: React.FC<P> = () => null;
