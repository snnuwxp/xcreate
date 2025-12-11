import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Shaders for Accretion Disk ---
const diskVertexShader = `
varying vec2 vUv;
varying vec3 vPos;
void main() {
  vUv = uv;
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const diskFragmentShader = `
varying vec2 vUv;
varying vec3 vPos;
uniform float uTime;
uniform vec3 uColorInner;
uniform vec3 uColorOuter;

// Simple noise function
float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

void main() {
    // Polar coordinates
    vec2 center = vec2(0.5, 0.5);
    vec2 pos = vUv - center;
    float r = length(pos) * 2.0; // Radius 0 to 1
    float angle = atan(pos.y, pos.x);

    // Swirling animation
    float swirl = angle + 10.0 / (r + 0.1) - uTime * 2.0;
    
    // Generate plasma noise pattern
    float n = noise(vec2(r * 10.0 - uTime, swirl));
    float n2 = noise(vec2(r * 20.0, swirl * 2.0 + uTime));
    
    // Mix noise
    float intensity = n * 0.5 + n2 * 0.5;
    
    // Ring definition (fade out edges)
    float alpha = smoothstep(0.3, 0.4, r) * (1.0 - smoothstep(0.9, 1.0, r));
    
    // Doppler/Color gradient
    vec3 color = mix(uColorInner, uColorOuter, r);
    
    // Add brightness variation
    color += vec3(intensity * 1.5);

    gl_FragColor = vec4(color, alpha * intensity);
}
`;

const ThreeScene: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    // Deep space fog for depth
    scene.fog = new THREE.FogExp2(0x050510, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 3, 14);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    // PBR lighting correct
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mountRef.current.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 50;

    // --- Lighting ---
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5); // Soft white light
    scene.add(ambientLight);

    // Point light representing the energy of the accretion disk
    const diskLight = new THREE.PointLight(0xffaa00, 2, 50);
    diskLight.position.set(2, 2, 2);
    scene.add(diskLight);
    
    const blueLight = new THREE.PointLight(0x0088ff, 2, 50);
    blueLight.position.set(-2, -2, -2);
    scene.add(blueLight);

    // --- 1. The Black Hole ---
    const blackHoleGroup = new THREE.Group();
    scene.add(blackHoleGroup);

    // Event Horizon (The Sphere)
    const sphereGeo = new THREE.SphereGeometry(2, 64, 64);
    const sphereMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const eventHorizon = new THREE.Mesh(sphereGeo, sphereMat);
    blackHoleGroup.add(eventHorizon);

    // Accretion Disk (Custom Shader)
    const diskGeo = new THREE.PlaneGeometry(14, 14, 64, 64);
    const diskUniforms = {
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color(0xff8800) }, // Orange
      uColorOuter: { value: new THREE.Color(0x0088ff) }  // Blue
    };
    const diskMat = new THREE.ShaderMaterial({
      vertexShader: diskVertexShader,
      fragmentShader: diskFragmentShader,
      uniforms: diskUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    
    const accretionDisk = new THREE.Mesh(diskGeo, diskMat);
    accretionDisk.rotation.x = -Math.PI / 2.3; // Tilt it
    blackHoleGroup.add(accretionDisk);

    // Vertical Halo (Simulating the bent light from the back)
    const haloGeo = new THREE.PlaneGeometry(12, 12, 64, 64);
    const haloMat = diskMat.clone();
    haloMat.uniforms = {
        uTime: diskUniforms.uTime,
        uColorInner: { value: new THREE.Color(0xffaa55) },
        uColorOuter: { value: new THREE.Color(0x0044aa) }
    };
    const haloDisk = new THREE.Mesh(haloGeo, haloMat);
    // Position it vertically behind/around
    haloDisk.position.z = -0.5;
    haloDisk.scale.set(1.1, 1.1, 1);
    // Look at camera mostly, but we'll stick it to the group
    blackHoleGroup.add(haloDisk);


    // --- 2. The Space Cat ---
    // catWrapper handles global position and facing the black hole
    const catWrapper = new THREE.Group();
    catWrapper.position.set(6, 2, 4); 
    scene.add(catWrapper);
    
    // Look at the center (Black Hole)
    // In Three.js, lookAt makes the +Z axis point to the target.
    // So catWrapper's +Z points to (0,0,0).
    catWrapper.lookAt(0, 0, 0);

    // catGroup holds the mesh parts
    const catGroup = new THREE.Group();
    catWrapper.add(catGroup);

    // ROTATION ADJUSTMENT:
    // Cat model is built along X axis: Head at -X, Tail at +X.
    // We want Head to face AWAY from Black Hole.
    // catWrapper +Z points TO Black Hole.
    // So we want Head (-X) to point to catWrapper -Z.
    // And Tail (+X) to point to catWrapper +Z.
    // Rotating -90 deg (or -PI/2) around Y axis transforms +X axis to +Z axis.
    catGroup.rotation.y = -Math.PI / 2;

    // Add a dedicated light for the cat so it's always visible
    const catLight = new THREE.PointLight(0xffffff, 3, 15);
    catLight.position.set(0, 2, 2); 
    catGroup.add(catLight);

    // === MATERIALS UPDATE ===
    // Pink Fur as requested
    const catMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xff69b4, // Hot Pink / Vibrant Pink
        emissive: 0xaa0055, // Deep pink glow for depth
        emissiveIntensity: 0.2,
        roughness: 0.5, // Softer, less plastic
        metalness: 0.1
    });
    const whiteFurMat = new THREE.MeshStandardMaterial({ 
        color: 0xffffff,
        emissive: 0x444444, // Brighter white in the dark
        roughness: 0.5
    });

    // Body
    const bodyGeo = new THREE.CapsuleGeometry(0.5, 1.2, 4, 8);
    const body = new THREE.Mesh(bodyGeo, catMaterial);
    body.rotation.z = Math.PI / 2;
    catGroup.add(body);

    // Head
    const headGeo = new THREE.SphereGeometry(0.6, 16, 16);
    const head = new THREE.Mesh(headGeo, catMaterial);
    head.position.set(-0.9, 0.2, 0);
    catGroup.add(head);

    // Ears
    const earGeo = new THREE.ConeGeometry(0.15, 0.3, 4);
    const earL = new THREE.Mesh(earGeo, catMaterial);
    earL.position.set(-0.9, 0.7, 0.2);
    earL.rotation.z = -0.2;
    earL.rotation.x = 0.2;
    catGroup.add(earL);
    
    const earR = new THREE.Mesh(earGeo, catMaterial);
    earR.position.set(-0.9, 0.7, -0.2);
    earR.rotation.z = -0.2;
    earR.rotation.x = -0.2;
    catGroup.add(earR);

    // --- CROWN ---
    const crownGroup = new THREE.Group();
    // Position on top of head (-0.9, 0.2, 0) + offset in Y
    crownGroup.position.set(-0.9, 0.75, 0);
    crownGroup.rotation.z = -0.1; // Slight tilt back
    catGroup.add(crownGroup);

    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        roughness: 0.1,
        metalness: 0.9,
        emissive: 0xaa6600,
        emissiveIntensity: 0.2
    });

    // Crown Base
    const crownBaseGeo = new THREE.CylinderGeometry(0.25, 0.22, 0.1, 16, 1, true);
    const crownBase = new THREE.Mesh(crownBaseGeo, goldMat);
    crownGroup.add(crownBase);

    // Crown Spikes
    for(let i=0; i<5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const spikeGeo = new THREE.ConeGeometry(0.04, 0.15, 4);
        const spike = new THREE.Mesh(spikeGeo, goldMat);
        // Position on the rim of the base
        spike.position.set(Math.cos(angle) * 0.25, 0.1, Math.sin(angle) * 0.25);
        crownGroup.add(spike);
    }

    // --- Vivid Eyes ---
    const eyeGeo = new THREE.SphereGeometry(0.12, 16, 16);
    // Vivid Neon Green with high emissive for glow
    const eyeMat = new THREE.MeshStandardMaterial({ 
        color: 0x39ff14, 
        emissive: 0x39ff14,
        emissiveIntensity: 1.5,
        roughness: 0.2
    });
    
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-1.38, 0.3, 0.2);
    eyeL.scale.set(0.5, 1, 1); // Cat slit eye effect
    catGroup.add(eyeL);
    
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(-1.38, 0.3, -0.2);
    eyeR.scale.set(0.5, 1, 1); // Cat slit eye effect
    catGroup.add(eyeR);

    // Collar (Green Glowing)
    const collarGeo = new THREE.TorusGeometry(0.52, 0.05, 8, 20);
    const collarMat = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.set(-0.6, 0, 0);
    collar.rotation.y = Math.PI / 2;
    catGroup.add(collar);

    // Limbs (For animation)
    const limbGeo = new THREE.CapsuleGeometry(0.15, 0.5, 4, 8);
    
    // Helper to create limb - using whiteFurMat for "socks" look
    const createLimb = (x: number, y: number, z: number) => {
        const limb = new THREE.Mesh(limbGeo, whiteFurMat);
        limb.position.set(x, y, z);
        catGroup.add(limb);
        return limb;
    }
    
    const legFL = createLimb(-0.4, -0.4, 0.3);
    const legFR = createLimb(-0.4, -0.4, -0.3);
    const legBL = createLimb(0.4, -0.4, 0.3);
    const legBR = createLimb(0.4, -0.4, -0.3);

    // Tail
    const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.6, 0, 0),
        new THREE.Vector3(0.9, 0.3, 0),
        new THREE.Vector3(1.2, 0.1, 0),
    ]);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 10, 0.1, 8, false);
    const tail = new THREE.Mesh(tailGeo, catMaterial);
    catGroup.add(tail);

    // --- 3. The Galactic Starship (Star Trek Style) ---
    const shipGroup = new THREE.Group();
    // Position the ship ominously above/behind the cat
    shipGroup.position.set(15, 6, 8);
    shipGroup.lookAt(catWrapper.position);
    scene.add(shipGroup);

    // Materials - UPDATED FOR VISIBILITY
    const hullMat = new THREE.MeshStandardMaterial({ 
      color: 0xf0f4f8, // Bright Silver-White (was 0xddeeff)
      roughness: 0.2, 
      metalness: 0.8,
      emissive: 0x112233, // Slight blueish glow
      emissiveIntensity: 0.2 
    });
    const darkHullMat = new THREE.MeshStandardMaterial({ 
      color: 0x8899aa, // Lighter steel-grey (was 0x445566)
      roughness: 0.3, 
      metalness: 0.7 
    });
    const glowBlue = new THREE.MeshStandardMaterial({
      color: 0x00aaff,
      emissive: 0x00aaff,
      emissiveIntensity: 5,
      toneMapped: false
    });
    const glowRed = new THREE.MeshStandardMaterial({
      color: 0xff2200,
      emissive: 0xff2200,
      emissiveIntensity: 4,
      toneMapped: false
    });
    const glowCopper = new THREE.MeshStandardMaterial({
      color: 0xffaa00,
      emissive: 0xffaa00,
      emissiveIntensity: 2
    });

    // A. Saucer Section
    const saucerGeo = new THREE.CylinderGeometry(4.5, 4.5, 0.8, 64);
    // Scale it to be more disk-like
    const saucer = new THREE.Mesh(saucerGeo, hullMat);
    saucer.scale.set(1, 0.2, 1); 
    saucer.position.set(0, 1.5, 2); // Forward/Up relative to center of ship
    shipGroup.add(saucer);

    // Saucer Bridge Dome
    const bridgeGeo = new THREE.SphereGeometry(0.8, 32, 16, 0, Math.PI * 2, 0, Math.PI/2);
    const bridge = new THREE.Mesh(bridgeGeo, hullMat);
    bridge.scale.set(1, 0.4, 1);
    bridge.position.set(0, 0.2, 0); // Relative to saucer
    saucer.add(bridge);

    // Saucer Impulse Engine (Back glow)
    const impulseGeo = new THREE.BoxGeometry(1.5, 0.8, 0.2);
    const impulse = new THREE.Mesh(impulseGeo, glowRed);
    impulse.position.set(0, 0, 3.5); // Back of saucer
    saucer.add(impulse);

    // B. Engineering Hull (Secondary Hull)
    const engHullGeo = new THREE.CylinderGeometry(1.2, 0.6, 5, 32);
    const engHull = new THREE.Mesh(engHullGeo, hullMat);
    engHull.rotation.x = -Math.PI / 2; // Lay flat
    engHull.position.set(0, -1.5, -0.5); // Below and behind saucer
    shipGroup.add(engHull);

    // Deflector Dish (Front of Engineering Hull)
    const dishGeo = new THREE.CylinderGeometry(0.9, 0.1, 0.4, 32);
    const dish = new THREE.Mesh(dishGeo, glowCopper); // Or Blue depending on era
    dish.rotation.x = -Math.PI / 2; // Face forward
    dish.position.set(0, -1.5, 2.1); // Front of Eng Hull
    shipGroup.add(dish);

    // Deflector Glow Light
    const deflectorLight = new THREE.PointLight(0xffaa00, 2, 5);
    deflectorLight.position.set(0, -1.5, 3);
    shipGroup.add(deflectorLight);

    // C. Neck (Connecting Saucer to Engineering)
    const neckGeo = new THREE.BoxGeometry(1, 2, 2.5);
    const neck = new THREE.Mesh(neckGeo, hullMat);
    neck.rotation.x = 0.5; // Angled back
    neck.position.set(0, 0, 0.5);
    shipGroup.add(neck);

    // D. Warp Nacelles
    const nacelleGeo = new THREE.CylinderGeometry(0.5, 0.5, 8, 32);
    const nacelleL = new THREE.Mesh(nacelleGeo, hullMat);
    const nacelleR = new THREE.Mesh(nacelleGeo, hullMat);
    
    // Rotate them horizontal
    nacelleL.rotation.x = -Math.PI / 2;
    nacelleR.rotation.x = -Math.PI / 2;

    // Position (High and back)
    nacelleL.position.set(-3.5, 2.5, -2);
    nacelleR.position.set(3.5, 2.5, -2);

    shipGroup.add(nacelleL);
    shipGroup.add(nacelleR);

    // Bussard Collectors (Red Glowing Fronts)
    const bussardGeo = new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI*2, 0, Math.PI/2);
    const bussardL = new THREE.Mesh(bussardGeo, glowRed);
    const bussardR = new THREE.Mesh(bussardGeo, glowRed);
    
    bussardL.rotation.x = -Math.PI / 2;
    bussardR.rotation.x = -Math.PI / 2;
    
    bussardL.position.set(0, 4, 0); // End of cylinder
    bussardR.position.set(0, 4, 0);

    nacelleL.add(bussardL);
    nacelleR.add(bussardR);

    // Warp Grills (Blue Glowing Sides)
    const grillGeo = new THREE.BoxGeometry(1.1, 6, 0.1);
    const grillL = new THREE.Mesh(grillGeo, glowBlue);
    const grillR = new THREE.Mesh(grillGeo, glowBlue);

    // Inside/Outside faces of nacelles
    grillL.position.set(0, 0, 0); 
    grillL.rotation.y = Math.PI / 2; // Face sideways
    grillR.position.set(0, 0, 0);
    grillR.rotation.y = Math.PI / 2;
    
    nacelleL.add(grillL);
    nacelleR.add(grillR);
    
    // Nacelle Lights
    const nacelleLightL = new THREE.PointLight(0x00aaff, 3, 8);
    const nacelleLightR = new THREE.PointLight(0x00aaff, 3, 8);
    nacelleLightL.position.set(-3.5, 2.5, -2);
    nacelleLightR.position.set(3.5, 2.5, -2);
    shipGroup.add(nacelleLightL);
    shipGroup.add(nacelleLightR);

    // E. Pylons (Struts)
    const pylonGeo = new THREE.BoxGeometry(4, 0.2, 1.5);
    const pylon = new THREE.Mesh(pylonGeo, darkHullMat);
    pylon.position.set(0, 0.5, -2);
    // V-shape usually, but simpler flat bar works for "Constitution" refit style
    // Let's make angled pylons
    const pylonL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 1.5), darkHullMat);
    const pylonR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 1.5), darkHullMat);
    
    pylonL.position.set(-2, 0.5, -2);
    pylonL.rotation.z = 0.5; // Angle out
    
    pylonR.position.set(2, 0.5, -2);
    pylonR.rotation.z = -0.5; // Angle out

    shipGroup.add(pylonL);
    shipGroup.add(pylonR);
    
    // F. Windows (Particle System for Scale)
    const windowsGeo = new THREE.BufferGeometry();
    const windowCount = 200;
    const wPos = [];
    for(let i=0; i<windowCount; i++) {
       // Random points inside a volume approx the saucer size
       const theta = Math.random() * Math.PI * 2;
       const r = Math.random() * 4.4; // Slightly less than saucer radius
       wPos.push(r * Math.cos(theta), 1.5 + (Math.random()-0.5)*0.2, 2 + r * Math.sin(theta));
    }
    // Add some to engineering hull
    for(let i=0; i<100; i++) {
        const theta = Math.random() * Math.PI * 2;
        wPos.push(0.6 * Math.cos(theta), -1.5, -0.5 + (Math.random()*4 - 2)); // Along length
    }

    windowsGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
    const windowsMat = new THREE.PointsMaterial({ color: 0xffffaa, size: 0.05 });
    const windows = new THREE.Points(windowsGeo, windowsMat);
    shipGroup.add(windows);


    // --- 4. Particles (Starfield & Escape Trail) ---
    // Stars
    const starGeo = new THREE.BufferGeometry();
    const starCount = 2000;
    const posArray = new Float32Array(starCount * 3);
    for(let i=0; i < starCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 200; // Large spread
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const starMat = new THREE.PointsMaterial({
        size: 0.15,
        color: 0xffffff,
        transparent: true,
        opacity: 0.8
    });
    const starSystem = new THREE.Points(starGeo, starMat);
    scene.add(starSystem);

    // Escape Trail Particles (From Cat)
    const particleCount = 50;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    const pVelo = []; // Velocities
    
    for(let i=0; i<particleCount; i++) {
        pPos[i*3] = 0;
        pPos[i*3+1] = 0;
        pPos[i*3+2] = 0;
        // Particles move backwards (towards +X in cat space, which corresponds to +Z in wrapper space = towards BH)
        // because cat is moving forward (away from BH)
        pVelo.push({
            x: (Math.random() - 0.5) * 0.1,
            y: (Math.random() - 0.5) * 0.1,
            z: (Math.random() * 0.2) // Mostly positive Z (towards BH relative to cat)
        });
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
        color: 0x00ff00, // Green like collar
        size: 0.1,
        transparent: true,
        blending: THREE.AdditiveBlending
    });
    
    // We attach particles to catWrapper so they move with it (mostly) 
    // but simulation is usually world space. For simplicity, let's keep them local but animate them out.
    // Actually, local simulation is easier here.
    const escapeParticles = new THREE.Points(pGeo, pMat);
    catWrapper.add(escapeParticles);


    // --- Animation Loop ---
    const clock = new THREE.Clock();

    const animate = () => {
      const time = clock.getElapsedTime();

      // Rotate Black Hole Accretion Disk
      diskUniforms.uTime.value = time;
      haloMat.uniforms.uTime.value = time;
      blackHoleGroup.rotation.y = time * 0.05;

      // Rotate Stars slowly
      starSystem.rotation.y = time * 0.01;

      // Animate Cat (Struggling/Swimming)
      const wiggle = Math.sin(time * 10) * 0.3;
      legFL.rotation.x = wiggle;
      legFR.rotation.x = -wiggle;
      legBL.rotation.x = -wiggle;
      legBR.rotation.x = wiggle;
      
      // Float cat wrapper
      catWrapper.position.y = 2 + Math.sin(time * 0.8) * 0.5;
      
      // Struggle rotation
      catGroup.rotation.z = Math.sin(time * 2) * 0.1; 
      
      // Animate Starship
      shipGroup.position.y = 6 + Math.sin(time * 0.3) * 0.5; // Majestic slow hover
      // Slowly rotate ship to show off profile
      shipGroup.rotation.z = Math.sin(time * 0.2) * 0.05;

      // Pulse Bussard Collectors
      glowRed.emissiveIntensity = 3 + Math.sin(time * 10) * 1.5;
      // Pulse Warp Grills
      glowBlue.emissiveIntensity = 4 + Math.sin(time * 20) * 1;


      // Animate Particles (Trail)
      const positions = escapeParticles.geometry.attributes.position.array as Float32Array;
      for(let i=0; i<particleCount; i++) {
          // Particles originate from tail area (approx +0.6 X in catGroup space)
          // In wrapper space (due to -90 deg Y rot), +X cat is +Z wrapper.
          // So tail is at approx Z = +0.6 in wrapper space.
          
          positions[i*3] += pVelo[i].x;
          positions[i*3+1] += pVelo[i].y;
          positions[i*3+2] += pVelo[i].z + 0.05; // Constant flow backwards (towards BH)
          
          // Fade/Reset
          const dist = Math.abs(positions[i*3+2]); // Distance along Z
          
          if (dist > 3 || Math.random() > 0.98) {
              // Reset to tail position
              positions[i*3] = (Math.random()-0.5) * 0.2;
              positions[i*3+1] = (Math.random()-0.5) * 0.2;
              positions[i*3+2] = 0.5; // Start at tail
          }
      }
      escapeParticles.geometry.attributes.position.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      // Clean up geometries/materials if strictly needed
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0 bg-black" />;
};

export default ThreeScene;