import '@fontsource/archivo-black/400.css';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, delayRender, continueRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer} from '@react-three/postprocessing';
import {BlendFunction, BloomEffect} from 'postprocessing';
import * as THREE from 'three';
import {Character} from '../engine/chars/rig';
import {WORDS} from '../videos/03_newyear_en/timeline';

export const SAMPLE_FRAMES = 300;
const FPS = 30;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lp = (a: number, b: number, k: number) => a + (b - a) * k;
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type V3 = [number, number, number];

// ---------- camera ----------
const CamRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = 55; c.near = 0.1; c.far = 200; c.layers.enable(3);
  let p: V3, l: V3;
  if (t < 3.5) { const k = sm(t / 3.5); p = [lp(0.5, -2.0, k), lp(1.7, 2.5, k), lp(15.5, 12, k)]; l = [0, lp(4.4, 5.4, k), -10]; }
  else if (t < 7) { const k = sm((t - 3.5) / 3.5); p = [lp(-2.5, 2.5, k), lp(1.1, 1.9, k), lp(12.5, 11, k)]; l = [lp(-1, 1, k), 6.2, -10]; }
  else { const k = sm((t - 7) / 3); p = [lp(-4.5, 2.5, k), lp(2.3, 3.0, k), lp(16, 14.5, k)]; l = [lp(-0.5, 1, k), 3.6, -6]; }
  c.position.set(...p); c.lookAt(...l); c.updateProjectionMatrix();
  (window as any).__camPos = new THREE.Vector3(...p);
  return null;
};
const camVec = () => ((window as any).__camPos as THREE.Vector3) || new THREE.Vector3(0, 3, 14);

// ---------- shared bits ----------
const Stars: React.FC<{n?: number; seed?: number}> = ({n = 260, seed = 1}) => {
  const pos = useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = (rnd(seed * 100 + i) - 0.5) * 90; a[i * 3 + 1] = 9 + rnd(seed * 200 + i) * 30; a[i * 3 + 2] = -25 - rnd(seed * 300 + i) * 25; }
    return a;
  }, [n, seed]);
  return (<points><bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
    <pointsMaterial size={0.14} color="#cfe0ff" transparent opacity={0.9} sizeAttenuation /></points>);
};

const Building: React.FC<{p: V3; w: number; h: number; d: number; col: string; seed: number; sign?: string}> =
({p, w, h, d, col, seed, sign}) => {
  const wins = useMemo(() => {
    const out: {x: number; y: number; c: string}[] = [];
    const cols = Math.max(2, Math.floor(w / 0.9)), rows = Math.max(3, Math.floor(h / 1.15));
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const r = rnd(seed * 1000 + i * 37 + j * 91);
      if (r < 0.28) continue;
      out.push({x: -w / 2 + (i + 0.5) * (w / cols), y: 0.9 + j * ((h - 1.4) / rows),
        c: r > 0.82 ? '#9fd8ff' : r > 0.6 ? '#ffd98a' : '#fff3c4'});
    }
    return out;
  }, [w, h, seed]);
  return (<group position={p}>
    <mesh castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={col} roughness={0.85} /></mesh>
    <mesh position={[0, h / 2 + 0.18, 0]}><boxGeometry args={[w + 0.25, 0.36, d + 0.25]} /><meshStandardMaterial color="#1c1f2e" roughness={0.9} /></mesh>
    {wins.map((wn, i) => (<mesh key={i} position={[wn.x, -h / 2 + wn.y, d / 2 + 0.03]}>
      <planeGeometry args={[0.42, 0.58]} /><meshBasicMaterial color={wn.c} /></mesh>))}
    {sign && (<mesh position={[0, h / 2 - 1.5, d / 2 + 0.09]}><planeGeometry args={[w * 0.86, 1.15]} />
      <meshBasicMaterial color={sign} /></mesh>)}
    {sign && (<mesh position={[0, h / 2 - 1.5, d / 2 + 0.12]}><planeGeometry args={[w * 0.62, 0.34]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.92} /></mesh>)}
  </group>);
};

