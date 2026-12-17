#version 300 es
precision highp float;
uniform sampler2D capture;
uniform sampler2D room;
uniform sampler2D relief;
uniform sampler2D printer;
uniform int layer;
uniform vec2 grid;
uniform vec4 crop;
uniform vec4 placement;
uniform vec2 eye;
uniform vec2 pointer;
uniform vec2 viewport;
uniform float time;
uniform float spread;
uniform float lamp;
out vec3 tint;
out float opacity;

vec3 random3(vec3 p) {
  p = fract(p * vec3(.1031,.1030,.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy+p.yxx)*p.zyx);
}

// Light in the reconstructed room stays attached to the surfaces as the eye moves.
float falloff(vec3 point, vec3 center, vec3 radius) {
  vec3 offset=(point-center)/radius;
  return exp(-dot(offset,offset));
}

void main(){
  int width=int(grid.x);
  vec2 cell=vec2(gl_VertexID % width, gl_VertexID / width);
  vec3 seed=random3(vec3(cell,1.));
  vec3 grain=random3(seed*127.);
  vec2 uv=(cell+.5+(seed.xy-.5)*.8)/grid;
  vec2 pos=placement.xy + uv*placement.zw;
  vec2 st=crop.xy+crop.zw*uv;
  float z;
  float mask=1.;
  float light=1.;
  float edge=0.;
  float warmth=0.;
  vec3 rgb;
  float extension=1.-smoothstep(.099,.166,st.x);
  float green=0.;
  float metal=0.;
  if(layer==1 || extension<1.){
    // Each frame stores colour and inverse depth side by side, so seeking is atomic.
    vec2 sampleAt=vec2(clamp(st.x,.001,.999)*.5,st.y);
    vec2 d=sampleAt+vec2(.5,0);
    z=texture(capture,d).r;
    // Carry the thin glasses frame with the head, even where the depth
    // estimate sees the bright screen through the lens.
    bool frame=z<.62 && st.x>.73 && st.y>.39 && st.y<.51
      && texture(capture,d+vec2(.024,0)).r>.62 && texture(capture,sampleAt).r<.84;
    if(frame) z=.72;
    // When the eye moves left the silhouette uncovers a narrow gap.
    // Extend nearby background samples only into that missing strip.
    bool fill = layer==0 && z>.56 && (eye.x<0. || eye.y<0.);
    if (fill) {
      vec2 offset=st.y<.68 ? vec2(.05,.0) : vec2(.025,.055);
      offset*=.75+.48*grain.z;
      sampleAt-=offset;
      d-=offset;
      z=texture(capture,d).r;
    }
    if ((z>.56) != (layer==1)) {
      gl_Position=vec4(3.,0.,0.,1.);
      gl_PointSize=1.;
      return;
    }
    rgb=texture(capture,sampleAt).rgb;
    vec2 stepUV=vec2(1./1152.,1./1024.)*2.;
    edge=clamp(4.*length(vec2(z-texture(capture,d+vec2(stepUV.x,0)).r,z-texture(capture,d+vec2(0,stepUV.y)).r)),0.,1.);
    if(layer==0 && st.x>.73 && st.y<.7) edge=0.;
    if(layer==1 && st.y<.7) edge=max(edge,smoothstep(.15,.55,z-texture(capture,d-vec2(stepUV.x,0)).r));
    float face=smoothstep(.54,.70,z);
    if(layer==1 && st.y<.7) z=max(.72,z);
    // Leave the softbox beyond the edge of the reconstructed volume.
    float softbox=smoothstep(.64,.77,st.x)*(1.-smoothstep(.285,.35,st.y))*(1.-face);
    mask=smoothstep(0.,.11,uv.y)*smoothstep(0.,.11,1.-uv.y);
    mask*=1.-softbox;
    if (fill) {
      mask*=.85;
      edge=0.;
    }
    // Let the cropped edge of the portrait break up into a trail of light.
    float border=fill ? 0. : smoothstep(.907,1.,st.x);
    pos.x+=border*border*(.025+seed.y*.092);
    mask*=1.-border*border;
    float hands = smoothstep(.71,.76,st.y) * smoothstep(.19,.34,z) * (1.-face);
    light=.83 + face*1.17 + hands*.68;
    if(frame && layer==1) {
      edge=.23;
      light=.86;
    }
    warmth=smoothstep(.62,.85,st.x)*smoothstep(.53,.69,st.y)*(1.-face);
    light*=.53+.47*smoothstep(.27,.33,st.y);
  }else{
    // Defined initial values for samples entirely outside the movie.
    z=0.;
    rgb=vec3(0.);
  }
  if(layer==0 && extension>0.){
    // Registered at the monitor bezel and the leading edge of the desk.
    float row=st.y*1331.+8.-12.*smoothstep(.31,.56,st.y)-25.*smoothstep(.56,.82,st.y);
    float col=st.x*749.+533.+10.*smoothstep(-.075,.01,st.x)*(1.-smoothstep(.31,.56,st.y));
    // Keep the map prints in view without shifting the monitor bezel.
    float prints=1.-smoothstep(490.,518.,col);
    float arch=smoothstep(.15,.35,pos.y)*(1.-smoothstep(610.,660.,col));
    float leftRow=mix(25.+1340.*pos.y,14.+1550.*pos.y,smoothstep(.34,.47,pos.y));
    row=mix(row,leftRow,max(prints,arch)*(1.-smoothstep(.44,.54,pos.y)));
    float nearDesk=smoothstep(630.,855.,row);
    col-=44.*smoothstep(0.,141.,col)*(1.-smoothstep(145.,490.,col));
    col+=nearDesk*53.*smoothstep(0.,260.,col)*(1.-smoothstep(320.,510.,col));
    // A lower profile for the visor. Its bottom still rests on the books.
    float visor=(1.-smoothstep(295.,355.,col))*smoothstep(654.,864.,row);
    row-=visor*.28*max(0.,1040.-row);
    vec2 sampleAt=vec2(col,row)/vec2(704.,1254.);
    vec3 studio=texture(room,sampleAt).rgb;
    float depth=texture(relief,sampleAt).r;
    float screen=step(522.,col)*step(400.,row)*(1.-step(731.,row));
    // Match the near and far planes of the two depth estimates.
    float roomDepth=min(.53,.06+1.93*depth);
    z=mix(z,max(roomDepth,.33*screen),extension);
    rgb=mix(rgb,studio,extension);
    edge*=1.-extension;
    // The moon sits outside the window. Keep leaves and the frame in front.
    float glass=(1.-smoothstep(83.,121.,col))*(1.-smoothstep(500.,565.,row));
    green=smoothstep(.01,.062,studio.g-studio.r)*(1.-smoothstep(260.,285.,col))
        *smoothstep(510.,560.,row)*(1.-smoothstep(813.,874.,row));
    mask=mix(mask,smoothstep(0.,.11,uv.y)*smoothstep(0.,.11,1.-uv.y)
          *smoothstep(0.,.064,pos.x)*(1.-glass*.976),extension);
    float exposure=.81+.5*smoothstep(.10,.18,depth);
    // The back wall catches the light while the printer shades its footprint.
    exposure+=.23*smoothstep(490.,710.,row)*(1.-smoothstep(999.,1100.,row));
    exposure*=1.-.33*smoothstep(1000.,1150.,row);
    float matte=smoothstep(550.,611.,col);
    exposure=mix(exposure,.83,matte);
    float shadow=falloff(vec3(pos,0.),vec3(.33,.804,0.),vec3(.133,.047,1.));
    exposure*=1.-.24*nearDesk*(1.-smoothstep(270.,360.,col));
    light=mix(light,exposure*(1.-.84*shadow),extension);
  }
  if(layer==0){
    // Resolve the machine into the camera image before sampling the cloud.
    // The four bilinear taps soften highlights like the focus in the video.
    // Sample in the eye's view so a moving silhouette reveals the wall behind it.
    vec2 view=pos+eye*(1.-1./(1.32-.76*z));
    vec2 q=(view*vec2(1600.,1000.)-vec2(264.,238.))/600.;
    if(all(greaterThan(q,vec2(0.))) && all(lessThan(q,vec2(1.)))){
      vec2 r=vec2(.0022,.0013);
      vec4 raw=.25*(texture(printer,q+r)+texture(printer,q-r)
                    +texture(printer,q+vec2(-r.y,r.x))+texture(printer,q+vec2(r.y,-r.x)));
      float prop=raw.a;
      vec3 data=raw.rgb/max(raw.a,.001);
      z=mix(z,data.z,prop);
      pos=view-eye*(1.-1./(1.32-.76*z));
      rgb=mix(rgb,vec3(data.x),prop);
      metal=(data.y-.5)*prop;
      light=mix(light,1.,prop);
      edge*=1.-prop;
      green*=1.-prop;
      float cup=falloff(vec3(pos,0.),vec3(.489,.773,0.),vec3(.036,.012,1.));
      vec2 base=pos-vec2(.350,.818);
      base.y+=base.x*.094;
      float feet=exp(-pow(abs(base.x)/.11,6.)-pow(abs(base.y)/.024,2.));
      light*=1.-.90*max(feet,cup)*(1.-prop);
    }
  }
  float luma=dot(rgb,vec3(.27,.58,.15));
  float amber=clamp((rgb.r-rgb.b)*1.9,0.,1.);
  // Grade both halves together. The window stays blue and the monitor
  // casts warm light onto the plaster, printer rails and wooden desktop.
  vec3 surface=vec3(pos,z);
  float moon=1.-smoothstep(.115,.47,pos.x);
  float spill=falloff(surface,vec3(.405,.41,.26),vec3(.205,.34,.31));
  float bounce=falloff(surface,vec3(.39,.74,.44),vec3(.225,.135,.23));
  float laptop=falloff(surface,vec3(.505,.68,.38),vec3(.215,.20,.245));
  // Keep the screen's own emission independent of reflected light on the case.
  float panel=smoothstep(.365,.381,pos.x)*smoothstep(.105,.14,pos.y)
             *(1.-smoothstep(.462,.49,pos.y))*smoothstep(.49,.67,luma);
  float reflected=(.87*spill+.43*bounce)*(1.-panel)*lamp;
  light=mix(light,.45,panel*smoothstep(.12,.29,amber));
  vec3 blue=mix(vec3(.09,.28,.59),vec3(.63,.86,1.),smoothstep(.16,.88,luma));
  vec3 gold=mix(vec3(.87,.41,.13),vec3(1.,.84,.49),luma);
  float warm=clamp((amber*.85*(1.-.82*moon)+warmth)*lamp+.43*reflected,0.,1.);
  if(layer==1 && st.y<.7) {
    // Amber rim from the lamp across the cheek and glasses.
    warm=lamp*clamp(.65*amber+.36*smoothstep(.23,.45,luma)*smoothstep(.35,.52,st.y),0.,1.);
  }
  tint=mix(blue,gold,warm)*(.12+1.12*luma)*light;
  tint+=vec3(1.,.68,.35)*reflected*(.038+.18*luma);
  tint+=vec3(.36,.64,1.)*laptop*(.048+.10*luma);
  tint+=vec3(.35,.76,1.)*edge*.95;
  if(z>.55)tint+=vec3(.05,.16,.28)*(z-.55);
  tint=mix(tint,vec3(.21,.83,.57)*(.21+rgb.g),green*.88);
  vec3 brass=mix(vec3(.62,.67,.75),vec3(.94,.59,.19),lamp);
  vec3 accent=metal<0.?vec3(.11,.67,.67):brass;
  tint=mix(tint,accent*luma*(.8+.64*luma),smoothstep(.0,.45,abs(metal)));
  tint*=.86+grain.z*.28;
  float dissolve=(1.-mask);
  float spark=step(.97,seed.z);
  float dust=pow(grain.y,47.)*.18+spark*.06;
  float scatter=dust + dissolve*dissolve*.19 + spread*spread*.095;
  vec3 delta=(grain-.5)*vec3(1.12,1.63,.93);
  delta.xy+=.12*vec2(sin(time*.4+31.*seed.z),cos(time*.45+33.*seed.y));
  // Back-project the sample onto its view ray, then move the eye around the focus plane.
  vec3 world=vec3((pos-.5)*(1.32-.76*z),1.32-.76*z);
  world+=delta*scatter;
  // Unwind each row of the scan into an orbit. Depth sets the radius,
  // so the typing hands still move in the dispersed view.
  if(spread>0.001){
    float angle=6.283185*(pos.x+pos.y*.12+z*.28)+time*.14;
    float radius=.21+pos.y*.26+.04*sin(angle*3.+4.*pos.y+time*.3)+z*.09;
    vec3 orbit=vec3(radius*cos(angle),.27*(pos.y-.5)-.095*sin(2.*angle+pos.y*3.)+.075*z,radius*sin(angle)+1.2);
    orbit.y+=.21*(orbit.z-1.2)-.43*orbit.x;
    world=mix(world,orbit+delta*.033,smoothstep(.08,1.02,spread));
    tint*=1.+.65*spread;
  }
  vec2 projected=(world.xy-eye)/world.z+eye+.5;
  float proximity=1.-smoothstep(.01,.17,length((projected-pointer)*vec2(1.6,1.)));
  tint*=1.+proximity*.48;
  projected+=(projected-pointer)*proximity*grain.z*.15;
  float vignette=smoothstep(0.,.16,pos.y)*smoothstep(0.,.13,1.-pos.y);
  opacity=mask*(.96+.04*seed.y)*(.43+.57*vignette);
  opacity*=1.-dust*3.;
  tint+=spark*vec3(.16,.24,.31);
  gl_Position=vec4((projected-.5)*vec2(2.,-2.),world.z-1.,1.);
  float pitch=viewport.x*placement.z/grid.x;
  gl_PointSize=clamp((1.7+seed.x*.7)*pitch*(1.08-.71*sqrt(spread)),1.65,8.);
  if(opacity<.015)gl_Position.x=3.;
}
