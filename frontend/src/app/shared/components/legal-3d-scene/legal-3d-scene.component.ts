import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';

interface FloatingDocItem {
  group: THREE.Group;
  orbitRadius: number;
  orbitSpeed: number;
  baseAngle: number;
  baseY: number;
  bobOffset: number;
}

@Component({
  selector: 'app-legal-3d-scene',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './legal-3d-scene.component.html',
  styleUrl: './legal-3d-scene.component.scss',
})
export class Legal3dSceneComponent implements AfterViewInit, OnDestroy {
  private readonly zone = inject(NgZone);

  @Input() variant: 'hero' | 'auth' = 'hero';

  @ViewChild('sceneContainer', { static: true })
  containerRef!: ElementRef<HTMLDivElement>;

  @ViewChild('canvasEl', { static: true })
  canvasRef!: ElementRef<HTMLCanvasElement>;

  webglUnavailable = false;

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private resizeObserver?: ResizeObserver;
  private rafId: number | null = null;

  // Main animated groups
  private rootSculpture?: THREE.Group;
  private balanceBeamGroup?: THREE.Group;
  private leftPanAssembly?: THREE.Group;
  private rightPanAssembly?: THREE.Group;
  private crystalCore?: THREE.Mesh;
  private crystalCage?: THREE.Mesh;
  private outerOrbitRing?: THREE.Group;
  private innerOrbitRing?: THREE.Group;
  private particlePoints?: THREE.Points;
  private floatingDocs: FloatingDocItem[] = [];