const Car: React.FC<{p: V3; col: string; ry?: number}> = ({p, col, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh castShadow position={[0, 0.48, 0]}><boxGeometry args={[1.75, 0.62, 4.1]} />
      <meshStandardMaterial color={col} roughness={0.35} metalness={0.45} /></mesh>
    <mesh castShadow position={[0, 1.02, -0.15]}><boxGeometry args={[1.55, 0.55, 2.1]} />
      <meshStandardMaterial color={col} roughness={0.35} metalness={0.45} /></mesh>
    <mesh position={[0, 1.04, -0.15]}><boxGeometry args={[1.58, 0.42, 1.95]} />
      <meshStandardMaterial color="#10182e" roughness={0.12} metalness={0.7} /></mesh>
    <mesh position={[0, 0.62, 2.06]}><boxGeometry args={[1.5, 0.2, 0.06]} /><meshStandardMaterial color="#22242e" /></mesh>
    {[-0.62, 0.62].map((x) => (<mesh key={'h' + x} position={[x, 0.58, 2.09]}><circleGeometry args={[0.15, 20]} />
      <meshBasicMaterial color="#fff6c8" /></mesh>))}
    {[-0.62, 0.62].map((x) => (<mesh key={'t' + x} position={[x, 0.58, -2.06]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.12, 20]} />
      <meshBasicMaterial color="#ff3b30" /></mesh>))}
    {[-0.85, 0.85].map((x) => [1.35, -1.35].map((z) => (
      <group key={x + ',' + z} position={[x, 0.36, z]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow><cylinderGeometry args={[0.36, 0.36, 0.24, 24]} /><meshStandardMaterial color="#14151c" roughness={0.9} /></mesh>
        <mesh position={[0, x > 0 ? 0.13 : -0.13, 0]}><cylinderGeometry args={[0.17, 0.17, 0.02, 20]} />
          <meshStandardMaterial color="#c9ccd6" roughness={0.3} metalness={0.8} /></mesh>
      </group>)))}
    <pointLight position={[0, 0.6, 2.6]} intensity={3.2} distance={5} decay={1.8} color="#ffe9a8" />
  </group>
);

const Lamp: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <mesh castShadow position={[0, 2.1, 0]}><cylinderGeometry args={[0.06, 0.09, 4.2, 10]} />
      <meshStandardMaterial color="#23263a" roughness={0.6} metalness={0.5} /></mesh>
    <mesh position={[0, 4.3, 0]}><sphereGeometry args={[0.24, 18, 14]} /><meshBasicMaterial color="#ffdf9e" /></mesh>
    <pointLight position={[0, 4.3, 0]} intensity={9} distance={10} decay={1.7} color="#ffc978" />
  </group>
);

const Ball: React.FC<{p: V3; r?: number}> = ({p, r = 1.25}) => {
  const bulbs = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i < 90; i++) {
      const y = 1 - (i / 89) * 2, rad = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.39996;
      out.push([Math.cos(th) * rad * r * 1.01, y * r * 1.01, Math.sin(th) * rad * r * 1.01]);
    }
    return out;
  }, [r]);
  return (<group position={p}>
    <mesh><sphereGeometry args={[r, 36, 26]} />
      <meshStandardMaterial color="#ffb84d" emissive="#ff9a1f" emissiveIntensity={0.85} roughness={0.35} /></mesh>
    {bulbs.map((b, i) => (<mesh key={i} position={b}><sphereGeometry args={[0.11, 8, 8]} />
      <meshBasicMaterial color={i % 3 ? '#fff6cf' : '#ffe08a'} /></mesh>))}
    <pointLight intensity={60} distance={26} decay={1.6} color="#ffb84d" />
  </group>);
};

