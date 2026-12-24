/** Cielo de la portada: sol, nubes y montañas lejanas. */
export const cielo = /* glsl */ `
vec3 n = vec3(0, 0, 1);
float b = trama(), q = distance(lugar.xy, sol.xy), y = lugar.y+b*2.-1.+(ruido(vec2(lugar.x*.05+tiempo*.01, lugar.y*.2))-.5)*4.;
float sr = CIELO, s = y<2.6?4.:y<6.4?3.:y<11.5?2.:y<18.?1.:0.;
vec2 e = lugar.xy-sol.xy;
float an = atan(e.y, e.x);
if (q<sol.z+1.5-b*1.5) {
  sr = NIEVE;
  s = 4.;
} else if (q<sol.z+3.6-b*2.6)s = 4.;
else if (ruido(vec2(an*7.+tiempo*.03, tiempo*.05))-q*.017>.585+b*.14)s = min(4., s+1.);
if (q<sol.z) {
  sr = NARANJA;
  s = lugar.y-sol.y+b*2.2>1.4?3.:4.;
  if (lugar.y-sol.y+b*2.2>4.2)s = 2.;
  s = max(s, 3.);
}
float ci = ruido(vec2(lugar.x*.06+tiempo*.02+lugar.y*.12, lugar.y*1.1))*.65+ruido(vec2(lugar.x*.3+tiempo*.03, lugar.y*2.6))*.35;
if (lugar.y>9.&&ci>.66+b*.1) {
  sr = NIEVE;
  s = 3.;
}
float lp = log2(max(1e-4, length(dFdx(lugar))));
for (int k = 0; k<3; k++) {
  float K = float(k), sc = k==0?8.5:k==1?16.:27., hy = k==0?1.9:k==1?7.2:14.2;
  float px = lugar.x+tiempo*(.07+K*.1)+K*41.+5., c0 = floor(px/sc);
  for (int i = -1; i<2; i++) {
    float c = c0+float(i), h = azar(vec2(c, K*7.+3.));
    if (h<.2)continue;
    float z = sc*(.72+.42*azar(vec2(c, K+51.))), cx = (c+.5+(azar(vec2(c, K+11.))-.5)*.35)*sc, by = hy+(azar(vec2(c, K+23.))-.5)*(1.8+K*2.2);
    vec2 g = nube(floor(azar(vec2(c, K+37.))*7.99), vec2((px-cx)/z+.5, (lugar.y-by)/(z*.5)+.1), max(0., lp+log2(256./z)));
    if (g.x<.5)continue;
    s = g.y>.56?4.:g.y>.32?3.:g.y>.13?2.:1.;
    sr = NIEVE;
    if (k==0&&s<3.) {
      sr = CIELO;
      s+=1.;
    } else if (k==1&&s<2.)s = 2.;
  }
}
float m = (ruido(vec2(lugar.x*.11, 7.))*2.6+ruido(vec2(lugar.x*.42, 2.))*1.1+abs(fract(lugar.x*.17)-.5)*1.3-1.15)*smoothstep(4., 17., abs(e.x))+.12;
if (lugar.y<m) {
  sr = HIELO;
  s = lugar.y>m-.32-b*.3?4.:ruido(vec2(lugar.x*1.3-lugar.y*1.4, lugar.y*.8))>.52?3.:2.;
  if (lugar.y<.5+b*.7)s = min(4., s+1.);
}
pintar(sr, s, 1., n);
`;
