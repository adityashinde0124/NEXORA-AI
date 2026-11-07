import { useEffect, useRef, useState, useCallback } from 'react';
import { vertexShaderSource, fragmentShaderSource } from '../shaders/fluidNoiseShader.js';

export const useShaderBackground = ({
  intensity = 0.85,
  speed = 0.35,
  state = 0, // 0: Idle, 1: Listening, 2: Thinking, 3: Speaking, 4: Searching
  reducedMotion = false,
} = {}) => {
  const canvasRef = useRef(null);
  const [isSupported, setIsSupported] = useState(true);

  // References for WebGL resources to prevent leaks
  const glRef = useRef(null);
  const programRef = useRef(null);
  const bufferRef = useRef(null);
  const animFrameRef = useRef(null);
  const uniformsRef = useRef({});

  // Interpolated pointer coordinates
  const pointerRef = useRef({
    currentX: 0.5,
    currentY: 0.5,
    targetX: 0.5,
    targetY: 0.5,
  });

  const timeRef = useRef(0);
  const isVisibleRef = useRef(true);

  // Setup WebGL2 Program
  const initWebGL = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      console.warn('⚠️ WebGL2 not supported on this device. Falling back to CSS ambient canvas.');
      setIsSupported(false);
      return false;
    }

    glRef.current = gl;

    // Helper to compile shader
    const createShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertShader = createShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragShader = createShader(gl.FRAGMENT_SHADER, fragmentShaderSource);

    if (!vertShader || !fragShader) {
      setIsSupported(false);
      return false;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Shader link error:', gl.getProgramInfoLog(program));
      setIsSupported(false);
      return false;
    }

    programRef.current = program;

    // We can safely delete the shaders after linking to save GPU memory
    gl.deleteShader(vertShader);
    gl.deleteShader(fragShader);

    // Full-screen quad geometry: 2 triangles
    const quadVertices = new Float32Array([
      -1.0, -1.0,
       1.0, -1.0,
      -1.0,  1.0,
      -1.0,  1.0,
       1.0, -1.0,
       1.0,  1.0,
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);
    bufferRef.current = buffer;

    const posLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Query and cache uniform locations
    uniformsRef.current = {
      u_time: gl.getUniformLocation(program, 'u_time'),
      u_resolution: gl.getUniformLocation(program, 'u_resolution'),
      u_pointer: gl.getUniformLocation(program, 'u_pointer'),
      u_intensity: gl.getUniformLocation(program, 'u_intensity'),
      u_speed: gl.getUniformLocation(program, 'u_speed'),
      u_state: gl.getUniformLocation(program, 'u_state'),
    };

    return true;
  }, []);

  // Main Render Loop
  useEffect(() => {
    if (reducedMotion) return;

    const initialized = initWebGL();
    if (!initialized) return;

    const canvas = canvasRef.current;
    const gl = glRef.current;
    const program = programRef.current;
    const uniforms = uniformsRef.current;

    let lastTime = performance.now();

    const render = (now) => {
      if (!isVisibleRef.current) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      const delta = (now - lastTime) * 0.001;
      lastTime = now;
      timeRef.current += delta;

      // Pointer coordinate smoothing (lerp factor 0.06)
      const p = pointerRef.current;
      p.currentX += (p.targetX - p.currentX) * 0.06;
      p.currentY += (p.targetY - p.currentY) * 0.06;

      gl.useProgram(program);

      // Update uniforms
      gl.uniform1f(uniforms.u_time, timeRef.current);
      gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height);
      gl.uniform2f(uniforms.u_pointer, p.currentX, 1.0 - p.currentY); // Invert Y for GL
      gl.uniform1f(uniforms.u_intensity, intensity);
      gl.uniform1f(uniforms.u_speed, speed);
      gl.uniform1i(uniforms.u_state, state);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    // Resize handling with DPR capping for high performance
    const handleResize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // Cap at 1.5x for 60fps
      const displayWidth = Math.floor(window.innerWidth * dpr);
      const displayHeight = Math.floor(window.innerHeight * dpr);

      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });

    // Pointer move handling (Mouse & Touch)
    const handlePointerMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      pointerRef.current.targetX = clientX / window.innerWidth;
      pointerRef.current.targetY = clientY / window.innerHeight;
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });

    // Page Visibility handling (suspends WebGL render when tab is inactive)
    const handleVisibilityChange = () => {
      isVisibleRef.current = !document.hidden;
      if (isVisibleRef.current) {
        lastTime = performance.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // WebGL Context Loss & Restoration
    const handleContextLost = (e) => {
      e.preventDefault();
      console.warn('WebGL context lost. Pausing shader animation.');
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };

    const handleContextRestored = () => {
      console.log('WebGL context restored. Rebuilding shader pipeline.');
      initWebGL();
      animFrameRef.current = requestAnimationFrame(render);
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    // Cleanup resources
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (canvas) {
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      }

      if (gl) {
        if (bufferRef.current) gl.deleteBuffer(bufferRef.current);
        if (programRef.current) gl.deleteProgram(programRef.current);
      }
    };
  }, [reducedMotion, intensity, speed, state, initWebGL]);

  return {
    canvasRef,
    isSupported,
  };
};
