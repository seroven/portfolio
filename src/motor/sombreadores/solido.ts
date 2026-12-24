/** Objetos: tres tonos según la luz, o un tono fijo. */
export const solido = /* glsl */ `
vec3 n = normalize(cross(dFdx(lugar), dFdy(lugar)));
float d = dot(n, luz), s = d*iluminado(n)>.58?3.:d*iluminado(n)>.12?2.:1.;
if (tono>-.5)s = tono;
pintar(material, s, tono>-.5?1.:0., n);
`;
