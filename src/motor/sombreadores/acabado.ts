/** Último paso: contornos, paleta y las nubes de la entrada. */
export const acabado = /* glsl */ `
precision highp float;
out vec4 o;
uniform sampler2D colores, normales, profundidades;
uniform vec3 paleta[50];
uniform vec4 entrada;
float distancia(ivec2 p) {
  return texelFetch(profundidades, clamp(p, ivec2(0), textureSize(profundidades, 0)-1), 0).x*LEJOS;
}
vec3 normal(ivec2 p) {
  return texelFetch(normales, clamp(p, ivec2(0), textureSize(profundidades, 0)-1), 0).xyz*2.-1.;
}
float marca(ivec2 p) {
  return texelFetch(colores, clamp(p, ivec2(0), textureSize(profundidades, 0)-1), 0).z;
}
float azar(vec2 p) {
  uvec2 q = uvec2(ivec2(floor(p+.001)))*uvec2(1597334677u, 3812015801u);
  uint n = (q.x^q.y)*1597334677u;
  n^=n>>15;
  n*=2246822519u;
  return float(n>>8)/16777216.;
}
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(azar(i), azar(i+vec2(1, 0)), f.x), mix(azar(i+vec2(0, 1)), azar(i+vec2(1, 1)), f.x), f.y);
}
float bola(vec2 p) {
  vec2 i = floor(p);
  float d = 9.;
  for (int x = -1; x<2; x++)for (int y = -1; y<2; y++) {
    vec2 c = i+vec2(x, y);
    d = min(d, length(p-c-vec2(azar(c), azar(c+71.)))/(.62+.5*azar(c+19.)));
  }
  return 1.-d;
}
float densidad(vec2 p) {
  p.y*=1.25;
  p+=vec2(ruido(p*1.7+30.), ruido(p*1.7+60.))*.35;
  return ruido(p*.7)*.5+bola(p*1.15)*.5+bola(p*2.9+9.)*.13;
}
/* la entrada: masas de nube a cinco distancias que la cámara atraviesa, más niebla y viento */
int nubes(int i, vec2 p, vec2 px) {
  vec2 m = mod(px, 4.);
  float B = (4.*mod(2.*mod(m.x, 2.)+3.*mod(m.y, 2.), 4.)+mod(2.*floor(m.x/2.)+3.*floor(m.y/2.), 4.)+.5)/16., q = entrada.x, T = q*4.2, go = q*q*(3.-2.*q)*2.6;
  for (int k = 5; k>=0; k--) {
    float K = float(k), z = .40+(5.-K)*.40;
    z = z-go;
    if (z<.03)continue;
    vec2 u = (p-vec2(.02, -.05))*z*2.3+vec2(K*13.7-p.x/(abs(p.x)+.3)*q*q*.9*z+T*.10*(1.+K*.25), K*5.3);
    vec2 c = (p+vec2(.05, .05))*vec2(.8, 1.15);
    float th = .30+(.30+q*.62)*exp(-dot(c, c)*8.)+q*.17, d = densidad(u), near = smoothstep(.42, .03, z);
    /* al cruzar una masa se deshace en niebla: el borde pasa de nítido a tramado */
    if (d>th+near*.42+(B-.5)*(.05+near*.7)) {
      float l = d-densidad(u+vec2(-.13, .2))+(B-.5)*(.06+near*.2)-K*.026*(1.-near);
      float s = l>-.03?4.:l>-.17?3.:2.;
      if (s<2.5&&d<th+.06)s = 3.;
      i = int(s);
    }
  }
  /* jirones de niebla que cruzan arrastrados por el viento */
  float a = smoothstep(1., .45, q)*smoothstep(0., .12, q), r = 1.+length(p)*.5;
  vec2 f = p/r*(1.7-q*.9);
  float n = ruido(vec2(f.x*1.5-T*1.5+7., f.y*6.+ruido(f*2.+T*.3)*1.6))*.62+ruido(vec2(f.x*4.-T*3.4, f.y*15.+40.))*.38;
  if (n>1.02-a*.56+B*.26)i = n>1.13-a*.56+B*.2?4:3;
  float row = floor(px.y/2.), w = azar(vec2(row, 3.));
  if (w>.93&&ruido(vec2(p.x*1.9-T*(3.6+w*4.)+floor(w*9e3), row))>.70+q*q*.4)i = 4;
  return i;
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 g = texelFetch(colores, p, 0);
  float r = floor(g.x*16.), s = floor(g.y*8.), d = distancia(p);
  if (g.z<.9) {
    float e = max(max(distancia(p+ivec2(1, 0)), distancia(p-ivec2(1, 0))), max(distancia(p+ivec2(0, 1)), distancia(p-ivec2(0, 1))))-d;
    vec3 m = normal(p), b = normal(p-ivec2(0, 1));
    bool land = g.z>.3;
    if (m.y>.55&&b.y<.45&&marca(p-ivec2(0, 1))<.9&&abs(distancia(p-ivec2(0, 1))-d)<.6)s = min(4., s+1.);
    else if (e>(land?.42:.3))s = land?min(s, m.y>.5?2.:0.):0.;
  }
  int i = int(r)*5+int(clamp(s, 0., 4.));
  if (entrada.x<1.)i = nubes(i, vec2(p)/entrada.w-vec2(entrada.z*.5, .5), vec2(p));
  o = vec4(paleta[i], 1.);
}
`;
