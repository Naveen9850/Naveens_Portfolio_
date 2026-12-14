'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF, useTexture } from '@react-three/drei';
import { Component, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Group, ShaderMaterial, SRGBColorSpace, Vector2, Vector3 } from 'three';

export type StudioMotion = { progress: RefObject<number>; pointer: RefObject<{ x: number; y: number }> };
type Props = StudioMotion & { onReady: () => void; onLost: () => void };

class CanvasGuard extends Component<{ children: ReactNode; onLost: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onLost(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function useRenderSignals(onReady: () => void, onLost: () => void) {
  const { invalidate, gl } = useThree();
  useEffect(() => {
    const render = () => invalidate();
    const lost = (event: Event) => { event.preventDefault(); onLost(); };
    window.addEventListener('studio-frame', render);
    gl.domElement.addEventListener('webglcontextlost', lost);
    const frame = requestAnimationFrame(onReady);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('studio-frame', render); gl.domElement.removeEventListener('webglcontextlost', lost); };
  }, [gl, invalidate, onReady, onLost]);
}

const vertex = `uniform sampler2D uDepth; uniform vec2 uPointer; varying vec2 vUv;
void main(){ vUv = uv; float d = texture2D(uDepth, uv).r - .5; vec3 p = position;
p.z += d * .38; p.xy += d * uPointer * vec2(.20,.12);
gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.); }`;
const fragment = `uniform sampler2D uImage; uniform vec2 uPointer; varying vec2 vUv;
void main(){ vec4 photo = texture2D(uImage,vUv); if(photo.a < .012) discard;
float key = 1. + uPointer.x * (vUv.x-.5) * .16;
gl_FragColor = vec4(photo.rgb * key, photo.a);
#include <colorspace_fragment>
}`;

function Portrait({ pointer, onReady, onLost }: Props) {
  const [source, depth] = useTexture(['/media/studio/hero.webp', '/media/studio/hero-depth.webp']);
  const photo = useMemo(() => { const local = source.clone(); local.colorSpace = SRGBColorSpace; local.needsUpdate = true; return local; }, [source]);
  useEffect(() => () => photo.dispose(), [photo]);
  const uniforms = useMemo(() => ({ uImage: { value: photo }, uDepth: { value: depth }, uPointer: { value: new Vector2() } }), [photo, depth]);
  const root = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  useRenderSignals(onReady, onLost);
  useFrame(() => {
    if (!root.current || !material.current) return;
    const { x, y } = pointer.current;
    material.current.uniforms.uPointer.value.set(x, y);
    root.current.rotation.set(y * .022, x * .054, 0);
    root.current.position.set(x * .06, y * .038, 0);
  });
  return <group ref={root}><mesh><planeGeometry args={[4.78,5.23,96,104]} /><shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} /></mesh></group>;
}

function Workspace({ pointer, progress, onReady, onLost }: Props) {
  const { scene } = useGLTF('/media/studio/field-studio.glb', false, true);
  const model = useMemo(() => scene.clone(true), [scene]);
  const target = useMemo(() => new Vector3(), []);
  useRenderSignals(onReady, onLost);
  useFrame(({ camera }) => {
    const p = Math.max(0, Math.min(1, (progress.current - .45) / .55));
    camera.position.set(3.35 - p * 2.45 + pointer.current.x * .2, 2.78 - p * .86, 6.72 - p * 1.87);
    target.set(.13 - p * .52, 1.16 + p * .56, 0);
    camera.lookAt(target);
  });
  return <>
    <color attach="background" args={['#172621']} />
    <fog attach="fog" args={['#172621',10,24]} />
    <hemisphereLight args={['#f1ffe7','#43554b',1.1]} />
    <directionalLight color="#f2ffdf" intensity={2.6} position={[1,6,4]} />
    <directionalLight color="#cfedf9" intensity={1.2} position={[3,3,-4]} />
    <Environment resolution={64} frames={1} environmentIntensity={.83}>
      <Lightformer position={[0,5,2]} rotation={[Math.PI / 2,0,0]} scale={[7,3,1]} intensity={3} color="#edffd4" />
      <Lightformer position={[-5,2,0]} rotation={[0,Math.PI / 2,0]} scale={[4,4,1]} intensity={2} color="#a6d6e8" />
    </Environment>
    <mesh rotation={[-Math.PI / 2,0,0]} position={[0,-.025,0]}><planeGeometry args={[100,100]} /><meshBasicMaterial color="#172621" /></mesh>
    <ContactShadows position={[0,.005,0]} opacity={.72} scale={12} blur={2.75} far={3.6} resolution={256} frames={1} />
    <primitive object={model} />
  </>;
}

export function PortraitCanvas(props: Props) {
  return <CanvasGuard onLost={props.onLost}><Canvas orthographic camera={{ position: [0,0,8], zoom: 105 }} frameloop="demand" dpr={[1,1.3]}><FitPortrait /><Portrait {...props} /></Canvas></CanvasGuard>;
}

function FitPortrait() {
  const { size } = useThree();
  useFrame(({ camera }) => {
    if ('zoom' in camera) { camera.zoom = Math.min(size.width / 4.83, size.height / 5.29); camera.updateProjectionMatrix(); }
  });
  return null;
}

export function WorkspaceCanvas(props: Props) {
  return <CanvasGuard onLost={props.onLost}><Canvas camera={{ position: [3.35,2.78,6.72], fov: 40 }} frameloop="demand" dpr={[1,1.3]}><Workspace {...props} /></Canvas></CanvasGuard>;
}
