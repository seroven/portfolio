/** El agua vista de lado: rayos de luz, brillos y fondo marino. */
export const depth = /* glsl */ `
vec3 n = vec3(0, 0, 1);
float y = -place.y+noise(vec2(place.x*.12, time*.05))*1.2, b = dither()*.9;
float s = y+b<1.6?3.:y+b*2.<5.?2.:y+b*3.<11.?1.:0.;
float ry = noise(vec2(place.x*.42+place.y*.36+time*.06, 3.));
if (ry>.66&&y+b*4.<10.)s+=1.;
if (place.y>-.16+.07*sin(place.x*.9+time*1.4)+.05*sin(place.x*2.1-time*1.1))s = 4.;
if (place.y<-15.) {
  float dk = smoothstep(-15., -20., place.y);
  float cu = noise(vec2(place.x*.09-time*.10, place.y*.55+noise(vec2(place.x*.12+time*.06, place.y*.3))*2.2));
  if (cu>.60+b*.16)s = 1.;
  if (cu>.80+b*.1)s = 2.;
  for (int k = 0; k<3; k++) {
    float K = float(k), z = .55+K*.5;
    vec2 a = vec2(place.x*z*.9+time*(.16+K*.17)+sin(place.y*.6+time*.5+K)*.25, place.y*z*.9+time*(.10+K*.05)), c = floor(a), f = fract(a);
    float h = random(c+K*31.+5.);
    vec2 o = vec2(.2+.6*random(c+K*7.+61.), .2+.6*random(c+K*3.+97.));
    float tw = .5+.5*sin(time*(1.+h*2.)+h*40.);
    if (h>.52&&max(abs(f.x-o.x), abs(f.y-o.y))<(.035+.03*K*.5)*(.6+.6*tw))s = dk*tw>.35?(K>.5&&tw>.7?4.:3.):2.;
  }
  float r1 = -28.6+noise(vec2(place.x*.12, 4.))*4.4+noise(vec2(place.x*.5, 8.))*1.1, r2 = -31.4+noise(vec2(place.x*.17+9., 6.))*3.6+noise(vec2(place.x*.7, 2.))*.8;
  if (place.y<r1)s = place.y>r1-.22?2.:1.+step(.8, b*.9-.02*(r1-place.y));
  if (place.y<r2)s = place.y>r2-.22?3.:2.;
  for (int k = 0; k<2; k++) {
    float K = float(k), g = .62+K*.3, kx = place.x/g, ci = floor(kx+.5);
    for (int j = -1; j<2; j++) {
      float c = ci+float(j), h = random(vec2(c, K*9.+13.));
      if (h<.42)continue;
      float bx = (c+(random(vec2(c, K+2.))-.5)*.5)*g, by = (K<.5?-28.6+noise(vec2(bx*.12, 4.))*4.4+noise(vec2(bx*.5, 8.))*1.1:-31.4+noise(vec2(bx*.17+9., 6.))*3.6+noise(vec2(bx*.7, 2.))*.8)-.2, len = .8+h*1.9, u = (place.y-by)/len;
      if (u<0.||u>1.)continue;
      float x = bx+sin(time*.9+bx*1.1-u*2.6)*u*u*.75+sin(time*1.7+bx)*u*.1, wd = .13*(1.-u*.75)+.07*step(.5, fract(u*5.+h));
      if (abs(place.x-x)<wd)s = K<.5?2.:u>.72?4.:3.;
    }
  }
}
paint(SEA, s, 1., n);
`;
