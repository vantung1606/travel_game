import React, { Component, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface GltfModelProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  onError?: (error: Error) => void;
}

/**
 * Loader chuẩn hóa cho mô hình GLB/GLTF bên ngoài.
 * Tự bật castShadow/receiveShadow trên toàn bộ mesh con và clone scene an toàn.
 */
export const GltfModel: React.FC<GltfModelProps> = ({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  castShadow = true,
  receiveShadow = true,
}) => {
  const gltf = useGLTF(url);

  const clonedScene = React.useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          if (mat && (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
            const std = mat as THREE.MeshStandardMaterial;
            for (const tex of [std.map, std.normalMap, std.roughnessMap, std.aoMap, std.metalnessMap]) {
              if (tex) {
                tex.generateMipmaps = true;
                tex.minFilter = THREE.LinearMipmapLinearFilter;
                tex.magFilter = THREE.LinearFilter;
              }
            }
          }
        }
      }
    });
    return clone;
  }, [gltf.scene, castShadow, receiveShadow]);

  // Do not dispose shared geometry/textures owned by useGLTF cache on unmount
  useEffect(() => {
    return () => {};
  }, [clonedScene]);

  return (
    <primitive
      object={clonedScene}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
};

interface AssetErrorBoundaryProps {
  fallback?: ReactNode;
  onError?: (error: Error) => void;
  children: ReactNode;
}

interface AssetErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * ErrorBoundary riêng cho các khối tài nguyên 3D / GLB để một mô hình lỗi
 * không làm sập toàn bộ thế giới 3D.
 */
export class AssetErrorBoundary extends Component<
  AssetErrorBoundaryProps,
  AssetErrorBoundaryState
> {
  constructor(props: AssetErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): AssetErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Không thể tải tài nguyên 3D.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[HoiAn3D] Lỗi tải tài nguyên 3D:', error);
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

export function preloadGltfAsset(url: string) {
  useGLTF.preload(url);
}