// ---------- scene 1: Times Square ----------
const Scene1: React.FC<{t: number; f: number}> = ({t, f}) => {
  const k = cl(t / 3.5);
  const ballY = lp(12.2, 9.8, sm(k));
  const crowd: any[] = [
    ['goldman', -2.3, 5.6, 'cheer', 'grin'], ['woman', -1.15, 6.3, 'point', 'happy'],
    ['youngman', 0.25, 5.5, 'cheer', 'happy'], ['youngwoman', 1.55, 6.4, 'wave', 'grin'],
    ['man', 2.6, 5.7, 'point', 'surprised'], ['kid', -0.55, 7.0, 'bounce', 'happy'],
    ['grandma', 2.5, 7.1, 'idle', 'happy'], ['shopper', -2.9, 7.0, 'wave', 'happy'],
  ];
  return (<group>
    <color attach="background" args={['#0b1030']} />
    <fog attach="fog" args={['#0b1030', 26, 70]} />
    <Stars seed={3} />
    <mesh position={[11, 17, -34]}><circleGeometry args={[1.7, 32]} /><meshBasicMaterial color="#f4f0dc" /></mesh>
    <ambientLight intensity={0.85} color="#8fa3e8" />
    <hemisphereLight args={['#5468b8', '#141024', 0.8]} />
    <directionalLight position={[8, 18, 8]} intensity={1.1} color="#b9c8ff" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16}
      shadow-camera-top={20} shadow-camera-bottom={-6} shadow-camera-far={60} shadow-bias={-0.0004} />
    {/* road + sidewalks */}
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]}>
      <planeGeometry args={[9, 46]} /><meshStandardMaterial color="#262a3d" roughness={0.95} /></mesh>
    {[-1, 1].map((s) => (<mesh key={s} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[s * 6.4, 0.06, -8]}>
      <planeGeometry args={[3.8, 46]} /><meshStandardMaterial color="#3a3f57" roughness={0.95} /></mesh>))}
    {Array.from({length: 12}, (_, i) => (<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 8 - i * 3.4]}>
      <planeGeometry args={[0.22, 1.7]} /><meshBasicMaterial color="#e8e4c8" /></mesh>))}
    {/* buildings both sides */}
    <Building p={[-8.6, 7, 2]} w={5.5} h={14} d={5} col="#454a6e" seed={11} sign="#ff2e88" />
    <Building p={[-9.2, 9, -7]} w={6} h={18} d={5.5} col="#3a4066" seed={12} sign="#00c2ff" />
    <Building p={[-9.6, 11, -16]} w={6.5} h={22} d={6} col="#42466a" seed={13} sign="#ffd21f" />
    <Building p={[8.6, 8, 1]} w={5.5} h={16} d={5} col="#55456b" seed={21} sign="#22e07a" />
    <Building p={[9.2, 10, -8]} w={6} h={20} d={5.5} col="#3f456e" seed={22} sign="#ff7a1a" />
    <Building p={[9.6, 9, -17]} w={6.5} h={18} d={6} col="#454a6e" seed={23} sign="#b45cff" />
    {/* tower + pole + ball */}
    <Building p={[0, 8, -24]} w={7} h={16} d={6} col="#343a63" seed={31} sign="#ff2e4d" />
    <mesh position={[0, 17.6, -24]}><boxGeometry args={[3.4, 3.2, 3.4]} /><meshStandardMaterial color="#262b4d" roughness={0.8} /></mesh>
    <mesh position={[0, 21.5, -24]}><cylinderGeometry args={[0.09, 0.09, 5, 10]} /><meshStandardMaterial color="#9aa2c4" metalness={0.7} roughness={0.35} /></mesh>
    <Ball p={[0, ballY, -22.6]} r={2.0} />
    {/* cars moving */}
    <Car p={[-2.4, 0, lp(10, -13, k)]} col="#d7263d" ry={0.30} />
    <Car p={[2.5, 0, lp(-11, 9, k)]} col="#1f6fd6" ry={Math.PI - 0.30} />
    <Car p={[-2.3, 0, lp(-4, -20, k)]} col="#f2b234" />
    <Lamp p={[-4.9, 0, 3]} /><Lamp p={[4.9, 0, -1]} /><Lamp p={[-4.9, 0, -6]} /><Lamp p={[4.9, 0, -10]} />
    {crowd.map(([who, x, z, act, expr], i) => (
      <Character key={i} f={f} cam={camVec()} c={{who, p: [x, 0.1, z], act, expr, seed: i * 7 + 3, lf: f, pointUp: act === 'point', gaze: [0, 14, -23]}} />
    ))}
  </group>);
};

