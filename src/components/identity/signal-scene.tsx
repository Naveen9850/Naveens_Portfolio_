'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Lightformer, Environment, useGLTF, useTexture } from '@react-three/drei';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  AdditiveBlending, BufferGeometry, Color, CubicBezierCurve3, Group, Line, LineBasicMaterial,
  Mesh, Points, ShaderMaterial, SRGBColorSpace, Vector3,
} from 'three';
import { signalEdges, signalNodes } from './signal';

type MotionRefs = { progress: RefObject<number>; cursor: RefObject<{ x: number; y: number }>; visible: RefObject<boolean> };
type SceneProps = MotionRefs & { onReady: () => void; onLost: () => void; selected: number; onSelect: (index: number) => void };

const smooth = (start: number, end: number, n: number) => {
  const x = Math.min(1, Math.max(0, (n - start) / (end - start)));
  return x * x * (3 - 2 * x);
};

const portraitVertex = `
  uniform sampler2D uDepth;
  uniform vec2 uPointer;
  uniform float uProgress;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    vDepth = texture2D(uDepth, uv).r;
    vec3 p = position;
    float d = vDepth - .40;
    p.xy += d * uPointer * vec2(.25, .17);
    p.z += d * .58;
    p.x += (1. - vDepth) * uProgress * .25;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`;

