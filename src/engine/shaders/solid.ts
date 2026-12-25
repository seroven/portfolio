/** Objetos: tres tonos según la luz, o un tono fijo. */
export const solid = /* glsl */ `
vec3 n = normalize(cross(dFdx(place), dFdy(place)));
float d = dot(n, light), s = d*litAt(n)>.58?3.:d*litAt(n)>.12?2.:1.;
if (tone>-.5)s = tone;
paint(material, s, tone>-.5?1.:0., n);
`;
