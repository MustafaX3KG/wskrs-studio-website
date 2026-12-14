import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { TextureLoader, SRGBColorSpace, type Mesh } from "three";
import { useRef } from "react";

function Still({ src }: { src: string }) {
  const texture = useLoader(TextureLoader, src);
  texture.colorSpace = SRGBColorSpace;
  const mesh = useRef<Mesh>(null);
  useFrame(({ pointer, viewport, clock }) => {
    const panel = mesh.current!;
    const width =
      Math.max(viewport.width, (viewport.height * texture.image.width) / texture.image.height) *
      1.13;
    panel.scale.set(width, (width * texture.image.height) / texture.image.width, 1);
    panel.rotation.y = pointer.x * 0.09 + Math.sin(clock.elapsedTime * 0.7) * 0.03;
    panel.rotation.x = -pointer.y * 0.065;
    panel.position.x =
      viewport.width * (Math.sin(clock.elapsedTime * 0.52) * 0.018 + pointer.x * 0.025);
  });
  return (
    <mesh ref={mesh}>
      <planeGeometry />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export default function FilmFrame({ src }: { src: string }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5], fov: 35 }}>
      <Still src={src} />
    </Canvas>
  );
}
