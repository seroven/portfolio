/** Funciones y datos que comparten todos los materiales del paisaje. */
export const header = /* glsl */ `
precision highp float;
in vec3 place;
uniform float time, night;
uniform vec3 light, lamps[4], sun;
uniform float sway;
uniform sampler2D cloudMold;
vec2 cloud(float id, vec2 q, float lod) {
  if (q.x<.02||q.x>.98||q.y<.02||q.y>.98)return vec2(0);
  vec2 a = vec2((mod(id, 2.)+q.x)*.25, 1.-(floor(id*.5)+1.-q.y)*.25);
  return vec2(textureLod(cloudMold, a, lod).x, textureLod(cloudMold, a+vec2(.5, 0), lod).x);
}
uniform sampler2D shadows, elevations;
uniform vec4 grid;
uniform float cell, smoothness;
uniform mat4 lightView;
uniform float material, tone;
uniform vec3 ripples[8];
uniform vec4 lighthouse;
float beam(vec2 p) {
  if (lighthouse.w<.5)return 0.;
  vec2 d = p-lighthouse.xy;
  float a = 0.;
  for (int k = 0; k<2; k++) {
    float g = lighthouse.z+float(k)*3.1416, c = cos(g)*d.x+sin(g)*d.y, q = abs(cos(g)*d.y-sin(g)*d.x)/(.5+max(c, 0.)*.13);
    if (c>.4)a = max(a, 1.-q);
  }
  return a;
}
layout(location = 0) out vec4 g0;
layout(location = 1) out vec4 g1;
float random(vec2 p) {
  p = fract(p*vec2(.1031, .1137));
  p+=dot(p, p.yx+33.33);
  return fract((p.x+p.y)*p.y*37.);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(random(i), random(i+vec2(1, 0)), f.x), mix(random(i+vec2(0, 1)), random(i+vec2(1, 1)), f.x), f.y);
}
float dither() {
  vec2 p = mod(floor(gl_FragCoord.xy), 4.);
  float a = mod(p.x, 2.), b = mod(p.y, 2.), e = floor(p.x/2.), f = floor(p.y/2.);
  return (4.*mod(2.*a+3.*b, 4.)+mod(2.*e+3.*f, 4.)+.5)/16.;
}
float litAt(vec3 n) {
  vec4 q = lightView*vec4(place+n*.03, 1.);
  q.xyz = q.xyz*.5+.5;
  return q.z-.0009>texture(shadows, q.xy).x?0.:1.;
}
float cloudShadow() {
  float c = noise(place.xz*.085+vec2(time*.035, time*.012))*.7+noise(place.xz*.2+vec2(time*.05, 4.))*.3;
  return smoothstep(.56, .62, c);
}
float heightAt(vec2 p) {
  vec2 u = (p-grid.xy)/cell;
  vec2 i = floor(u), f = fract(u);
  ivec2 m = ivec2(grid.zw)-1, a = clamp(ivec2(i), ivec2(0), m);
  return mix(mix(texelFetch(elevations, a, 0).x, texelFetch(elevations, a+ivec2(1, 0), 0).x, f.x), mix(texelFetch(elevations, a+ivec2(0, 1), 0).x, texelFetch(elevations, a+ivec2(1, 1), 0).x, f.x), f.y);
}
void paint(float r, float s, float flag, vec3 n) {
  g0 = vec4((r+.5)/16., (clamp(s, 0., 4.)+.5)/8., flag, 1.);
  g1 = vec4(n*.5+.5, 1.);
}
`;
