/** Nieve y paredes de hielo del terreno. */
export const earth = /* glsl */ `
vec3 n = normalize(cross(dFdx(place), dFdy(place)));
float lit = step(.05, dot(n, light))*litAt(n), r, s;
float dl = 9.;
for (int i = 0; i<4; i++)dl = min(dl, distance(place, lamps[i]));
if (n.y>.5) {
  r = SNOW;
  s = 3.;
  float k = noise(vec2(place.x*.7+place.z*.5, place.z*3.1-place.x*1.6));
  if (k>.76+smoothness)s = 2.;
  float g = noise(vec2(place.x*.55-time*1.5, place.z*3.+place.x*.7));
  if (g>.8&&noise(place.xz*.15+time*.1)>.52)s = 4.;
  if (smoothness<.1&&cloudShadow()>dither())s-=1.;
  if (lit<.5)s = 1.;
  if (place.y<.6&&smoothness<.1) {
    r = ICE;
    s = lit<.5?2.:4.;
  }
  float hz = beam(place.xz);
  if (hz>0.) {
    if (hz>.55+dither()*.4) {
      r = WARM;
      s = 4.;
    } else if (hz>dither()*.5)s = 4.;
  }
  if ((night>.5||abs(lighthouse.w)>.5)&&dl<2.9-dither()*.9) {
    r = WARM;
    s = dl<1.1?4.:dl<2.?3.:2.;
  }
} else {
  r = ICE;
  s = lit>.5?3.:1.;
  float y = place.y/STEP;
  if (fract(y+noise(place.xz*1.2)*.25)<.2)s-=1.;
  if (noise(vec2(place.x*2.6+place.z*2.6, y*.35))>.74)s-=1.;
  if (place.y<.12)s = 0.;
  float rk = noise(place.xz*.45+3.)+place.y*.045;
  if (rk>.78&&place.y>1.7) {
    r = ROCK;
    s = lit>.5?3.-step(.6, noise(vec2(place.x*3.+place.z*3., place.y*5.))):1.;
  }
}
paint(r, s, .5, n);
`;
