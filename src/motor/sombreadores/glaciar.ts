/** Corte del glaciar de la perforación, con el cielo nocturno encima. */
export const glaciar = /* glsl */ `
vec3 n = vec3(0, 0, 1);
float b = trama(), sr = MAR, s;
if (lugar.y>-.1) {
  s = lugar.y+b*3.<4.?2.:lugar.y+b*4.<11.?1.:0.;
  for (int k = 0; k<2; k++) {
    float K = float(k), c = 5.2+K*3.2+ruido(vec2(lugar.x*.1+tiempo*.025+K*7., 2.))*5., a = lugar.y-c, H = 1.5+5.*ruido(vec2(lugar.x*.17+tiempo*.04, 9.+K*5.));
    if (a>0.&&a<H) {
      float v = 1.-a/H+ruido(vec2(lugar.x*1.5+K*3., tiempo*.25))*.45-.22+(b-.5)*.5;
      if (v>.14) {
        sr = AURORA;
        s = v>.78?3.:v>.45?2.:1.;
      }
    }
  }
  vec2 c = floor(lugar.xy*8.);
  if (sr==MAR&&azar(c+7.)>.9945) {
    sr = NIEVE;
    s = 3.;
  }
} else {
  float y = lugar.y+(ruido(vec2(lugar.x*.22, 1.))-.5)*2.4+(ruido(vec2(lugar.x*1.1, 5.))-.5)*.7;
  sr = HIELO;
  s = y>-3.6?3.:y>-12.4?2.:y>-21.4?1.:0.;
  float u = fract(y*.42+ruido(vec2(lugar.x*.16, 3.+floor(y*.42)))*.5);
  if (u<.10+.10*ruido(vec2(lugar.x*.7, floor(y*.42))))s+=1.;
  vec2 c = floor(lugar.xy*vec2(.8, .8)), q = fract(lugar.xy*.8)-.5;
  float h = azar(c+3.);
  if (h>.83&&length(q-vec2(azar(c+9.), azar(c+17.))*.5+.25)<.05+.09*(h-.83)*6.)s+=1.;
  float e = min(min(abs(y+3.6), abs(y+12.4)), abs(y+21.4));
  if (e<.11) {
    sr = NIEVE;
    s = 1.;
  }
  float d = length((lugar.xy-sol.xy)*vec2(.8, 1.));
  if (d<sol.z+b*2.4-1.2)s+=1.;
  if (d<sol.z*.55+b*1.8-.9)s+=1.;
  if (sr==HIELO)s = min(s, 4.);
}
pintar(sr, s, 1., n);
`;