const portraitFragment = `
  uniform sampler2D uPhoto;
  uniform float uProgress;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vDepth;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec4 face = texture2D(uPhoto, vUv);
    float dissolution = smoothstep(.23, .51, uProgress);
    float grain = hash(floor(vUv * vec2(220., 260.)));
    float pattern = vUv.y * .50 + (1. - vUv.x) * .32 + grain * .18;
    float visible = 1. - smoothstep(pattern - .06, pattern + .031, dissolution);
    float scan = 1. - smoothstep(.006, .024, abs(pattern - dissolution));
    float trace = scan * smoothstep(.01, .20, dissolution);
    float edgeDistance = 1. - smoothstep(.13, .90, face.a);
    vec3 amber = vec3(1., .235, .055);
    float rim = edgeDistance * smoothstep(.45, .86, vUv.x) * face.a;
    float respond = 1.0 + .16 * uPointer.x * (vUv.x - .5) + .10 * vDepth;
    vec3 color = face.rgb * respond + amber * (rim * .47 + trace * .77);
    float alpha = face.a * (visible + trace * .25) * smoothstep(.005, .20, vUv.y);
    if (alpha < .012) discard;
    gl_FragColor = vec4(color, clamp(alpha, 0., 1.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function Portrait({ progress, cursor }: MotionRefs) {
  const [photo, depth] = useTexture(['/media/identity/portrait.webp', '/media/identity/portrait-depth.webp']);
  const group = useRef<Group>(null);
  const shader = useRef<ShaderMaterial>(null);
  const portrait = useMemo(() => {
    const localTexture = photo.clone();
    localTexture.colorSpace = SRGBColorSpace;
    localTexture.needsUpdate = true;
    return localTexture;
  }, [photo]);
  useEffect(() => () => portrait.dispose(), [portrait]);
  const uniforms = useMemo(() => ({ uPhoto: { value: portrait }, uDepth: { value: depth }, uPointer: { value: new Vector3() }, uProgress: { value: 0 } }), [portrait, depth]);
  useFrame((_, delta) => {
    const body = group.current;
    const mat = shader.current;
    if (!body || !mat) return;
    const p = progress.current;
    const move = smooth(0, .43, p);
    const fluid = 1 - Math.exp(-delta * 6);
    const point = cursor.current;
    const u = mat.uniforms.uPointer.value as Vector3;
    u.x += (point.x - u.x) * fluid;
    u.y += (point.y - u.y) * fluid;
    mat.uniforms.uProgress.value = p;
    body.rotation.y = u.x * .085 - move * .19;
    body.rotation.x = u.y * .023;
    body.position.x = move * -.49 + u.x * .10;
    body.position.y = -.15 + move * .08 - u.y * .035;
    body.scale.setScalar(1 + move * .14);
    body.visible = p < .53;
  });

  return <group ref={group}><mesh renderOrder={5}><planeGeometry args={[4.47, 5.36, 112, 132]} /><shaderMaterial ref={shader} vertexShader={portraitVertex} fragmentShader={portraitFragment} uniforms={uniforms} depthWrite={false} transparent /></mesh></group>;
}

function Aperture({ progress, cursor }: MotionRefs) {
  const { scene } = useGLTF('/media/identity/signal-aperture.glb', false, true);
  const optical = useMemo(() => scene.clone(true), [scene]);
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    const chamber = group.current;
    if (!chamber) return;
    const p = progress.current;
    const turn = smooth(.02, .57, p);
    chamber.rotation.z = -.13 + turn * .65 + Math.sin(clock.elapsedTime * .4) * .012;
    chamber.rotation.y = turn * .67 + cursor.current.x * .07;
    chamber.rotation.x = .02 + cursor.current.y * .05;
    chamber.position.z = -1.15 - turn * 2.5;
    chamber.scale.setScalar(.98 - turn * .28);
    chamber.visible = p < .69;
  });

  return <group ref={group} position={[0, 0, -1.15]}><primitive object={optical} /></group>;
}

const graphColor = new Color('#ffa568');

function SignalGraph({ progress, cursor, selected, onSelect }: Pick<SceneProps, 'progress' | 'cursor' | 'selected' | 'onSelect'>) {
  const root = useRef<Group>(null);
  const markers = useRef<(Group | null)[]>([]);
  const pulses = useRef<(Mesh | null)[]>([]);
  const curves = useMemo(() => signalEdges.map(([from, to], index) => {
    const start = new Vector3(...signalNodes[from].position);
    const end = new Vector3(...signalNodes[to].position);
    const mid = (start.x + end.x) / 2;
    const route = new CubicBezierCurve3(start, new Vector3(mid, start.y, start.z + .35), new Vector3(mid, end.y, end.z + .33), end);
    const geometry = new BufferGeometry().setFromPoints(route.getPoints(50));
    const material = new LineBasicMaterial({ color: graphColor, transparent: true, opacity: 0, blending: AdditiveBlending });
    return { route, geometry, material, line: new Line(geometry, material), index };
  }), []);
  useEffect(() => () => curves.forEach(({ geometry, material }) => { geometry.dispose(); material.dispose(); }), [curves]);

  useFrame(({ clock }, delta) => {
    const model = root.current;
    if (!model) return;
    const p = progress.current;
    const resolve = smooth(.30, .71, p);
    model.visible = p > .28;
    model.rotation.y += (cursor.current.x * .19 + (.55 - resolve) * .49 - model.rotation.y) * Math.min(1, delta * 5);
    model.rotation.x += (cursor.current.y * .12 - model.rotation.x) * Math.min(1, delta * 5);
    model.position.y = -.12 + smooth(.74, 1, p) * .12;
    markers.current.forEach((node, index) => {
      if (!node) return;
      const phase = smooth(.305 + index * .012, .63 + index * .009, p);
      const [x, y, z] = signalNodes[index].position;
      node.position.set(x * phase, y * phase, z * phase);
      node.scale.setScalar(phase);
    });
    curves.forEach(({ route, geometry, material, index }) => {
      const amount = smooth(.48 + index * .025, .68 + index * .022, p);
      geometry.setDrawRange(0, Math.ceil(amount * 51));
      const [from, to] = signalEdges[index];
      material.opacity = resolve * (from === selected || to === selected ? .98 : .48);
      const dot = pulses.current[index];
      if (dot) {
        dot.visible = amount > .92;
        route.getPointAt((clock.elapsedTime * .55 + index / 7) % 1, dot.position);
      }
    });
  });

  return <group ref={root} visible={false}>
    {curves.map(({ index, line }) => <primitive key={index} object={line} />)}
    {signalNodes.map((node, index) => <group ref={(object) => { markers.current[index] = object; }} key={node.title}>
      <mesh onPointerOver={(event) => { if (progress.current > .59 && progress.current < .85) { event.stopPropagation(); onSelect(index); } }} onClick={(event) => { if (progress.current > .59 && progress.current < .85) { event.stopPropagation(); onSelect(index); } }}>
        <sphereGeometry args={[.21, 12, 8]} /><meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
      <mesh><sphereGeometry args={[.075, 16, 12]} /><meshBasicMaterial color={selected === index ? '#ff904f' : '#ffe6c8'} /></mesh>
      <mesh><ringGeometry args={[.141, .152, 40]} /><meshBasicMaterial color={selected === index ? '#fff0c4' : '#ff8b49'} transparent opacity={.85} side={2} /></mesh>
      <mesh><ringGeometry args={[.187, .191, 32]} /><meshBasicMaterial color="#e67e56" transparent opacity={.45} side={2} /></mesh>
    </group>)}
    {curves.map(({ index }) => <mesh key={`pulse-${index}`} ref={(object) => { pulses.current[index] = object; }} visible={false}><sphereGeometry args={[.039, 10, 8]} /><meshBasicMaterial color="#fff4bd" /></mesh>)}
  </group>;
}

function Dust({ progress }: MotionRefs) {
  const cloud = useRef<Points>(null);
  const positions = useMemo(() => {
    const result = new Float32Array(216 * 3);
    for (let i = 0; i < 216; i++) {
      const random = (salt: number) => Math.abs(Math.sin(i * (38.23 + salt * 9.21)) * 43758.5453) % 1;
      result[i * 3] = (random(1) - .5) * 9.5;
      result[i * 3 + 1] = (random(2) - .5) * 7.2;
      result[i * 3 + 2] = (random(3) - .5) * 5 - .5;
    }
    return result;
  }, []);
  useFrame(({ clock }) => {
    if (!cloud.current) return;
    cloud.current.rotation.z = clock.elapsedTime * .014 - progress.current * .38;
    cloud.current.rotation.y = progress.current * .21;
  });
  return <points ref={cloud}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry><pointsMaterial color="#ff8b51" size={.018} transparent opacity={.53} depthWrite={false} blending={AdditiveBlending} /></points>;
}

function Director(props: SceneProps) {
  const { invalidate, gl } = useThree();
  const { onLost, onReady } = props;
  useEffect(() => {
    const update = () => invalidate();
    const lost = (event: Event) => { event.preventDefault(); onLost(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pointermove', update, { passive: true });
    const ready = requestAnimationFrame(onReady);
    return () => {
      cancelAnimationFrame(ready);
      gl.domElement.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('scroll', update);
      window.removeEventListener('pointermove', update);
    };
  }, [gl, invalidate, onLost, onReady]);

  useFrame(({ camera }, delta) => {
    const p = props.progress.current;
    const turn = smooth(0, .45, p);
    const wide = smooth(.46, .86, p);
    const factor = 1 - Math.exp(-delta * 6);
    camera.position.x += (turn * 1.05 - wide * .94 - camera.position.x) * factor;
    camera.position.y += (-turn * .21 + wide * .3 - camera.position.y) * factor;
    camera.position.z += (8.7 - turn * .72 + wide * 2.16 - camera.position.z) * factor;
    camera.lookAt(0, 0, 0);
    if (props.visible.current) invalidate();
  });

  return <>
    <ambientLight intensity={.7} />
    <directionalLight intensity={2.2} position={[-3, 4, 4]} color="#ffd4af" />
    <Environment resolution={64} frames={1} environmentIntensity={1.15}>
      <Lightformer position={[-3, 3, 4]} scale={[5, 2, 1]} intensity={3} color="#ffd0ae" />
      <Lightformer position={[4, .6, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[3, 4, 1]} intensity={4} color="#ff7a47" />
    </Environment>
    <Aperture {...props} /><Dust {...props} /><Portrait {...props} /><SignalGraph {...props} />
  </>;
}

export default function SignalScene(props: SceneProps) {
  return <Canvas camera={{ position: [0, 0, 8.7], fov: 37 }} dpr={[1, 1.3]} frameloop="demand" gl={{ alpha: true, antialias: true }}><Director {...props} /></Canvas>;
}
