/** Cielo de la portada: sol, nubes y montañas lejanas. */
export const sky = /* glsl */ `
vec3 n = vec3(0, 0, 1);
float b = dither(), q = distance(place.xy, sun.xy), y = place.y+b*2.-1.+(noise(vec2(place.x*.05+time*.01, place.y*.2))-.5)*4.;
float sr = SKY, s = y<2.6?4.:y<6.4?3.:y<11.5?2.:y<18.?1.:0.;
vec2 e = place.xy-sun.xy;
float an = atan(e.y, e.x);
if (q<sun.z+1.5-b*1.5) {
  sr = SNOW;
  s = 4.;
} else if (q<sun.z+3.6-b*2.6)s = 4.;
else if (noise(vec2(an*7.+time*.03, time*.05))-q*.017>.585+b*.14)s = min(4., s+1.);
if (q<sun.z) {
  sr = ORANGE;
  s = place.y-sun.y+b*2.2>1.4?3.:4.;
  if (place.y-sun.y+b*2.2>4.2)s = 2.;
  s = max(s, 3.);
}
float ci = noise(vec2(place.x*.06+time*.02+place.y*.12, place.y*1.1))*.65+noise(vec2(place.x*.3+time*.03, place.y*2.6))*.35;
if (place.y>9.&&ci>.66+b*.1) {
  sr = SNOW;
  s = 3.;
}
float lp = log2(max(1e-4, length(dFdx(place))));
for (int k = 0; k<3; k++) {
  float K = float(k), sc = k==0?8.5:k==1?16.:27., hy = k==0?1.9:k==1?7.2:14.2;
  float px = place.x+time*(.07+K*.1)+K*41.+5., c0 = floor(px/sc);
  for (int i = -1; i<2; i++) {
    float c = c0+float(i), h = random(vec2(c, K*7.+3.));
    if (h<.2)continue;
    float z = sc*(.72+.42*random(vec2(c, K+51.))), cx = (c+.5+(random(vec2(c, K+11.))-.5)*.35)*sc, by = hy+(random(vec2(c, K+23.))-.5)*(1.8+K*2.2);
    vec2 g = cloud(floor(random(vec2(c, K+37.))*7.99), vec2((px-cx)/z+.5, (place.y-by)/(z*.5)+.1), max(0., lp+log2(256./z)));
    if (g.x<.5)continue;
    s = g.y>.56?4.:g.y>.32?3.:g.y>.13?2.:1.;
    sr = SNOW;
    if (k==0&&s<3.) {
      sr = SKY;
      s+=1.;
    } else if (k==1&&s<2.)s = 2.;
  }
}
float m = (noise(vec2(place.x*.11, 7.))*2.6+noise(vec2(place.x*.42, 2.))*1.1+abs(fract(place.x*.17)-.5)*1.3-1.15)*smoothstep(4., 17., abs(e.x))+.12;
if (place.y<m) {
  sr = ICE;
  s = place.y>m-.32-b*.3?4.:noise(vec2(place.x*1.3-place.y*1.4, place.y*.8))>.52?3.:2.;
  if (place.y<.5+b*.7)s = min(4., s+1.);
}
paint(sr, s, 1., n);
`;
