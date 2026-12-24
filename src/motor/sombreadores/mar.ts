/** El mar visto desde arriba: orillas, brillos, ondas y aurora. */
export const mar = /* glsl */ `
vec3 n = vec3(0, 1, 0);
float h = alturaEn(lugar.xz), r = MAR, s = h>-1.1?2.:h>-2.9?1.:0.;
float wob = ruido(lugar.xz*1.4+tiempo*.25)*.35;
float e = fwidth(h);
for (int i = 1; i<5; i++) {
  float l = -float(i)*1.05-.1+wob*.4;
  if (abs(h-l)<max(e*.55, .02)&&i<4)s+=1.;
}
if (h>-.26+wob*.35)s = 3.;
if (h>-.1+.09*sin(tiempo*1.3+lugar.x*1.7))s = 4.;
vec2 c = floor(vec2(lugar.x/1.9+floor(lugar.z/.55)*.37, lugar.z/.55));
float k = azar(c+floor(tiempo*.45+azar(c)*9.)), f = fract(lugar.x/1.9+floor(lugar.z/.55)*.37), p = fract(tiempo*.45+azar(c)*9.);
if (k>(abs(faro.w)>.5?.62:.82)&&abs(f-.5)<.22*sin(p*3.14)&&fract(lugar.z/.55)<.2)s+=k>.95?2.:1.;
for (int i = 0; i<8; i++) {
  float a = tiempo-ondas[i].z, q = distance(lugar.xz, ondas[i].xy);
  if (a>0.&&a<1.8&&abs(q-a*1.15)<.05*(2.-a)&&q>.1)s = a<.9?4.:3.;
}
if (iluminado(n)<.5&&s<4.)s = max(0., s-1.);
if (sol.z>0.) {
  float u = abs(lugar.x-sol.x)/(1.2+(lugar.z+18.)*.12), v = ruido(vec2(lugar.x*.9+tiempo*.2, lugar.z*4.-tiempo*.8));
  if (u<1.&&v>.42+u*.4) {
    r = NARANJA;
    s = v>.74?4.:3.;
  }
}
float hz = haz(lugar.xz);
if (hz>trama()*.45+.04&&s<3.)s+=1.;
if (hz>.62+trama()*.3&&s<3.)s+=1.;
if (noche>.5) {
  float a = ruido(vec2(lugar.x*.16+ruido(lugar.xz*.12+tiempo*.05)*2.4, lugar.z*.05+tiempo*.04));
  float v = smoothstep(.62, .9, a)*(.55+.5*ruido(vec2(lugar.x*2.2, lugar.z*.4+tiempo*.3)));
  if (v>trama()*.95+.12&&s<3.) {
    r = AURORA;
    s = v>.75?3.:v>.4?2.:1.;
  }
}
pintar(r, s, 1., n);
`;
