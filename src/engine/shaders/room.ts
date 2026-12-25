/** Fondo de una sala: iceberg (1 a 4) y sala de radio (5). */
export const room = /* glsl */ `
vec3 n = vec3(0, 0, 1);
float b = dither(), k = material, left = k<1.5?-6.3:k<2.5?-5.7:k<3.5?-5.1:k<4.5?-4.1:-4.4, Q = k<1.5?6.:k<2.5?5.6:k<3.5?4.8:k<4.5?3.9:8.4, F = k<4.5?-.42-k*3.36:-38.6, H = k<4.5?2.94:4.7, W = Q-left;
vec2 p = vec2(place.x-left, place.y-sway-F);
float mx = k<4.5?.75:1.15, my = k<4.5?1.12:1.5, dl = min(p.x, W-p.x), dt = H-p.y, v = 2.35;
if (dl/mx<dt/my&&dl<mx) {
  v = (p.x<W*.5?1.55:1.05)-(1.-dl/mx)*.55;
  if (fract(dl/mx*3.)<.16)v-=.35;
} else if (dt<my) {
  v = 1.25-(1.-dt/my)*.8;
  if (fract((p.x-W*.5)/(1.+dt*.35)*.62)<.07)v-=.4;
  if (k>4.5&&abs(place.x)<.95)v = -.4;
} else {
  vec2 q = vec2(p.x-mx, p.y);
  float iw = W-2.*mx, ih = H-my;
  for (int j = 0; j<2; j++) {
    float lx = iw*(j==0?.24:.76), c = abs(q.x-lx)-(ih-q.y)*.62-.35;
    v+=c<0.?.55*(1.-(ih-q.y)/ih*.55):0.;
  }
  v-=.75*pow(abs(q.x/iw-.5)*2., 3.)+.5*smoothstep(ih*.55, 0., q.y)*.6;
  if (min(q.x, iw-q.x)<.07||ih-q.y<.07)v-=.8;
  if (k<1.5) {
    float c = floor(q.x/1.12), f = fract(q.x/1.12), h = random(vec2(c, 3.)), hh = 1.05+h*.75;
    if (h>.22&&q.y<hh&&f>.08) {
      v-=.75;
      if (fract(q.y*3.4)<.16)v-=.45;
      vec2 l = floor(vec2(q.x*7., q.y*6.8));
      if (random(l+floor(time*1.5+random(l)*9.))>.965&&fract(q.y*3.4)>.3)v = 3.4;
    }
  } else if (k<2.5) {
    float r = floor(q.y*2.6), f = fract(q.y*2.6), g = floor(q.x*.8+random(vec2(r, 1.))*3.);
    if (abs(f-.5)<.1&&random(vec2(g, r+4.))>.38) {
      v-=.7;
      float u = fract(q.x*.16-time*(.12+.1*random(vec2(r, 8.)))+random(vec2(r, 2.)));
      if (u<.035)v = 3.5;
    }
    vec2 d = fract(q*vec2(1.6, 1.3))-.5;
    if (length(d)<.1)v-=.7;
  } else if (k<3.5) {
    vec2 c = vec2(.92, .52), f = fract(q/c), g = floor(q/c);
    float h = random(g+11.);
    v+=h>.8?.45:h<.25?-.4:0.;
    if (f.x<.07||f.y<.11)v-=.8;
    else if (abs(f.x-.53)<.14&&abs(f.y-.5)<.09)v-=1.;
  } else if (k<4.5) {
    float y = abs(q.y-ih*.52);
    if (y<.42) {
      v-=.3;
      if (fract(q.x*.75+y*.9-time*.45)<.4)v+=.85;
    }
    if (abs(y-.42)<.05)v-=.8;
    if (fract(q.x/1.3)<.04)v-=.4;
  } else {
    if (fract(q.x/1.75)<.03)v-=.55;
    if (abs(q.y-.85)<.05)v-=.55;
  }
}
v+=(b-.5)*.95;
if (k>4.5&&dt<my&&abs(place.x)<.95)paint(SEA, 0., 1., n);
else if (tone>.5)paint(WARM, clamp(floor(v), 0., 3.), 1., n);
else paint(SEA, clamp(floor(v), 0., 3.), 1., n);
`;
