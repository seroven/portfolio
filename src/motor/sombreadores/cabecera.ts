/** Funciones y datos que comparten todos los materiales del paisaje. */
export const cabecera = /* glsl */ `
precision highp float;
in vec3 lugar;
uniform float tiempo, noche;
uniform vec3 luz, lamparas[4], sol;
uniform float balanceo;
uniform sampler2D moldeNubes;
vec2 nube(float id, vec2 q, float lod) {
  if (q.x<.02||q.x>.98||q.y<.02||q.y>.98)return vec2(0);
  vec2 a = vec2((mod(id, 2.)+q.x)*.25, 1.-(floor(id*.5)+1.-q.y)*.25);
  return vec2(textureLod(moldeNubes, a, lod).x, textureLod(moldeNubes, a+vec2(.5, 0), lod).x);
}
uniform sampler2D sombras, alturas;
uniform vec4 rejilla;
uniform float celda, lisura;
uniform mat4 vistaLuz;
uniform float material, tono;
uniform vec3 ondas[8];
uniform vec4 faro;
float haz(vec2 p) {
  if (faro.w<.5)return 0.;
  vec2 d = p-faro.xy;
  float a = 0.;
  for (int k = 0; k<2; k++) {
    float g = faro.z+float(k)*3.1416, c = cos(g)*d.x+sin(g)*d.y, q = abs(cos(g)*d.y-sin(g)*d.x)/(.5+max(c, 0.)*.13);
    if (c>.4)a = max(a, 1.-q);
  }
  return a;
}
layout(location = 0) out vec4 g0;
layout(location = 1) out vec4 g1;
float azar(vec2 p) {
  p = fract(p*vec2(.1031, .1137));
  p+=dot(p, p.yx+33.33);
  return fract((p.x+p.y)*p.y*37.);
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(azar(i), azar(i+vec2(1, 0)), f.x), mix(azar(i+vec2(0, 1)), azar(i+vec2(1, 1)), f.x), f.y);
}
float trama() {
  vec2 p = mod(floor(gl_FragCoord.xy), 4.);
  float a = mod(p.x, 2.), b = mod(p.y, 2.), e = floor(p.x/2.), f = floor(p.y/2.);
  return (4.*mod(2.*a+3.*b, 4.)+mod(2.*e+3.*f, 4.)+.5)/16.;
}
float iluminado(vec3 n) {
  vec4 q = vistaLuz*vec4(lugar+n*.03, 1.);
  q.xyz = q.xyz*.5+.5;
  return q.z-.0009>texture(sombras, q.xy).x?0.:1.;
}
float sombraNube() {
  float c = ruido(lugar.xz*.085+vec2(tiempo*.035, tiempo*.012))*.7+ruido(lugar.xz*.2+vec2(tiempo*.05, 4.))*.3;
  return smoothstep(.56, .62, c);
}
float alturaEn(vec2 p) {
  vec2 u = (p-rejilla.xy)/celda;
  vec2 i = floor(u), f = fract(u);
  ivec2 m = ivec2(rejilla.zw)-1, a = clamp(ivec2(i), ivec2(0), m);
  return mix(mix(texelFetch(alturas, a, 0).x, texelFetch(alturas, a+ivec2(1, 0), 0).x, f.x), mix(texelFetch(alturas, a+ivec2(0, 1), 0).x, texelFetch(alturas, a+ivec2(1, 1), 0).x, f.x), f.y);
}
void pintar(float r, float s, float flag, vec3 n) {
  g0 = vec4((r+.5)/16., (clamp(s, 0., 4.)+.5)/8., flag, 1.);
  g1 = vec4(n*.5+.5, 1.);
}
`;
