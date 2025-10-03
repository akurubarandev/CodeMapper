'use client';

import { useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useDataStore } from '@/hooks/useDataStore';

export function ThreeDVisualization() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const animationIdRef = useRef<number>();
  const { data } = useDataStore();

  const { nodes, connections } = useMemo(() => {
    if (!data.parsedData) {
      return { nodes: [], connections: [] };
    }

    const nodes: Array<{ id: string; name: string; position: THREE.Vector3; color: number; size: number }> = [];
    const connections: Array<{ from: string; to: string; strength: number }> = [];
    const nodeMap = new Map<string, any>();

    // Process data to create 3D nodes
    const processData = (obj: any, parentId: string = '', depth: number = 0) => {
      if (depth > 4) return; // Limit depth

      const nodeId = parentId || 'root';
      
      if (!nodeMap.has(nodeId)) {
        const angle = (nodes.length / 10) * Math.PI * 2;
        const radius = 5 + depth * 2;
        const height = Math.sin(angle) * 2;
        
        const node = {
          id: nodeId,
          name: parentId ? parentId.split('.').pop() || 'node' : 'root',
          position: new THREE.Vector3(
            Math.cos(angle) * radius,
            height,
            Math.sin(angle) * radius
          ),
          color: new THREE.Color().setHSL((depth * 0.2) % 1, 0.7, 0.6).getHex(),
          size: Math.max(0.5, 2 - depth * 0.3)
        };
        
        nodes.push(node);
        nodeMap.set(nodeId, node);
      }

      if (typeof obj === 'object' && obj !== null) {
        if (Array.isArray(obj)) {
          // Process array items
          obj.slice(0, 3).forEach((item, index) => {
            const childId = `${nodeId}[${index}]`;
            processData(item, childId, depth + 1);
            
            // Create connection
            connections.push({
              from: nodeId,
              to: childId,
              strength: 1
            });
          });
        } else {
          // Process object properties
          Object.keys(obj).slice(0, 5).forEach(key => {
            const childId = parentId ? `${parentId}.${key}` : key;
            processData(obj[key], childId, depth + 1);
            
            // Create connection
            connections.push({
              from: nodeId,
              to: childId,
              strength: 1
            });
          });
        }
      }
    };

    processData(data.parsedData);

    return { nodes, connections };
  }, [data.parsedData]);

  useEffect(() => {
    if (!mountRef.current || nodes.length === 0) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(15, 10, 15);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Create nodes
    const nodeMeshes: THREE.Mesh[] = [];
    nodes.forEach(node => {
      const geometry = new THREE.SphereGeometry(node.size, 16, 16);
      const material = new THREE.MeshPhongMaterial({ color: node.color });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(node.position);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      nodeMeshes.push(mesh);

      // Add text label
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = '#000000';
        context.font = '16px Arial';
        context.textAlign = 'center';
        context.fillText(node.name, 128, 40);
        
        const texture = new THREE.CanvasTexture(canvas);
        const labelMaterial = new THREE.SpriteMaterial({ map: texture });
        const label = new THREE.Sprite(labelMaterial);
        label.position.copy(node.position);
        label.position.y += node.size + 0.5;
        label.scale.set(2, 0.5, 1);
        scene.add(label);
      }
    });

    // Create connections
    const connectionLines: THREE.Line[] = [];
    connections.forEach(conn => {
      const fromNode = nodes.find(n => n.id === conn.from);
      const toNode = nodes.find(n => n.id === conn.to);
      
      if (fromNode && toNode) {
        const geometry = new THREE.BufferGeometry().setFromPoints([
          fromNode.position,
          toNode.position
        ]);
        const material = new THREE.LineBasicMaterial({ 
          color: 0x666666,
          opacity: 0.6,
          transparent: true
        });
        const line = new THREE.Line(geometry, material);
        scene.add(line);
        connectionLines.push(line);
      }
    });

    // Animation
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      // Rotate nodes
      nodeMeshes.forEach((mesh, index) => {
        mesh.rotation.y += 0.01;
        mesh.position.y += Math.sin(Date.now() * 0.001 + index) * 0.001;
      });

      renderer.render(scene, camera);
    };
    animate();

    // Mouse controls
    let isMouseDown = false;
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseDown = (event: MouseEvent) => {
      isMouseDown = true;
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const handleMouseUp = () => {
      isMouseDown = false;
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isMouseDown) return;

      const deltaX = event.clientX - mouseX;
      const deltaY = event.clientY - mouseY;

      camera.position.x += deltaX * 0.01;
      camera.position.y -= deltaY * 0.01;
      camera.lookAt(0, 0, 0);

      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const handleWheel = (event: WheelEvent) => {
      const zoomSpeed = 0.1;
      const direction = event.deltaY > 0 ? 1 : -1;
      
      camera.position.multiplyScalar(1 + direction * zoomSpeed);
      camera.lookAt(0, 0, 0);
    };

    mountRef.current.addEventListener('mousedown', handleMouseDown);
    mountRef.current.addEventListener('mouseup', handleMouseUp);
    mountRef.current.addEventListener('mousemove', handleMouseMove);
    mountRef.current.addEventListener('wheel', handleWheel);

    // Cleanup
    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      mountRef.current?.removeEventListener('mousedown', handleMouseDown);
      mountRef.current?.removeEventListener('mouseup', handleMouseUp);
      mountRef.current?.removeEventListener('mousemove', handleMouseMove);
      mountRef.current?.removeEventListener('wheel', handleWheel);
      
      renderer.dispose();
    };
  }, [nodes, connections]);

  if (!data.parsedData || nodes.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">No data to visualize</div>
          <div className="text-sm">Enter some data in the editor to see the 3D visualization</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="h-full p-4">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            3D Data Visualization
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {nodes.length} nodes in 3D space • Drag to rotate • Scroll to zoom
          </div>
        </div>
        
        <div className="h-[calc(100%-80px)] border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <div ref={mountRef} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
