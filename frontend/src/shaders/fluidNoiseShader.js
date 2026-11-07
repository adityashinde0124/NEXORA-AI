/**
 * NEXORA AI - Procedural Fluid Noise WebGL2 Shader System
 * Features: Multi-octave FBM, Domain Warping, Pointer Reactive Distortion, Dynamic State Morphing
 */

export const vertexShaderSource = `#version 300 es
in vec2 position;
out vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const fragmentShaderSource = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_intensity;
uniform float u_speed;
uniform int u_state; // 0: Idle, 1: Listening, 2: Thinking, 3: Speaking, 4: Searching

// Permutation polynomial for Simplex/Perlin noise
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

// 2D Simplex Noise
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(vec3(i.xy, 0.0)).xy;
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= taylorInvSqrt(a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// Fractional Brownian Motion (4 octaves)
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * snoise(p * frequency);
    frequency *= 2.05;
    amplitude *= 0.48;
  }
  return value;
}

void main() {
  // Normalized aspect-ratio corrected coordinates
  vec2 st = gl_FragCoord.xy / u_resolution.xy;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 p = st * vec2(aspect, 1.0) * 1.8;

  // Animated time with speed scalar
  float t = u_time * u_speed * 0.15;

  // Pointer interaction & fluid warp
  vec2 pointerPos = u_pointer * vec2(aspect, 1.0) * 1.8;
  float distToPointer = length(p - pointerPos);
  float pointerInfluence = exp(-distToPointer * 3.2);

  // Dynamic state modulations
  vec2 stateDisplace = vec2(0.0);
  if (u_state == 1) {
    // Listening mode: subtle harmonic vibration
    stateDisplace = vec2(sin(u_time * 8.0) * 0.02, cos(u_time * 8.0) * 0.02);
  } else if (u_state == 2) {
    // Thinking mode: energetic swirl
    p += vec2(sin(t * 3.0), cos(t * 3.0)) * 0.08;
  } else if (u_state == 3) {
    // Speaking mode: rhythmic audio expansion
    p += (p - vec2(aspect * 0.9, 0.9)) * (sin(u_time * 6.0) * 0.04);
  }

  // Pointer fluid distortion
  p += normalize(p - pointerPos + 0.001) * pointerInfluence * 0.35 + stateDisplace;

  // Multi-tier Domain Warping for organic procedural clouds
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + vec2(t * 0.3, t * 0.2)),
    fbm(p + vec2(5.2, 1.3) + vec2(-t * 0.2, t * 0.35))
  );

  vec2 r = vec2(
    fbm(p + 3.0 * q + vec2(1.7, 9.2) + vec2(t * 0.4, -t * 0.2)),
    fbm(p + 3.0 * q + vec2(8.3, 2.8) + vec2(-t * 0.25, t * 0.3))
  );

  float f = fbm(p + 3.5 * r);

  // NEXORA AI Color Palette Constants
  vec3 cDeepBlack = vec3(0.031, 0.035, 0.051);  // #08090D
  vec3 cCharcoal  = vec3(0.067, 0.075, 0.102);  // #11131A
  vec3 cViolet    = vec3(0.608, 0.427, 1.0);    // #9B6DFF
  vec3 cPurple    = vec3(0.475, 0.157, 0.792);  // #7928CA
  vec3 cCyan      = vec3(0.302, 0.851, 1.0);    // #4DD9FF
  vec3 cBlue      = vec3(0.0, 0.439, 0.953);    // #0070F3
  vec3 cLavender  = vec3(0.847, 0.706, 0.996);  // #D8B4FE

  // State-specific color variations
  if (u_state == 1) {
    // Listening state: infuse warm magenta/red pulse
    cViolet = mix(cViolet, vec3(0.95, 0.25, 0.35), 0.45);
  } else if (u_state == 4) {
    // Searching state: electric cyan dominant
    cViolet = mix(cViolet, cCyan, 0.65);
    cPurple = mix(cPurple, cBlue, 0.6);
  }

  // Smooth multi-step color blending
  vec3 color = mix(cDeepBlack, cCharcoal, clamp(f * 2.0, 0.0, 1.0));
  color = mix(color, cPurple, clamp(length(q) * 1.2 - 0.2, 0.0, 1.0));
  color = mix(color, cViolet, clamp(length(r.x) * 1.5 - 0.3, 0.0, 1.0));
  color = mix(color, cCyan, clamp(pow(f, 2.5) * 1.8, 0.0, 1.0));

  // Crest Highlights (Soft lavender & white iridescence)
  float crest = smoothstep(0.72, 0.98, f);
  color = mix(color, cLavender, crest * 0.7);
  color += vec3(1.0) * smoothstep(0.92, 1.0, f) * 0.35;

  // Pointer localized glow
  color += cCyan * pointerInfluence * 0.35;

  // Edge vignette for dark cinema depth
  vec2 uvVignette = gl_FragCoord.xy / u_resolution.xy;
  float vignette = uvVignette.x * uvVignette.y * (1.0 - uvVignette.x) * (1.0 - uvVignette.y);
  vignette = clamp(pow(16.0 * vignette, 0.28), 0.0, 1.0);

  color *= vignette;

  // Apply intensity scalar (subtle in chat, bold in hero)
  color = mix(cDeepBlack, color, clamp(u_intensity, 0.0, 1.0));

  fragColor = vec4(color, 1.0);
}
`;
