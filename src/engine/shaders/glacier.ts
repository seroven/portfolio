/** Corte del glaciar de la perforación, con el cielo nocturno encima. */
export const glacier = /* glsl */ `
vec3 n = vec3(0, 0, 1);
float b = dither(), sr = SEA, s;
if (place.y>-.1) {
  s = place.y+b*3.<4.?2.:place.y+b*4.<11.?1.:0.;
  for (int k = 0; k<2; k++) {
    float K = float(k), c = 5.2+K*3.2+noise(vec2(place.x*.1+time*.025+K*7., 2.))*5., a = place.y-c, H = 1.5+5.*noise(vec2(place.x*.17+time*.04, 9.+K*5.));
    if (a>0.&&a<H) {
      float v = 1.-a/H+noise(vec2(place.x*1.5+K*3., time*.25))*.45-.22+(b-.5)*.5;
      if (v>.14) {
        sr = AURORA;
        s = v>.78?3.:v>.45?2.:1.;
      }
    }
  }
  vec2 c = floor(place.xy*8.);
  if (sr==SEA&&random(c+7.)>.9945) {
    sr = SNOW;
    s = 3.;
  }
} else {
  float y = place.y+(noise(vec2(place.x*.22, 1.))-.5)*2.4+(noise(vec2(place.x*1.1, 5.))-.5)*.7;
  sr = ICE;
  s = y>-3.6?3.:y>-12.4?2.:y>-21.4?1.:0.;
  float u = fract(y*.42+noise(vec2(place.x*.16, 3.+floor(y*.42)))*.5);
  if (u<.10+.10*noise(vec2(place.x*.7, floor(y*.42))))s+=1.;
  vec2 c = floor(place.xy*vec2(.8, .8)), q = fract(place.xy*.8)-.5;
  float h = random(c+3.);
  if (h>.83&&length(q-vec2(random(c+9.), random(c+17.))*.5+.25)<.05+.09*(h-.83)*6.)s+=1.;
  float e = min(min(abs(y+3.6), abs(y+12.4)), abs(y+21.4));
  if (e<.11) {
    sr = SNOW;
    s = 1.;
  }
  float d = length((place.xy-sun.xy)*vec2(.8, 1.));
  if (d<sun.z+b*2.4-1.2)s+=1.;
  if (d<sun.z*.55+b*1.8-.9)s+=1.;
  if (sr==ICE)s = min(s, 4.);
}
paint(sr, s, 1., n);
`;
