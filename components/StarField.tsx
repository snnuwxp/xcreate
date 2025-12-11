import React, { useEffect, useRef } from 'react';
import { Star } from '../types';

interface StarFieldProps {
  speedMultiplier: number; // 1 for normal, 20+ for warp
}

const StarField: React.FC<StarFieldProps> = ({ speedMultiplier }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const animationFrameRef = useRef<number>(0);
  const speedRef = useRef<number>(0); // Internal smoothed speed
  const timeRef = useRef<number>(0);

  // Initialize stars
  const initStars = (width: number, height: number, count: number) => {
    const stars: Star[] = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width * 2,
        y: (Math.random() - 0.5) * height * 2,
        z: Math.random() * width,
        pz: Math.random() * width, // Previous z
        color: Math.random() > 0.9 ? '#a5f3fc' : '#ffffff', // Occasional cyan star
        size: Math.random() * 2
      });
    }
    return stars;
  };

  const drawBlackHole = (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
      const cx = width / 2;
      const cy = height / 2;
      // Responsive size, but cap it so it doesn't dominate mobile too much
      const baseRadius = Math.min(width, height) * 0.12; 
      
      // Calculate rotation for the accretion disk texture
      const rotationSpeed = 0.2;
      const angle = time * rotationSpeed;

      // --- CONFIGURATION ---
      // We simulate 3D by drawing:
      // 1. Lensed Disk (The "Halo" visible above/below due to gravity)
      // 2. Back Accretion Disk (Behind the sphere)
      // 3. Event Horizon (The Sphere)
      // 4. Front Accretion Disk (In front of the sphere)
      
      // Tilt of the disk relative to viewer
      const tilt = 0.15; // vertical scaling factor (0.15 = very flat ellipse)

      // --- 1. LENSED DISC (The "Einstein Ring" Halo) ---
      // This represents the part of the disk *behind* the black hole, warped into a ring.
      ctx.save();
      ctx.translate(cx, cy);
      
      const haloGradient = ctx.createRadialGradient(0, 0, baseRadius * 1.1, 0, 0, baseRadius * 1.5);
      haloGradient.addColorStop(0, 'rgba(255, 150, 50, 0)');
      haloGradient.addColorStop(0.2, 'rgba(255, 200, 100, 0.4)'); // Bright inner ring
      haloGradient.addColorStop(1, 'rgba(200, 50, 0, 0)');

      ctx.fillStyle = haloGradient;
      ctx.beginPath();
      ctx.arc(0, 0, baseRadius * 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();


      // --- 2. BACK ACCRETION DISK (Behind) ---
      // We draw the upper half of the ellipse mostly, simulating the back.
      // But purely drawing back half is enough.
      ctx.save();
      ctx.translate(cx, cy);
      // Slight rotation of the disk plane itself (optional, keeps it horizontal for stability)
      // ctx.rotate(Math.PI / 12); 

      const numRings = 20;
      for (let i = 0; i < numRings; i++) {
        const progress = i / numRings;
        const radius = baseRadius * 2.2 + (baseRadius * 3 * progress);
        const opacity = (1 - progress) * 0.3; // Fade out outwards
        
        // Dynamic wobble
        const wobble = Math.sin(time * 2 + i) * 5;

        ctx.beginPath();
        // Draw the top half (back)
        ctx.ellipse(0, 0, radius, radius * tilt, 0, Math.PI, 0); 
        
        // Color variation for "plasma"
        const isBright = (i + Math.floor(time * 10)) % 3 === 0;
        ctx.strokeStyle = isBright 
            ? `rgba(255, 220, 150, ${opacity})` 
            : `rgba(200, 80, 20, ${opacity * 0.5})`;
            
        ctx.lineWidth = 4 + (progress * 10); // Thicker outer rings
        ctx.stroke();
      }
      ctx.restore();


      // --- 3. EVENT HORIZON (The Shadow) ---
      ctx.save();
      ctx.translate(cx, cy);
      
      // Outer glow of the event horizon (Photon sphere)
      ctx.shadowBlur = 20;
      ctx.shadowColor = 'rgba(255, 200, 100, 0.5)';
      
      ctx.beginPath();
      ctx.fillStyle = '#000000';
      ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
      ctx.fill();
      
      // Remove shadow for inner details
      ctx.shadowBlur = 0;

      // Inner "Absolute Nothingness"
      ctx.beginPath();
      ctx.fillStyle = '#000000';
      ctx.arc(0, 0, baseRadius * 0.98, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();


      // --- 4. FRONT ACCRETION DISK (Foreground) ---
      // This crosses *over* the black hole.
      ctx.save();
      ctx.translate(cx, cy);
      
      for (let i = 0; i < numRings; i++) {
        const progress = i / numRings;
        const radius = baseRadius * 2.2 + (baseRadius * 3 * progress);
        const opacity = (1 - progress) * 0.5; // Slightly brighter in front
        
        ctx.beginPath();
        // Draw the bottom half (front)
        // We clip the arc slightly so it looks like it goes behind at the edges? 
        // No, standard ellipse arc is fine.
        ctx.ellipse(0, 0, radius, radius * tilt, 0, 0, Math.PI); 
        
        // Doppler Beaming Effect: Left side approaching (Blue/Bright), Right side receding (Red/Dim)
        const gradient = ctx.createLinearGradient(-radius, 0, radius, 0);
        gradient.addColorStop(0, `rgba(200, 240, 255, ${opacity * 1.5})`); // Blue/White hot left
        gradient.addColorStop(0.3, `rgba(255, 200, 100, ${opacity})`);
        gradient.addColorStop(1, `rgba(150, 40, 0, ${opacity * 0.4})`); // Red/Dim right
        
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3 + (progress * 8);
        ctx.stroke();
      }
      
      // Add a bright "main" ring for definition
      ctx.beginPath();
      ctx.ellipse(0, 0, baseRadius * 2.8, baseRadius * 2.8 * tilt, 0, 0, Math.PI);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const starCount = 800;
    starsRef.current = initStars(width, height, starCount);

    // Initial base speed
    speedRef.current = 2;

    const render = () => {
      timeRef.current += 0.01;
      
      // Smoothly interpolate speed towards target (warp effect easing)
      const targetSpeed = 2 * speedMultiplier;
      speedRef.current += (targetSpeed - speedRef.current) * 0.05;

      // Clear canvas
      // We use a slight fade for trails if warping, but solid clear for crisp BH
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      
      // Draw Black Hole (Background Layer effectively, though we fake depth)
      drawBlackHole(ctx, width, height, timeRef.current);

      // Draw Stars
      const cx = width / 2;
      const cy = height / 2;
      const speed = speedRef.current;

      starsRef.current.forEach((star) => {
        // Move star closer
        star.pz = star.z; // Store previous Z
        star.z -= speed;

        // Reset if behind camera
        if (star.z <= 1) {
          star.z = width;
          star.pz = width;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        const k = 128.0 / star.z * 500; // Perspective scale
        const px = star.x * (128.0 / star.z) + cx;
        const py = star.y * (128.0 / star.z) + cy;

        // Calculate trail (previous position)
        const pk = 128.0 / star.pz * 500;
        const ppx = star.x * (128.0 / star.pz) + cx;
        const ppy = star.y * (128.0 / star.pz) + cy;

        // Draw
        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const s = (1 - star.z / width) * star.size; // Size based on proximity
          const alpha = (1 - star.z / width); // Opacity based on proximity

          ctx.beginPath();
          ctx.strokeStyle = star.color;
          ctx.lineWidth = s * (speed > 10 ? 0.5 : 1); // Thinner lines at warp speed
          ctx.lineCap = 'round';
          ctx.globalAlpha = alpha;

          if (speed > 5) {
            // Warp Lines
            ctx.moveTo(px, py);
            ctx.lineTo(ppx, ppy);
            ctx.stroke();
          } else {
            // Dots
            ctx.fillStyle = star.color;
            ctx.arc(px, py, s, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1.0;
        }
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      starsRef.current = initStars(width, height, starCount);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [speedMultiplier]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none"
    />
  );
};

export default StarField;