// ---------- scene 2: fireworks + hot ash ----------
const Burst: React.FC<{c: V3; t0: number; t: number; col: string; seed: number}> = ({c, t0, t, col, seed}) => {
  const age = t - t0;
  const parts = useMemo(() => Array.from({length: 70}, (_, i) => {
    const th = rnd(seed * 50 + i) * Math.PI * 2, ph = Math.acos(2 * rnd(seed * 60 + i) - 1), sp = 3.6 + rnd(seed * 70 + i) * 3.2;
    return [Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp, Math.sin(ph) * Math.sin(th) * sp] as V3;
  }), [seed]);
  if (age < 0 || age > 1.5) return null;
  const fade = cl(1 - age / 1.5);
  return (<group position={c}>
    {parts.map((v, i) => {
      const x = v[0] * age, y = v[1] * age - 1.5 * age * age, z = v[2] * age;
      return (<mesh key={i} position={[x, y, z]}><sphereGeometry args={[0.21 * fade + 0.06, 8, 8]} />
        <meshBasicMaterial color={i % 4 ? col : '#ffffff'} transparent opacity={fade} /></mesh>);
    })}
    <pointLight intensity={55 * fade} distance={30} decay={1.7} color={col} />
  </group>);
};

const Scene2: React.FC<{t: number; f: number}> = ({t, f}) => {
  const lt = t - 3.5;
  const ash = useMemo(() => Array.from({length: 240}, (_, i) => ({
    x: (rnd(i * 3 + 1) - 0.5) * 15, z: 6 - rnd(i * 5 + 2) * 20, sp: 0.55 + rnd(i * 7 + 3) * 0.8,
    off: rnd(i * 11 + 4) * 13, sway: rnd(i * 13 + 5) * 6.28,
  })), []);
  const crowd: any[] = [
    ['woman', -2.2, 5.9, lt < 1.6 ? 'point' : 'shrug', lt < 1.6 ? 'happy' : 'worried'],
    ['youngman', -0.9, 6.6, lt < 2 ? 'cheer' : 'slump', lt < 2 ? 'grin' : 'shock'],
    ['goldman', 0.55, 5.8, 'point', lt < 1.8 ? 'happy' : 'worried'],
    ['youngwoman', 1.9, 6.5, lt < 2.2 ? 'wave' : 'shrug', lt < 2.2 ? 'happy' : 'surprised'],
    ['kid', 1.15, 7.4, 'bounce', 'surprised'], ['man', -2.9, 7.0, 'idle', 'worried'],
  ];
  return (<group>
    <color attach="background" args={['#070b26']} />
    <fog attach="fog" args={['#070b26', 28, 75]} />
    <Stars seed={8} n={180} />
    <ambientLight intensity={0.8} color="#7d90d8" />
    <hemisphereLight args={['#46589e', '#120e22', 0.75]} />
    <directionalLight position={[-7, 16, 9]} intensity={0.9} color="#aebfff" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-15} shadow-camera-right={15}
      shadow-camera-top={18} shadow-camera-bottom={-5} shadow-camera-far={55} shadow-bias={-0.0004} />
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]}>
      <planeGeometry args={[26, 42]} /><meshStandardMaterial color="#23273e" roughness={0.95} /></mesh>
    <Building p={[-8.8, 8, -4]} w={6} h={16} d={5.5} col="#3c4268" seed={41} sign="#ff2e88" />
    <Building p={[8.8, 9, -5]} w={6} h={18} d={5.5} col="#41476f" seed={42} sign="#00c2ff" />
    <Building p={[-9.4, 11, -14]} w={6.5} h={22} d={6} col="#343a63" seed={43} />
    <Building p={[9.4, 10, -15]} w={6.5} h={20} d={6} col="#3a4066" seed={44} sign="#ffd21f" />
    <Building p={[0, 7.5, -25]} w={7.5} h={15} d={6} col="#323963" seed={45} sign="#ff2e4d" />
    <mesh position={[0, 16.4, -25]}><boxGeometry args={[3.2, 2.8, 3.2]} /><meshStandardMaterial color="#252a4c" roughness={0.8} /></mesh>
    {/* launch trails */}
    {[[-3, 4.0], [2.5, 4.9], [-1, 5.8], [4, 6.5]].map(([x, t0], i) => {
      const age = t - (t0 - 0.55);
      if (age < 0 || age > 0.55) return null;
      return (<mesh key={i} position={[x, 12.5 + age * 11, -20]}><sphereGeometry args={[0.13, 10, 10]} />
        <meshBasicMaterial color="#ffe9a8" /></mesh>);
    })}
    <Burst c={[-3.2, 16.5, -19]} t0={4.0} t={t} col="#ff4d8d" seed={1} />
    <Burst c={[2.6, 17.5, -20]} t0={4.9} t={t} col="#37c8ff" seed={2} />
    <Burst c={[-1, 15.8, -18]} t0={5.8} t={t} col="#ffd21f" seed={3} />
    <Burst c={[4, 16.8, -19]} t0={6.5} t={t} col="#7dff6a" seed={4} />
    {/* falling hot ash */}
    {ash.map((a, i) => {
      const y = 13 - ((lt * a.sp + a.off) % 13);
      return (<mesh key={i} position={[a.x + Math.sin(lt * 1.6 + a.sway) * 0.35, y, a.z]}>
        <sphereGeometry args={[0.045, 6, 6]} />
        <meshBasicMaterial color={i % 3 ? '#ff9a3c' : '#ffd98a'} transparent opacity={0.95} /></mesh>);
    })}
    <Lamp p={[-4.8, 0, 2]} /><Lamp p={[4.8, 0, 0]} />
    {crowd.map(([who, x, z, act, expr], i) => (
      <Character key={i} f={f} cam={camVec()} c={{who, p: [x, 0, z], act, expr, seed: i * 9 + 5, lf: f, pointUp: act === 'point', gaze: [0, 20, -22]}} />
    ))}
  </group>);
};

