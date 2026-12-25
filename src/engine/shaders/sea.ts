/** El mar visto desde arriba: orillas, brillos, ondas y aurora. */
export const sea = /* glsl */ `
vec3 n = vec3(0, 1, 0);
float h = heightAt(place.xz), r = SEA, s = h>-1.1?2.:h>-2.9?1.:0.;
float wob = noise(place.xz*1.4+time*.25)*.35;
float e = fwidth(h);
for (int i = 1; i<5; i++) {
  float l = -float(i)*1.05-.1+wob*.4;
  if (abs(h-l)<max(e*.55, .02)&&i<4)s+=1.;
}
if (h>-.26+wob*.35)s = 3.;
if (h>-.1+.09*sin(time*1.3+place.x*1.7))s = 4.;
vec2 c = floor(vec2(place.x/1.9+floor(place.z/.55)*.37, place.z/.55));
float k = random(c+floor(time*.45+random(c)*9.)), f = fract(place.x/1.9+floor(place.z/.55)*.37), p = fract(time*.45+random(c)*9.);
if (k>(abs(lighthouse.w)>.5?.62:.82)&&abs(f-.5)<.22*sin(p*3.14)&&fract(place.z/.55)<.2)s+=k>.95?2.:1.;
for (int i = 0; i<8; i++) {
  float a = time-ripples[i].z, q = distance(place.xz, ripples[i].xy);
  if (a>0.&&a<1.8&&abs(q-a*1.15)<.05*(2.-a)&&q>.1)s = a<.9?4.:3.;
}
if (litAt(n)<.5&&s<4.)s = max(0., s-1.);
if (sun.z>0.) {
  float u = abs(place.x-sun.x)/(1.2+(place.z+18.)*.12), v = noise(vec2(place.x*.9+time*.2, place.z*4.-time*.8));
  if (u<1.&&v>.42+u*.4) {
    r = ORANGE;
    s = v>.74?4.:3.;
  }
}
float hz = beam(place.xz);
if (hz>dither()*.45+.04&&s<3.)s+=1.;
if (hz>.62+dither()*.3&&s<3.)s+=1.;
if (night>.5) {
  float a = noise(vec2(place.x*.16+noise(place.xz*.12+time*.05)*2.4, place.z*.05+time*.04));
  float v = smoothstep(.62, .9, a)*(.55+.5*noise(vec2(place.x*2.2, place.z*.4+time*.3)));
  if (v>dither()*.95+.12&&s<3.) {
    r = AURORA;
    s = v>.75?3.:v>.4?2.:1.;
  }
}
paint(r, s, 1., n);
`;
