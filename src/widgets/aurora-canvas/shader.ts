export const VERTEX_SHADER = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const FRAGMENT_SHADER = /* glsl */ `
  uniform vec2 uResolution;
  uniform vec2 uViewport;
  uniform float uPhase;
  uniform float uGrainTime;
  uniform float uBeatLift;
  uniform vec4 uShape;
  uniform vec4 uFlow;
  uniform vec3 uColors[4];

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  vec3 spectralColor(float position) {
    vec3 color = mix(uColors[0], uColors[1], smoothstep(0.09, 0.34, position));
    color = mix(color, uColors[2], smoothstep(0.35, 0.67, position));
    return mix(color, uColors[3], smoothstep(0.76, 1.0, position));
  }

  vec3 ribbon(float distance, float width, float x, float offset) {
    float position = distance / width;
    float edge = 1.0 - smoothstep(0.42, 1.4, abs(position));
    float glow = 1.0 - smoothstep(0.2, 2.0, abs(position));
    float refraction = sin(x * 3.3 + offset - uPhase) * uFlow.w;
    float colorBand = 0.5 + 0.5 * sin(position * 4.1 + refraction * 2.0 + offset);
    vec3 color = spectralColor(colorBand);
    float highlight = 1.0 - smoothstep(0.045, 0.23, abs(position + 0.13 - refraction));
    return color * (edge * 0.82 + glow * 0.13)
      + uColors[3] * highlight * edge * 0.18;
  }

  float displacement(float x, float phase) {
    float primary = sin(x * uFlow.x + phase);
    float fold = sin(x * (uFlow.x * 2.4 + 0.9) - phase * 2.0 + primary * 1.5);
    return primary * (uShape.x + uBeatLift) + fold * uShape.z
      + (x * x - 0.45) * uFlow.y + x * uFlow.z;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    float aspect = uViewport.x / uViewport.y;
    float x = (uv.x * 2.0 - 1.0) * mix(0.72, 1.0, smoothstep(0.55, 1.8, aspect));
    float width = (uShape.y + uBeatLift * 0.24) * (0.85 + 0.28 * cos(x * uFlow.x - uPhase));

    float upper = uv.y - (0.94 + displacement(x, uPhase));
    float lower = (0.065 - displacement(x, uPhase + 1.9) * 0.90) - uv.y;
    vec3 color = vec3(0.064, 0.058, 0.070);
    color += ribbon(upper, width, x, 0.1) * 0.90;
    color += ribbon(lower, width * 1.15, x, 0.6);

    // Sample in CSS pixels to keep the grain visible even when the buffer is scaled down.
    vec2 grainCell = floor(uv * uViewport / 1.35);
    float grainFrame = floor(uGrainTime * 24.0);
    float animatedGrain = hash(grainCell + grainFrame * vec2(17.0, 29.0)) - 0.5;
    float fineGrain = hash(floor(uv * uViewport)) - 0.5;
    float luminance = dot(color, vec3(0.2126, 0.7152, 0.0722));
    float grain = animatedGrain * mix(0.090, 0.205, smoothstep(0.06, 0.55, luminance))
      + fineGrain * 0.040;
    color += grain * 0.55;
    gl_FragColor = vec4(color, 1.0);
  }
`;
