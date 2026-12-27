export function mailCarrier(){
 const node=document.createElement('div')
 node.id='pip'
 node.innerHTML=`<svg viewBox="382 974 240 370" aria-hidden="true">
 <clipPath id="coat"><path d="M470 1024L473 995L484 981L507 981L541 994L574 1020L597 1054L597 1072L580 1086L560 1093L560 1123L577 1177L597 1179L609 1245L597 1264L587 1267L616 1314L603 1321L575 1319L570 1327L558 1323L545 1334L529 1334L516 1324L504 1330L494 1323L481 1332L464 1329L454 1308L443 1314L418 1298L407 1308L402 1304L408 1261L391 1260L389 1250L414 1209L435 1136L434 1113L455 1048L437 1034L440 1023Z"/></clipPath>
 <image href="mail.png" x="382" y="974" width="240" height="370" clip-path="url(#coat)"/>
 <g class="blink"><path fill="#f8e3dc" d="M442 1094l13-38 47 10-6 40Z"/><path stroke="#19132a" stroke-width="5" d="M448 1075l14 3m16 3 14 3"/></g></svg>`
 return node
}
export function lite(canvas,tall){
 const ctx=canvas.getContext('2d')
 const [lx,ly,sx,sy,wx,wy]=tall?[505,640,875,484,595,602]:[654,302,1490,145,990,450]
 return (t,hop)=>{
   ctx.clearRect(0,0,canvas.width,canvas.height)
   for(let i=0;i<7;i++){
     const age=(t*.205+i/7)%1
     ctx.fillStyle='rgba(143,120,194,'+.32*(1-age)+')'
     ctx.beginPath()
     ctx.arc(sx+128*age*age+Math.sin(age*9+t)*14,sy-age*192-15,19+age*35,0,7)
     ctx.fill()
   }
   for(let i=0;i<3;i++){
     const a=t*(1.4+.3*i)+2.1*i
     ctx.fillStyle='#ffef9a'
     ctx.fillRect(lx+72*Math.cos(a),ly+65*Math.sin(a*1.5)+17*Math.cos(a*4),8+5*Math.sin(t*24+a),5)
   }
   for(let i=0;i<24;i++){
     ctx.fillStyle='rgba(255,255,235,'+Math.max(0,Math.sin(i*38+t*3))*.8+')'
     ctx.fillRect(wx+Math.sin(i*45)*39,wy+i*5,12,3)
   }
 }
}