  // Interactive pointer / drag state
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private targetRotY = 0.25;
  private targetRotX = 0.06;
  private currentRotY = 0.25;
  private currentRotX = 0.06;
  private dragOffsetY = 0;
  private clock = new THREE.Clock();

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.zone.runOutsideAngular(() => {
      try {
        this.initThreeScene();
        this.setupResizeObserver();
        this.animate();
      } catch {
        this.zone.run(() => {
          this.webglUnavailable = true;
        });
      }
    });
  }

  onPointerDown(event: PointerEvent): void {
    this.isDragging = true;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
  }

  onPointerMove(event: PointerEvent): void {
    const container = this.containerRef?.nativeElement;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (this.isDragging) {
      const deltaX = event.clientX - this.lastPointerX;
      const deltaY = event.clientY - this.lastPointerY;
      this.dragOffsetY += deltaX * 0.008;
      this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + deltaY * 0.004, -0.35, 0.35);
      this.lastPointerX = event.clientX;
      this.lastPointerY = event.clientY;
    } else {
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      this.targetRotY = 0.25 + nx * 0.42;
      this.targetRotX = 0.06 + ny * 0.22;
    }
  }

  onPointerUp(): void {
    this.isDragging = false;
  }

  onPointerLeave(): void {
    this.isDragging = false;
    this.targetRotY = 0.25;
    this.targetRotX = 0.06;
  }

  private initThreeScene(): void {
    const container = this.containerRef.nativeElement;
    const canvas = this.canvasRef.nativeElement;
    const width = container.clientWidth || 520;
    const height = container.clientHeight || 480;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    this.camera.position.set(0, 0.35, this.variant === 'auth' ? 8.2 : 7.8);
    this.camera.lookAt(0, 0.15, 0);

    this.setupLighting();
    this.buildSculpture();
  }

  private setupLighting(): void {
    if (!this.scene) return;

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd1fae5, 1.45);
    hemiLight.position.set(0, 8, 0);
    this.scene.add(hemiLight);

    // Warm Champagne Key Light
    const keyLight = new THREE.DirectionalLight(0xfff5e0, 2.5);
    keyLight.position.set(5, 7, 6);
    this.scene.add(keyLight);

    // Crisp Emerald Rim Light
    const emeraldRim = new THREE.PointLight(0x10b981, 3.2, 16);
    emeraldRim.position.set(-4.5, 3.2, 3.5);
    this.scene.add(emeraldRim);

    // Warm Gold Accent Light
    const goldAccent = new THREE.PointLight(0xd4a64a, 2.6, 15);
    goldAccent.position.set(4.2, -2.2, 3.2);
    this.scene.add(goldAccent);

    // Soft Top Backlight for specular edges
    const backLight = new THREE.DirectionalLight(0xe0f2fe, 1.4);
    backLight.position.set(-2, 5, -5);
    this.scene.add(backLight);
  }

  private buildSculpture(): void {
    if (!this.scene) return;

    // Shared Curated Luxury Materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4a64a,
      metalness: 0.76,
      roughness: 0.22,
    });

    const emeraldMetalMat = new THREE.MeshStandardMaterial({
      color: 0x065f56,
      metalness: 0.52,
      roughness: 0.26,
    });

    const pearlMarbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.05,
      roughness: 0.16,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
    });

    const emeraldCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x065f56,
      emissiveIntensity: 0.32,
      metalness: 0.08,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.9,
    });

    const frostedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.04,
      roughness: 0.12,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.82,
    });

    const rootSculpture = new THREE.Group();
    this.rootSculpture = rootSculpture;
    rootSculpture.position.y = -0.1;
    this.scene.add(rootSculpture);

    // -------------------------------------------------------------------------
    // 1. ARCHITECTURAL STEPPED PEDESTAL & CENTRAL COLUMN
    // -------------------------------------------------------------------------
    const basePlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 1.52, 0.18, 48),
      pearlMarbleMat
    );
    basePlinth.position.y = -1.78;
    this.rootSculpture.add(basePlinth);

    const baseGoldRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.032, 16, 64),
      goldMat
    );
    baseGoldRing.rotation.x = Math.PI / 2;
    baseGoldRing.position.y = -1.7;
    this.rootSculpture.add(baseGoldRing);

    const upperPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 1.12, 0.22, 48),
      emeraldMetalMat
    );
    upperPlinth.position.y = -1.58;
    this.rootSculpture.add(upperPlinth);

    const collarRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.045, 16, 48),
      goldMat
    );
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = -1.44;
    this.rootSculpture.add(collarRing);

    // Main Vertical Pillar
    const mainPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.17, 2.75, 32),
      pearlMarbleMat
    );
    mainPillar.position.y = -0.08;
    this.rootSculpture.add(mainPillar);

    // Decorative Gold Fluted Rings along Pillar
    [-0.85, 0.0, 0.85].forEach((py) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 12, 32), goldMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = py;
      rootSculpture.add(ring);
    });

    // Fulcrum Hub at Top of Pillar
    const fulcrumHub = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 32), goldMat);
    fulcrumHub.position.y = 1.28;
    this.rootSculpture.add(fulcrumHub);

    // -------------------------------------------------------------------------
    // 2. LEVITATING AI EMERALD CRYSTAL CORE AT CROWN
    // -------------------------------------------------------------------------
    this.crystalCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      emeraldCrystalMat
    );
    this.crystalCore.position.y = 1.92;
    this.rootSculpture.add(this.crystalCore);

    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xd4a64a,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    this.crystalCage = new THREE.Mesh(new THREE.OctahedronGeometry(0.47, 0), cageMat);
    this.crystalCage.position.y = 1.92;
    this.rootSculpture.add(this.crystalCage);

    // -------------------------------------------------------------------------
    // 3. HARMONIC BALANCE BEAM & SUSPENDED SCALE PANS
    // -------------------------------------------------------------------------
    const balanceBeamGroup = new THREE.Group();
    this.balanceBeamGroup = balanceBeamGroup;
    balanceBeamGroup.position.y = 1.28;
    rootSculpture.add(balanceBeamGroup);

    const beamSpan = 1.72;
    const horizontalBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, beamSpan * 2, 24),
      goldMat
    );
    horizontalBeam.rotation.z = Math.PI / 2;
    balanceBeamGroup.add(horizontalBeam);

    // Left & Right Beam Finials
    [-beamSpan, beamSpan].forEach((bx) => {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 24), goldMat);
      finial.position.x = bx;
      balanceBeamGroup.add(finial);
    });

    // Helper to create a suspended scale pan assembly
    const createPanAssembly = (isLeft: boolean): THREE.Group => {
      const panGroup = new THREE.Group();
      panGroup.position.set(isLeft ? -beamSpan : beamSpan, 0, 0);

      const cordLength = 1.48;
      const panRadius = 0.56;
      const cordMat = new THREE.MeshStandardMaterial({
        color: 0xd4a64a,
        metalness: 0.7,
        roughness: 0.25,
      });

      // 3 suspension rods forming a pyramid to the pan rim
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3;
        const rx = Math.cos(angle) * (panRadius * 0.88);
        const rz = Math.sin(angle) * (panRadius * 0.88);

        const start = new THREE.Vector3(0, 0, 0);
        const end = new THREE.Vector3(rx, -cordLength, rz);
        const dir = new THREE.Vector3().subVectors(end, start);
        const len = dir.length();

        const rod = new THREE.Mesh(
          new THREE.CylinderGeometry(0.013, 0.013, len, 8),
          cordMat
        );
        rod.position.copy(start).add(end).multiplyScalar(0.5);
        rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        panGroup.add(rod);
      }

      // Scale Dish
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(panRadius, panRadius * 0.62, 0.11, 36),
        emeraldMetalMat
      );
      dish.position.y = -cordLength;
      panGroup.add(dish);

      const dishRim = new THREE.Mesh(
        new THREE.TorusGeometry(panRadius, 0.028, 14, 48),
        goldMat
      );
      dishRim.rotation.x = Math.PI / 2;
      dishRim.position.y = -cordLength + 0.05;
      panGroup.add(dishRim);

      // Glowing Legal Token resting in each pan
      const token = new THREE.Mesh(
        isLeft
          ? new THREE.DodecahedronGeometry(0.19, 0)
          : new THREE.IcosahedronGeometry(0.19, 0),
        isLeft ? emeraldCrystalMat : goldMat
      );
      token.position.y = -cordLength + 0.22;
      panGroup.add(token);

      return panGroup;
    };

    this.leftPanAssembly = createPanAssembly(true);
    this.rightPanAssembly = createPanAssembly(false);
    this.balanceBeamGroup.add(this.leftPanAssembly);
    this.balanceBeamGroup.add(this.rightPanAssembly);

    // -------------------------------------------------------------------------
    // 4. GYROSCOPIC AI RAG KNOWLEDGE ORBITS & VECTOR NODES
    // -------------------------------------------------------------------------
    this.outerOrbitRing = new THREE.Group();
    this.outerOrbitRing.position.y = 0.15;
    this.outerOrbitRing.rotation.x = 0.48;
    this.outerOrbitRing.rotation.z = -0.26;
    this.rootSculpture.add(this.outerOrbitRing);

    const orbitTorus1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.014, 12, 100),
      new THREE.MeshStandardMaterial({
        color: 0xd4a64a,
        metalness: 0.7,
        roughness: 0.25,
        transparent: true,
        opacity: 0.65,
      })
    );
    this.outerOrbitRing.add(orbitTorus1);

    // Add RAG Vector Nodes along Outer Ring + connecting neural lines
    const nodePositions: THREE.Vector3[] = [];
    const nodeCount = 8;
    for (let i = 0; i < nodeCount; i++) {
      const theta = (i / nodeCount) * Math.PI * 2;
      const pos = new THREE.Vector3(Math.cos(theta) * 2.55, Math.sin(theta) * 2.55, 0);
      nodePositions.push(pos);

      const nodeMesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(i % 2 === 0 ? 0.075 : 0.055, 0),
        i % 2 === 0 ? emeraldCrystalMat : goldMat
      );
      nodeMesh.position.copy(pos);
      this.outerOrbitRing.add(nodeMesh);
    }

    // Subtle Chord Lines linking RAG Vector Nodes
    const chordPoints: number[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const next = (i + 2) % nodeCount;
      chordPoints.push(
        nodePositions[i].x,
        nodePositions[i].y,
        nodePositions[i].z,
        nodePositions[next].x,
        nodePositions[next].y,
        nodePositions[next].z
      );
    }
    const chordGeo = new THREE.BufferGeometry();
    chordGeo.setAttribute('position', new THREE.Float32BufferAttribute(chordPoints, 3));
    const chordLines = new THREE.LineSegments(
      chordGeo,
      new THREE.LineBasicMaterial({
        color: 0x0d9488,
        transparent: true,
        opacity: 0.22,
      })
    );
    this.outerOrbitRing.add(chordLines);

    // Second Intersecting Emerald Orbit Ring
    this.innerOrbitRing = new THREE.Group();
    this.innerOrbitRing.position.y = 0.2;
    this.innerOrbitRing.rotation.x = -0.52;
    this.innerOrbitRing.rotation.y = 0.4;
    this.rootSculpture.add(this.innerOrbitRing);

    const orbitTorus2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.012, 12, 90),
      new THREE.MeshStandardMaterial({
        color: 0x0d9488,
        metalness: 0.4,
        roughness: 0.3,
        transparent: true,
        opacity: 0.48,
      })
    );
    this.innerOrbitRing.add(orbitTorus2);

    // -------------------------------------------------------------------------
    // 5. FLOATING FROSTED GLASS LEGAL DOCUMENT TABLETS
    // -------------------------------------------------------------------------
    const docConfigs = [
      { radius: 2.35, speed: 0.28, angle: 0.6, y: 1.05, bob: 0 },
      { radius: 2.45, speed: 0.24, angle: 2.7, y: -0.55, bob: 2.1 },
      { radius: 2.25, speed: 0.26, angle: 4.8, y: 0.65, bob: 4.2 },
    ];

    docConfigs.forEach((cfg) => {
      const docGroup = new THREE.Group();

      // Frosted Pearl Tablet Slab
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.6, 0.035), frostedGlassMat);
      docGroup.add(slab);

      // Gold Header Seal Strip
      const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.045), goldMat);
      headerBar.position.set(0, 0.19, 0.005);
      docGroup.add(headerBar);

      // Two Emerald Text Clause Bars
      [-0.01, -0.12].forEach((ly, idx) => {
        const clauseBar = new THREE.Mesh(
          new THREE.BoxGeometry(idx === 0 ? 0.3 : 0.22, 0.028, 0.042),
          emeraldMetalMat
        );
        clauseBar.position.set(idx === 0 ? 0 : -0.04, ly, 0.005);
        docGroup.add(clauseBar);
      });

      this.rootSculpture!.add(docGroup);
      this.floatingDocs.push({
        group: docGroup,
        orbitRadius: cfg.radius,
        orbitSpeed: cfg.speed,
        baseAngle: cfg.angle,
        baseY: cfg.y,
        bobOffset: cfg.bob,
      });
    });

    // -------------------------------------------------------------------------
    // 6. LUMINOUS AMBIENT KNOWLEDGE PARTICLES
    // -------------------------------------------------------------------------
    const pCount = 46;
    const pCoords = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 2.0 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      pCoords[i * 3] = r * Math.cos(phi) * Math.cos(theta);
      pCoords[i * 3 + 1] = r * Math.sin(phi) + 0.2;
      pCoords[i * 3 + 2] = r * Math.cos(phi) * Math.sin(theta);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pCoords, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x0b7a6e,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
    });
    this.particlePoints = new THREE.Points(pGeo, pMat);
    this.rootSculpture.add(this.particlePoints);
  }

  private setupResizeObserver(): void {
    const container = this.containerRef?.nativeElement;
    if (!container || typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        const height = entry.contentRect.height;
        if (width > 0 && height > 0 && this.renderer && this.camera) {
          this.camera.aspect = width / height;
          this.camera.updateProjectionMatrix();
          this.renderer.setSize(width, height);
        }
      }
    });
    this.resizeObserver.observe(container);
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    if (!this.renderer || !this.scene || !this.camera || !this.rootSculpture) return;

    const t = this.clock.getElapsedTime();

    // Smooth pointer damping + gentle idle drift
    const targetYWithDrag = this.targetRotY + this.dragOffsetY + Math.sin(t * 0.35) * 0.08;
    this.currentRotY += (targetYWithDrag - this.currentRotY) * 0.06;
    this.currentRotX += (this.targetRotX - this.currentRotX) * 0.06;

    this.rootSculpture.rotation.y = this.currentRotY;
    this.rootSculpture.rotation.x = this.currentRotX;

    // Harmonic Equilibrium Oscillation of the Balance Beam
    if (this.balanceBeamGroup && this.leftPanAssembly && this.rightPanAssembly) {
      const tilt = Math.sin(t * 1.1) * 0.068;
      this.balanceBeamGroup.rotation.z = tilt;
      // Keep suspended pans hanging vertically under gravity!
      this.leftPanAssembly.rotation.z = -tilt;
      this.rightPanAssembly.rotation.z = -tilt;
    }

    // Levitating Emerald AI Crystal Core & Wireframe Cage
    if (this.crystalCore && this.crystalCage) {
      const floatY = 1.92 + Math.sin(t * 1.8) * 0.06;
      this.crystalCore.position.y = floatY;
      this.crystalCore.rotation.y = t * 0.85;
      this.crystalCage.position.y = floatY;
      this.crystalCage.rotation.y = -t * 0.45;
      this.crystalCage.rotation.x = Math.sin(t * 0.7) * 0.25;
    }

    // Gyroscopic RAG Knowledge Rings
    if (this.outerOrbitRing) {
      this.outerOrbitRing.rotation.z = -0.26 + t * 0.16;
    }
    if (this.innerOrbitRing) {
      this.innerOrbitRing.rotation.z = t * -0.22;
    }

    // Orbiting Frosted Glass Legal Document Tablets
    for (const doc of this.floatingDocs) {
      const angle = doc.baseAngle + t * doc.orbitSpeed;
      doc.group.position.set(
        Math.cos(angle) * doc.orbitRadius,
        doc.baseY + Math.sin(t * 1.5 + doc.bobOffset) * 0.11,
        Math.sin(angle) * doc.orbitRadius * 0.55
      );
      doc.group.rotation.y = -angle + Math.PI / 4;
      doc.group.rotation.z = Math.sin(t + doc.bobOffset) * 0.08;
    }

    // Gentle Particle Drift
    if (this.particlePoints) {
      this.particlePoints.rotation.y = t * 0.06;
    }

    this.renderer.render(this.scene, this.camera);
  };

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.resizeObserver?.disconnect();

    if (this.scene) {
      this.scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
    }
    this.renderer?.dispose();
  }
}
