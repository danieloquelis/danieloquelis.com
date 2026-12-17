#version 300 es
precision highp float;
in vec3 tint;
in float opacity;
out vec4 outColor;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float r=dot(p,p);
  if(r>1.) discard;
  float alpha=opacity*(1.-smoothstep(.15,1.,r));
  outColor=vec4(tint,alpha);
}
