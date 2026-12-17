#version 300 es
precision highp float;
layout(location=0) in vec3 local;
layout(location=1) in vec3 material;
uniform vec2 eye;
uniform vec4 nozzle;
uniform float resetPrint;
uniform float progress;
out vec4 sampleData;

// Render the moving parts through the same camera as the original desk.
// The output stores reflectance, colour temperature, inverse depth and coverage.
void main(){
  int part=int(material.y);
  vec3 p=local;
  float value=material.x;
  float hue=.5;
  float u=material.z;

  if(part==0 && u>0.){
    value=u<=progress ? .92 : .20;
    hue=.34;
  }
  if(part==1 || part==2) p.z-=nozzle.z;
  if(part==2){
    if(u>nozzle.w || resetPrint>=1.){
      gl_Position=vec4(3.,0.,0.,1.);
      gl_PointSize=1.;
      return;
    }
    p.y+=94.;
    value*=.87;
    hue=.98;
    if(local.y>78. && local.y<87.) hue=.06;
    if(local.z>0. && length(local.xy-vec2(46.,113.))<4.) value=.07;
  }
  if(part==3 || part==4) p.y+=nozzle.y;
  if(part==4) p.x+=nozzle.x;
  if(part==5){
    // Separate power and filament loops follow the carriage on the single arm.
    float t=fract(u);
    float side=step(1.,u);
    vec3 a=vec3(nozzle.x+side*22.-11.,nozzle.y+99.,3.);
    vec3 b=vec3(144.+side*29.,nozzle.y+89.,-30.);
    float arch=235.+(225.-nozzle.y)*.72;
    vec3 c=a+vec3(-45.-side*99.,arch,16.);
    vec3 d=b+vec3(43.+side*87.,arch+40.,16.);
    if(u>=2.){
      // A slack lead drapes from the side of the motor to the base.
      a=vec3(174.,nozzle.y+23.,18.);
      b=vec3(160.,35.,64.);
      c=a+vec3(0.,-72.,23.);
      d=b+vec3(29.,-28.,12.);
      p.x*=1.6;
    }
    p+=mix(mix(mix(a,c,t),mix(c,d,t),t),mix(mix(c,d,t),mix(d,b,t),t),t);
  }

  // The lens is above the bed, slightly to the left of the front panel.
  vec2 plane=mat2(.944,-.33,.33,.944)*p.xz;
  float scale=1./(1.-plane.y/1450.);
  vec2 screen=vec2(532.,465.)+vec2(plane.x,334.-p.y)*scale;
  float z=.436+plane.y*.00087;
  // Indirect light fades under the bed and beside the column. The moving
  // carriage casts a soft shadow on the plate and the newly printed object.
  float occlusion=1.-.33*exp(-abs(p.y-73.)/23.)*(1.-smoothstep(80.,160.,abs(p.x)));
  if(part<=2){
    vec3 dist=p-vec3(nozzle.x,nozzle.y,0.);
    float shadow=exp(-dot(dist.xz,dist.xz)/2900.-abs(dist.y)/165.);
    float heat=exp(-dot(dist,dist)/250.);
    value*=occlusion*(1.-.32*shadow);
    value+=heat*.49;
    hue+=heat*.2;
  }
  value*=.86+.15*smoothstep(-160.,135.,p.x);
  // Soft reflections from the two screens in the vertical extrusion.
  if(part==0 && p.y>92.){
    value*=.68+.37*exp(-pow(abs(p.y-296.)/96.,2.));
    value*=1.-.33*exp(-pow(abs(p.y-nozzle.y-40.)/60.,2.));
  }
  if(part==4){
    value*=.81+.16*smoothstep(-30.,33.,local.x);
    if(local.y<11. && nozzle.y>230.) value=.33;
  }
  if(part==4 && local.y<12. && nozzle.y<=230.) { value=.96; hue=.94; }
  if(part==6){
    screen=vec2(782.,770.)+.69*vec2(p.x,p.z*.14-p.y);
    z=.47+p.z*.0007;
    hue=.91;
    value=material.x*.85;
  }
  screen+=eye*vec2(1600.,1000.)*(1.-1./(1.32-.76*z));
  sampleData=vec4(value,hue,z,1.)*(part==2 ? 1.-resetPrint : 1.);
  gl_Position=vec4((screen-vec2(264.,238.))/300.-1.,1.-2.*z,1.);
  gl_PointSize=2.2;
}
