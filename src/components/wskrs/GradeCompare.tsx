import { Canvas, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform float split;

  varying vec2 vUv;

  vec3 log2Lin(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(2.2)) * 1.6;
  }

  void main() {
    vec3 graded = texture2D(map, vUv).rgb;
    vec3 col = vUv.x < split ? log2Lin(graded) : graded;
    if (abs(vUv.x - split) < 0.0015) col = vec3(1.0, 0.72, 0.3);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function Frame({ src, v }: { src: string; v: number }) {
  const tex = useTexture(src);
  const { viewport } = useThree();

  const uniforms = useMemo(
    () => ({
      map: { value: null as THREE.Texture | null },
      split: { value: 0.55 },
    }),
    [],
  );

  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(1, 1);
    tex.offset.set(0, 0);
    tex.needsUpdate = true;
    uniforms.map.value = tex;
  }, [tex, uniforms]);

  useEffect(() => {
    uniforms.split.value = v / 100;
  }, [v, uniforms]);

  return (
    <mesh scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial args={[{ vertexShader: VERT, fragmentShader: FRAG, uniforms }]} />
    </mesh>
  );
}

export default function GradeCompare({ src, v }: { src: string; v: number }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 5], zoom: 1 }}
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: false }}
    >
      <Frame src={src} v={v} />
    </Canvas>
  );
}