// ---------- scene 3: port + ship ----------
const Ship: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 1.4) * 0.09, roll = Math.sin(t * 1.1) * 0.012;
  const ballY = lp(10.6, 8.2, sm(cl((t - 7.7) / 1.6)));
  return (<group position={[0.5, bob, -10.5]} rotation={[0, -0.30, roll]} scale={0.88}>
    {/* hull */}
    <mesh castShadow position={[0, 1.15, 0]}><boxGeometry args={[13, 2.3, 3.1]} />
      <meshStandardMaterial color="#27324f" roughness={0.55} metalness={0.35} /></mesh>
    <mesh castShadow position={[7.6, 1.15, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[1.55, 2.6, 4]} /><meshStandardMaterial color="#27324f" roughness={0.55} metalness={0.35} /></mesh>
    <mesh position={[0, 0.32, 0]}><boxGeometry args={[13.05, 0.55, 3.16]} />
      <meshStandardMaterial color="#8c2f39" roughness={0.7} /></mesh>
    <mesh position={[0, 2.42, 0]}><boxGeometry args={[12.6, 0.28, 3.3]} />
      <meshStandardMaterial color="#8a6844" roughness={0.85} /></mesh>
    {Array.from({length: 9}, (_, i) => (<mesh key={i} position={[-5.2 + i * 1.3, 1.45, 1.57]}>
      <circleGeometry args={[0.21, 18]} /><meshBasicMaterial color="#ffd98a" /></mesh>))}
    {/* cabin + funnel */}
    <mesh castShadow position={[-3.6, 3.6, 0]}><boxGeometry args={[3.4, 2.1, 2.5]} />
      <meshStandardMaterial color="#e8e2d2" roughness={0.7} /></mesh>
    {[-4.7, -3.6, -2.5].map((x) => (<mesh key={x} position={[x, 3.95, 1.27]}><planeGeometry args={[0.62, 0.62]} />
      <meshBasicMaterial color="#9fd8ff" /></mesh>))}
    <mesh castShadow position={[-5.6, 5.2, 0]}><cylinderGeometry args={[0.62, 0.72, 3.2, 20]} />
      <meshStandardMaterial color="#1d1f28" roughness={0.6} /></mesh>
    <mesh position={[-5.6, 6.55, 0]}><cylinderGeometry args={[0.64, 0.64, 0.5, 20]} />
      <meshStandardMaterial color="#d7263d" roughness={0.6} /></mesh>
    {/* crates on deck */}
    {[[-0.6, '#b5772e'], [0.9, '#2e7d6b'], [2.4, '#7a4a9e']].map(([x, c], i) => (
      <mesh key={i} castShadow position={[x as number, 3.15, 0.5]} rotation={[0, i * 0.24, 0]}>
        <boxGeometry args={[1.25, 1.25, 1.25]} /><meshStandardMaterial color={c as string} roughness={0.85} /></mesh>))}
    {/* mast + time ball + rigging */}
    <mesh castShadow position={[4.6, 6.8, 0]}><cylinderGeometry args={[0.11, 0.16, 8.6, 12]} />
      <meshStandardMaterial color="#5d4630" roughness={0.8} /></mesh>
    <mesh position={[4.6, 9.6, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 3.4, 8]} />
      <meshStandardMaterial color="#5d4630" roughness={0.8} /></mesh>
    <Ball p={[4.6, ballY - 1.2, 0]} r={0.72} />
    {[[8.6, 2.4], [0.5, 2.6]].map(([x, y], i) => {
      const dx = x - 4.6, dy = y - 10.9, len = Math.hypot(dx, dy);
      return (<mesh key={i} position={[(x + 4.6) / 2, (y + 10.9) / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx) - Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, len, 6]} /><meshBasicMaterial color="#cfd6ee" /></mesh>);
    })}
    {/* flag */}
    <mesh position={[5.15, 10.75, 0]} rotation={[0, 0, Math.sin(t * 6) * 0.12]}>
      <planeGeometry args={[1.05, 0.55]} /><meshBasicMaterial color="#ff2e4d" side={THREE.DoubleSide} /></mesh>
  </group>);
};

