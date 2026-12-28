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
 let q=p.xy;
 let stack=select(vec2f(1490.,145.),vec2f(875.,484.),tall);
 let smoke=q-stack;
 if smoke.y<0. && smoke.y> -230. && abs(smoke.x)<205. {
   for(var i=0;i<7;i++){
     let age=fract(t*.205+f32(i)/7.);
     let center=vec2f(128.*age*age+sin(age*9.+t)*14.,-age*192.-15.);
     let d=length(smoke-center);
     if d<32.+age*47. {
       c=mix(c,vec3f(.56,.47,.76),.24*(1.-age)*(1.-smoothstep(6.,32.+age*47.,d)));
     }
   }
 }
 // Reflections and cabin lights flicker at different rates.
 if p.y>water.x && p.y<water.y && c.b>c.r*1.45 && c.g>0.53 {
   let wave=sin(p.y*1.54+t*2.+p.x*.04+sin(p.x*.075+t*.9+p.y*.33)*1.6);
   c+=vec3f(.065)*wave;
   if wave>.94 && abs(p.x-select(995.,600.,tall))<85. {
     c+=vec3f(.37,.36,.28)*smoothstep(.94,1.,wave);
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
     if length(d*vec2f(1.,1.6))<3.+sin(t*24.+a) {c=vec3f(1.,.95,.68);}
   }
 }
 // Sweep lids over the lit parts of the eyes without covering the brows.
 let nearEye=select(vec2f(355.,466.),vec2f(280.,809.),tall);
 let farEye=select(vec2f(426.,461.),vec2f(341.,803.),tall);
 let blink=1.-smoothstep(.02,.13,abs(fract(t/5.6)*5.6-3.1));
 let local=select(p.xy-nearEye,p.xy-farEye,p.x>nearEye.x+36.);
 if blink>0. && length(local*vec2f(.54,1.))<11. && local.y<23.*blink-11. && c.r>c.b*2. && c.g>c.b*2. {
    c=mix(c,vec3f(.34,.39,.045)+local.y*.007,.94);
 }
 let eye=select(vec2f(1486.,544.),vec2f(846.,1041.),tall);
 if fract(t/4.3)>.96 && distance(p.xy,eye)<7. && abs(p.y-eye.y)>1.3 { c=vec3f(.99,.91,.89); }
 let key=select(vec2f(1446.,621.),vec2f(805.,1121.),tall);
 let bell=select(vec2f(504.,544.),vec2f(415.,880.),tall);
 c+=vec3f(1.,.89,.52)*(clock.z*sparkle(q-key,t*1.7)+sparkle(q-bell,t*1.9+3.));
 return vec4f(c,1.);
}
