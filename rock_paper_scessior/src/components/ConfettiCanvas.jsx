import React, { useEffect, useRef } from 'react';

const ConfettiCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class ConfettiParticle {
      constructor() {
        this.x = Math.random() * canvas.width;
        // Spawn above the screen at randomized offsets
        this.y = Math.random() * -150 - 20;
        this.size = Math.random() * 7 + 6; // random size
        this.color = `hsl(${Math.random() * 360}, 85%, 55%)`; // vibrant colors
        this.speedX = Math.random() * 4 - 2; // drift side to side
        this.speedY = Math.random() * 4 + 3; // fall speed
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 8 - 4; // spin speed
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
      }
    }

    const particles = [];
    const maxParticles = 180;
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new ConfettiParticle());
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let activeParticles = false;
      particles.forEach((p) => {
        p.update();
        p.draw();
        // Check if particle is still on-screen
        if (p.y < canvas.height + 20) {
          activeParticles = true;
        }
      });

      if (activeParticles) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 99999, // overlay above all elements
      }}
    />
  );
};

export default ConfettiCanvas;