const Scene3: React.FC<{t: number; f: number}> = ({t, f}) => {
  const sailors: any[] = [
    ['rancher', -2.9, 7.0, 'point', 'happy'], ['man', -1.4, 7.8, 'wave', 'grin'],
    ['youngman', 0.2, 7.1, 'cheer', 'happy'], ['cop', 1.8, 7.9, 'idle', 'neutral'],
    ['kid', 3.1, 7.2, 'bounce', 'happy'],
  ];
  return (<group>
    <color attach="background" args={['#16264d']} />
    <fog attach="fog" args={['#16264d', 30, 80]} />
    <Stars seed={14} n={140} />
    <mesh position={[-12, 15, -36]}><circleGeometry args={[1.9, 32]} /><meshBasicMaterial color="#f7efce" /></mesh>
    <ambientLight intensity={0.65} color="#93a8dd" />
    <hemisphereLight args={['#5d74b5', '#16202e', 0.9]} />
    <directionalLight position={[-9, 15, 10]} intensity={1.25} color="#c3d2ff" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16}
      shadow-camera-top={18} shadow-camera-bottom={-5} shadow-camera-far={60} shadow-bias={-0.0004} />
    {/* sea with moving sparkle lines */}
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, -16]}>
      <planeGeometry args={[80, 42]} /><meshStandardMaterial color="#14406e" roughness={0.32} metalness={0.25} /></mesh>
    {Array.from({length: 26}, (_, i) => {
      const z = -4 - rnd(i * 3) * 22, x = (rnd(i * 7) - 0.5) * 34 + Math.sin(t * 0.9 + i) * 0.7;
      return (<mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.2, z]}>
        <planeGeometry args={[1.4 + rnd(i) * 2.2, 0.09]} />
        <meshBasicMaterial color="#7fc4e8" transparent opacity={0.5} /></mesh>);
    })}
    <Ship t={t} />
    {/* dock */}
    <mesh receiveShadow position={[0, 0.25, 5.5]}><boxGeometry args={[26, 0.5, 7]} />
      <meshStandardMaterial color="#6d5136" roughness={0.9} /></mesh>
    {Array.from({length: 13}, (_, i) => (<mesh key={i} position={[-12 + i * 2, 0.52, 5.5]}>
      <boxGeometry args={[0.1, 0.04, 6.9]} /><meshStandardMaterial color="#4c3823" roughness={0.95} /></mesh>))}
    {[-6, -3, 0, 3, 6].map((x) => (<mesh key={x} position={[x, -0.4, 2.2]}>
      <cylinderGeometry args={[0.22, 0.22, 1.6, 12]} /><meshStandardMaterial color="#4c3823" roughness={0.95} /></mesh>))}
    {/* crates + barrels */}
    {[[-4.6, 3.4, '#b5772e'], [-4.6, 4.7, '#2e7d6b'], [4.7, 3.6, '#7a4a9e']].map(([x, z, c], i) => (
      <mesh key={i} castShadow position={[x as number, 1.15, z as number]} rotation={[0, i * 0.4, 0]}>
        <boxGeometry args={[1.3, 1.3, 1.3]} /><meshStandardMaterial color={c as string} roughness={0.85} /></mesh>))}
    {[[-5.8, 5.2], [5.9, 5.0], [5.9, 6.3]].map(([x, z], i) => (
      <mesh key={i} castShadow position={[x, 1.05, z]}><cylinderGeometry args={[0.42, 0.42, 1.1, 16]} />
        <meshStandardMaterial color="#8c5a2e" roughness={0.85} /></mesh>))}
    <Lamp p={[-5.4, 0.5, 2.8]} /><Lamp p={[5.4, 0.5, 2.8]} />
    {/* distant port buildings + crane */}
    <Building p={[-13, 5, -18]} w={7} h={10} d={6} col="#1e2a4a" seed={51} />
    <Building p={[14, 6, -19]} w={7} h={12} d={6} col="#22304f" seed={52} />
    <group position={[-8.5, 0, -13]}>
      <mesh position={[0, 6, 0]}><boxGeometry args={[0.5, 12, 0.5]} /><meshStandardMaterial color="#c96a1e" roughness={0.7} /></mesh>
      <mesh position={[3, 11.6, 0]}><boxGeometry args={[7, 0.45, 0.45]} /><meshStandardMaterial color="#c96a1e" roughness={0.7} /></mesh>
      <mesh position={[5.6, 9.4, 0]}><cylinderGeometry args={[0.03, 0.03, 4.2, 6]} /><meshBasicMaterial color="#d8deef" /></mesh>
      <mesh castShadow position={[5.6, 6.8, 0]}><boxGeometry args={[1.5, 1.5, 1.5]} /><meshStandardMaterial color="#2e7d6b" roughness={0.85} /></mesh>
    </group>
    {sailors.map(([who, x, z, act, expr], i) => (
      <Character key={i} f={f} cam={camVec()} c={{who, p: [x, 0.5, z], act, expr, seed: i * 11 + 7, lf: f, pointUp: act === 'point', gaze: [5, 9, -8]}} />
    ))}
  </group>);
};

