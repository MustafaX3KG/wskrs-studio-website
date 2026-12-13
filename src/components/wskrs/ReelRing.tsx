import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Fragment, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const FRAME_ASPECT = 16 / 9;
const FRAME_W = 2.6;
const RADIUS = 4.4;

function coverFit(tex: THREE.Texture) {
  const img = tex.image as { width: number; height: number };
  const ia = img.width / img.height;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (ia > FRAME_ASPECT) {
    tex.repeat.set(FRAME_ASPECT / ia, 1);
    tex.offset.set((1 - FRAME_ASPECT / ia) / 2, 0);
  } else {
    tex.repeat.set(1, ia / FRAME_ASPECT);
    tex.offset.set(0, (1 - ia / FRAME_ASPECT) / 2);
  }
  tex.needsUpdate = true;
}

function Ring({ urls }: { urls: string[] }) {
  const textures = useTexture(urls);
  const group = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const n = urls.length;
  const angles = useMemo(() => urls.map((_, i) => (i / n) * Math.PI * 2), [urls, n]);

  useEffect(() => {
    textures.forEach(coverFit);
  }, [textures]);

  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y += dt * 0.12;
    g.rotation.x += (pointer.current.y * 0.08 - g.rotation.x) * 0.05;
    g.rotation.z += (-pointer.current.x * 0.05 - g.rotation.z) * 0.05;
    angles.forEach((a, i) => {
      const m = mats.current[i];
      if (!m) return;
      const facing = Math.max(0, Math.cos(a + g.rotation.y));
      m.color.setScalar(0.3 + 0.7 * facing);
    });
  });

  return (
    <group ref={group}>
      {textures.map((tex, i) => {
        const a = angles[i]!;
        return (
          <Fragment key={urls[i]}>
            <mesh position={[Math.sin(a) * RADIUS, 0, Math.cos(a) * RADIUS]} rotation={[0, a, 0]}>
              <planeGeometry args={[FRAME_W, FRAME_W / FRAME_ASPECT]} />
              <meshBasicMaterial
                ref={(m) => {
                  mats.current[i] = m;
                }}
                map={tex}
                toneMapped={false}
              />
            </mesh>
          </Fragment>
        );
      })}
    </group>
  );
}

export default function ReelRing({ urls }: { urls: string[] }) {
  return (
    <Canvas
      className="absolute inset-0"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 11], fov: 35 }}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={["#14120f"]} />
      <Ring urls={urls} />
    </Canvas>
  );
}
