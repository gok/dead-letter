@group(0) @binding(0) var pier:texture_2d<f32>;
@group(0) @binding(1) var<uniform> clock:vec4f;
@vertex fn vs(@builtin(vertex_index) i:u32)->@builtin(position) vec4f {
 return vec4f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.,0.,1.);
}
fn sparkle(delta:vec2f,phase:f32)->f32{
 let d=abs(delta);
 let r=12.*pow(max(0.,cos(phase)),12.);
 return select(0.,1.,max(d.x,d.y)+3.*min(d.x,d.y)<r);
}
@fragment fn fs(@builtin(position) p:vec4f)->@location(0) vec4f {
 let t=clock.x;
 let tall=textureDimensions(pier).y>1000u;
 let water=select(vec2f(446.,719.),vec2f(600.,1070.),tall);
 let lamp=select(vec2f(654.,302.),vec2f(505.,640.),tall);
 let base=textureLoad(pier,vec2i(p.xy),0);
 var c=base.rgb;
 let q=floor(p.xy/3.)*3.;
 let stack=select(vec2f(1490.,145.),vec2f(875.,484.),tall);
 let smoke=q-stack;
 if smoke.y<0. && smoke.y> -230. && abs(smoke.x)<205. {
   for(var i=0;i<7;i++){
     let age=fract(t*.205+f32(i)/7.);
     let center=vec2f(128.*age*age+sin(age*9.+t)*14.,-age*192.-15.);
     let d=length(smoke-center);
     if d<19.+age*35. {
       c=mix(c,vec3f(.56,.47,.76),.32*(1.-age));
     }
   }
 }
 // Reflections and cabin lights flicker at different rates.
 if p.y>water.x && p.y<water.y && c.b>c.r*1.45 && c.g>0.53 {
   let wave=sin(floor(p.y/3.)*43.+t*2.+p.x*.04);
   c+=vec3f(.12)*wave;
   if wave>.94 && abs(p.x-select(995.,600.,tall))<85. {
     c+=vec3f(.45,.39,.24);
   }
 }
 let cabin=select(vec4f(1220.,300.,1672.,505.),vec4f(660.,620.,1024.,799.),tall);
 if all(p.xy>cabin.xy) && all(p.xy<cabin.zw) && c.r>.65 && c.b<.42 {
   c+=vec3f(.16,.15,.05)*sin(t*2.4+floor(p.x/45.)*7.);
 }
 let glow=max(0.,1.-distance(p.xy,lamp)/120.);
 c+=vec3f(.24,.12,.01)*glow*glow*(1.+sin(t*5.)*.6+cos(t*11.)*.3);
 if distance(p.xy,lamp)<118. {
   for(var i=0;i<3;i++){
     let a=t*(1.4+.3*f32(i))+2.1*f32(i);
     let m=lamp+vec2f(72.*cos(a),65.*sin(a*1.5)+17.*cos(a*4.));
     let d=abs(q-m);
     c+=vec3f(.95,.71,.29)*max(0.,1.-length(d)/17.)*.52;
     if d.x<4.+3.*sin(t*24.+a) && d.y<3. {c=vec3f(1.,.95,.68);}
   }
 }
 // Boggs closes his eyelids. The gull blinks on its own beat.
 let frog1=select(vec2f(356.,464.),vec2f(280.,811.),tall);
 let frog2=select(vec2f(420.,460.),vec2f(342.,802.),tall);
 if fract(t/5.9+.4)>.945 && (distance(p.xy,frog1)<21. || distance(p.xy,frog2)<18.) && c.r>.51 && c.b<.26 {
   c=vec3f(.34,.48,.055);
 }
 let gull=select(vec2f(1493.,546.),vec2f(847.,1043.),tall);
 if fract(t/3.7+.1)>.955 && distance(p.xy,gull)<8. && abs(p.y-gull.y)>1.5 {c=vec3f(.97,.92,.99);}
 let key=select(vec2f(1424.,619.),vec2f(781.,1121.),tall);
 let bell=select(vec2f(504.,544.),vec2f(415.,880.),tall);
 c+=vec3f(1.,.89,.52)*(clock.z*sparkle(q-key,t*1.7)+sparkle(q-bell,t*1.9+3.));
 return vec4f(c,1.);
}