// ---------- captions: big, centred, word-by-word ----------
const CHUNKS: [number, number][] = [[0, 2], [3, 5], [6, 9], [10, 12], [13, 15], [16, 19], [20, 22], [23, 25], [26, 29]];
const Captions: React.FC<{t: number; width: number; height: number}> = ({t, width, height}) => {
  let ci = -1;
  for (let i = 0; i < CHUNKS.length; i++) if (WORDS[CHUNKS[i][0]][1] <= t) ci = i;
  if (ci < 0) return null;
  const [a, b] = CHUNKS[ci];
  const next = CHUNKS[ci + 1] ? WORDS[CHUNKS[ci + 1][0]][1] : 10;
  if (t > Math.min(WORDS[b][2] + 0.5, next)) return null;
  const k = width / 1080;
  const chars = WORDS.slice(a, b + 1).reduce((n, w) => n + w[0].length + 1, 0);
  const fs = (chars > 19 ? 76 : chars > 15 ? 88 : 98) * k;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.885, transform: 'translateY(-50%)',
      display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26 * k, padding: `0 ${36 * k}px`,
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: fs, lineHeight: 1.08, whiteSpace: 'nowrap'}}>
      {WORDS.slice(a, b + 1).map((w, i) => {
        const spoken = t >= w[1], current = spoken && t < w[2] + 0.08;
        const pop = current ? 1 + 0.15 * Math.max(0, 1 - (t - w[1]) / 0.14) : 1;
        return (<span key={i} style={{visibility: spoken ? 'visible' : 'hidden', display: 'inline-block',
          transform: `scale(${pop})`, color: current ? '#fff3a6' : '#ffffff',
          WebkitTextStroke: `${13 * k}px #000`, paintOrder: 'stroke fill',
          textShadow: `0 ${5 * k}px 0 rgba(0,0,0,.55)`}}>{w[0]}</span>);
      })}
    </div>
  );
};

