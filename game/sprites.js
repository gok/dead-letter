// Store sprite IDs in the unused alpha channel of the opaque scene texture.
// Outlines are in native scene pixels. The controls keep their original bounds.
const pip=[
'M764 548L764 520L773 508L796 509L831 522L862 548L880 577L877 597L853 608L844 620L842 658L852 695L871 697L881 744L874 763L861 768L887 810L878 815L854 813L848 822L838 816L828 827L812 827L797 816L790 825L774 817L773 825L751 825L741 804L736 810L718 797L709 802L702 800L707 770L689 764L691 751L709 718L728 653L726 638L745 568L731 556L732 548Z',
'M470 1024L473 995L484 981L507 981L541 994L574 1020L597 1054L597 1072L580 1086L560 1093L560 1123L577 1177L597 1179L609 1245L597 1264L587 1267L616 1314L603 1321L575 1319L570 1327L558 1323L545 1334L529 1334L516 1324L504 1330L494 1323L481 1332L464 1329L454 1308L443 1314L418 1298L407 1308L402 1304L408 1261L391 1260L389 1250L414 1209L435 1136L434 1113L455 1048L437 1034L440 1023Z'
]
export function scenePixels(ctx,w,h,tall){
 const rgba=ctx.getImageData(0,0,w,h).data
 ctx.clearRect(0,0,w,h)
 const outline=new Path2D(pip[+tall])
 ctx.fill(outline)
 ctx.lineJoin="round"
 ctx.lineWidth=6
 ctx.stroke(outline)
 const mask=ctx.getImageData(0,0,w,h).data
 for(let i=3;i<rgba.length;i+=4) rgba[i]=mask[i]
 return rgba
}

export async function lite(canvas,tall){
 const bg=new Image()
 bg.src=tall?'portrait.png':'pier.png'
 await bg.decode()
 const ctx=canvas.getContext('2d'),mask=new Path2D(pip[+tall])
 const [lx,ly,sx,sy,wx,wy]=tall?[505,640,875,484,595,602]:[654,302,1490,145,990,450]
 return (t,hop)=>{
   const lift=Math.round(5+5*Math.sin(t*2.35)+10*hop)
   ctx.clearRect(0,0,canvas.width,canvas.height)
   ctx.save()
   ctx.clip(mask)
   ctx.drawImage(bg,0,-lift-4)
   ctx.restore()
   ctx.save()
   ctx.translate(0,-lift)
   ctx.clip(mask)
   ctx.drawImage(bg,0,0)
   ctx.restore()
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
