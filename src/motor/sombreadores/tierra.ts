/** Nieve y paredes de hielo del terreno. */
export const tierra = /* glsl */ `
vec3 n = normalize(cross(dFdx(lugar), dFdy(lugar)));
float lit = step(.05, dot(n, luz))*iluminado(n), r, s;
float dl = 9.;
for (int i = 0; i<4; i++)dl = min(dl, distance(lugar, lamparas[i]));
if (n.y>.5) {
  r = NIEVE;
  s = 3.;
  float k = ruido(vec2(lugar.x*.7+lugar.z*.5, lugar.z*3.1-lugar.x*1.6));
  if (k>.76+lisura)s = 2.;
  float g = ruido(vec2(lugar.x*.55-tiempo*1.5, lugar.z*3.+lugar.x*.7));
  if (g>.8&&ruido(lugar.xz*.15+tiempo*.1)>.52)s = 4.;
  if (lisura<.1&&sombraNube()>trama())s-=1.;
  if (lit<.5)s = 1.;
  if (lugar.y<.6&&lisura<.1) {
    r = HIELO;
    s = lit<.5?2.:4.;
  }
  float hz = haz(lugar.xz);
  if (hz>0.) {
    if (hz>.55+trama()*.4) {
      r = CALIDO;
      s = 4.;
    } else if (hz>trama()*.5)s = 4.;
  }
  if ((noche>.5||abs(faro.w)>.5)&&dl<2.9-trama()*.9) {
    r = CALIDO;
    s = dl<1.1?4.:dl<2.?3.:2.;
  }
} else {
  r = HIELO;
  s = lit>.5?3.:1.;
  float y = lugar.y/ESCALON;
  if (fract(y+ruido(lugar.xz*1.2)*.25)<.2)s-=1.;
  if (ruido(vec2(lugar.x*2.6+lugar.z*2.6, y*.35))>.74)s-=1.;
  if (lugar.y<.12)s = 0.;
  float rk = ruido(lugar.xz*.45+3.)+lugar.y*.045;
  if (rk>.78&&lugar.y>1.7) {
    r = ROCA;
    s = lit>.5?3.-step(.6, ruido(vec2(lugar.x*3.+lugar.z*3., lugar.y*5.))):1.;
  }
}
pintar(r, s, .5, n);
`;