const SFXCUES: [number, string, number][] = [
  [1.1, 'car_horn', 0.16], [3.5, 'whoosh', 0.22],
  [4.0, 'pop', 0.26], [4.9, 'pop', 0.26], [5.8, 'pop', 0.26], [6.5, 'pop_soft', 0.24],
  [7.0, 'whoosh', 0.22], [9.3, 'ding', 0.24],
];

export const Sample: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    document.fonts.load('400 90px "Archivo Black"').then(() => document.fonts.ready)
      .then(() => { setReady(true); continueRender(h); });
  }, [h]);
  const bloom = useMemo(() => new BloomEffect({blendFunction: BlendFunction.ADD, intensity: 0.55,
    luminanceThreshold: 0.62, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 5, radius: 0.7}), []);
  if (!ready) return null;
  return (
    <AbsoluteFill style={{backgroundColor: '#070b26'}}>
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}}
        camera={{fov: 55, near: 0.1, far: 200, position: [0, 3, 14]}}>
        <CamRig t={t} />
        {t < 3.5 ? <Scene1 t={t} f={f} /> : t < 7 ? <Scene2 t={t} f={f} /> : <Scene3 t={t} f={f} />}
        <EffectComposer multisampling={4}><primitive object={bloom} dispose={null} /></EffectComposer>
      </ThreeCanvas>
      <Captions t={t} width={width} height={height} />
      <Audio src={staticFile('newyear/voice-en.mp3')} startFrom={0} endAt={SAMPLE_FRAMES} />
      {SFXCUES.map(([at, name, vol], i) => (
        <Sequence key={i} from={Math.round(at * FPS)} durationInFrames={45}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
