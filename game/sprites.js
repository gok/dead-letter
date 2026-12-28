// Local coordinates face left. The rim, folds and bag share the flight clock.
export function mailCarrier(){
 const node=document.createElement('div')
 node.id='pip'
 node.innerHTML=`<svg viewBox="0 0 200 260" aria-hidden="true">
 <defs>
 <radialGradient id="linen" cx=".32" cy=".28" r=".8">
 <stop stop-color="#fffef8"/><stop offset=".39" stop-color="#fff5e1"/><stop offset=".72" stop-color="#dbd4f5"/><stop offset=".93" stop-color="#b5cbf5"/><stop offset="1" stop-color="#bcfff9"/></radialGradient>
 <linearGradient id="hat" x2=".3" y2="1">
 <stop stop-color="#ffab66"/><stop offset=".25" stop-color="#ff5141"/><stop offset=".72" stop-color="#c22037"/><stop offset="1" stop-color="#681535"/></linearGradient>
 <linearGradient id="leather" x2="0" y2="1"><stop stop-color="#f9a853"/><stop offset=".3" stop-color="#be5425"/><stop offset="1" stop-color="#77292b"/></linearGradient>
 <linearGradient id="gold" x2=".8" y2="1"><stop stop-color="#fff4a3"/><stop offset=".45" stop-color="#fcb13c"/><stop offset="1" stop-color="#a94c13"/></linearGradient>
 </defs>
 <path data-part="cloth" stroke="#dcffff" stroke-width="2" fill="url(#linen)"/>
 <path data-part="fold" fill="#a59cd5" opacity=".35"/>
 <path d="M50 132 Q84 166 143 177" fill="none" stroke="#63312e" stroke-width="14"/>
 <path d="M50 129 Q84 163 143 174" fill="none" stroke="url(#leather)" stroke-width="10"/>
 <g id="eyes" fill="#241831">
 <ellipse cx="60" cy="104" rx="8.5" ry="17"/><ellipse cx="94" cy="104" rx="10" ry="18"/>
 <g fill="white"><circle cx="57" cy="98" r="3"/><circle cx="91" cy="98" r="3.5"/></g>
 </g>
 <g id="cap">
 <path d="M46 72Q21 40 49 26C66 12 128 7 155 37Q177 59 143 86Z" fill="url(#hat)" stroke="#701733" stroke-width="3"/>
 <path d="M50 29Q90 4 141 29" fill="none" stroke="#ffce8a" stroke-width="3"/>
 <path d="M42 59Q81 42 149 70L144 86Q82 57 45 76Z" fill="#362039"/>
 <path d="M44 61Q81 44 146 72" fill="none" stroke="#ffbf47" stroke-width="3"/>
 <path d="M120 75 Q18 95 9 70Q38 45 120 75" fill="#35172a" stroke="#662033" stroke-width="3"/>
 <path d="M10 69Q40 49 110 71Q40 61 10 69" fill="#db4953"/>
 <circle cx="136" cy="74" r="8" fill="url(#gold)"/>
 <g transform="rotate(-4 74 40)"><rect x="53" y="26" width="42" height="27" rx="5" fill="#fff0b3" stroke="#9d4622" stroke-width="2"/>
 <path d="M54 29L74 43 94 29" fill="none" stroke="#bf6e2c" stroke-width="3"/></g>
 </g>
 <g id="bagSprite">
 <rect x="98" y="154" width="75" height="56" rx="12" fill="#64242a" stroke="#602128" stroke-width="3"/>
 <rect x="99" y="153" width="67" height="50" rx="9" fill="url(#leather)"/>
 <path d="M98 162Q96 149 107 149H161Q173 149 167 179Q126 190 99 177Z" stroke="#66241e" stroke-width="3" fill="url(#leather)"/>
 <path d="M104 172Q135 181 163 173" stroke="#f9bd6b" stroke-dasharray="3 3" fill="none"/>
 <rect x="125" y="172" width="16" height="18" rx="4" fill="url(#gold)"/><circle cx="133" cy="180" r="3" fill="#863821"/>
 </g></svg>`
 const el=q=>node.querySelector(q)
 const cloth=el('[data-part=cloth]'),fold=el('[data-part=fold]'),eyes=el('#eyes'),cap=el('#cap'),bag=el('#bagSprite')
 node.pose=(t,speed)=>{
   const drift=1.6*speed, swing=Math.sin(t*3.8),end=161+drift+swing*6
   const a=221+7*swing,b=226+7*Math.sin(t*3.8+2)
   cloth.setAttribute('d',`M43 105C43 39 143 35 148 105Q150 181 ${end} ${a}Q${end+4} 238 ${end-15} 230Q${121+drift} 214 ${109+drift} ${b}Q${94+drift} 247 ${74+drift} ${a}Q${61+drift} 212 ${41+drift} ${b}Q${15+drift} 239 ${26+drift} 206Q44 169 43 105Z`)
   fold.setAttribute('d',`M${39+drift} ${b} Q${58+drift} 200 65 171Q${64+drift} 215 ${75+drift} ${a}Q${59+drift} 210 ${39+drift} ${b}M${108+drift} ${b}Q${123+drift} 197 120 180L${149+drift} 229Q${122+drift} 214 ${108+drift} ${b}`)
   const blink=Math.min(1,.065+Math.abs(t%4.3-4)*10)
   eyes.setAttribute('transform',`translate(0 104) scale(1 ${blink}) translate(0 -104)`)
   cap.setAttribute('transform',`rotate(${9+2*swing-speed*.45} 97 66)`)
   bag.setAttribute('transform',`rotate(${-9-5*Math.cos(t*3.8)-speed*.65} 125 151)`)
 }
 node.pose(0,0)
 return node
}

// Atmospheric particles use the full display density, including on phones.
export function atmosphere(scene){
 const layer=document.createElement('canvas')
 layer.id='air'
 scene.append(layer)
 const ctx=layer.getContext('2d')
 new ResizeObserver(()=>{
   const ratio=Math.min(2,devicePixelRatio)
   layer.width=scene.clientWidth*ratio;layer.height=scene.clientHeight*ratio
 }).observe(scene)
 const light=(x,y,r,rgb,amount)=>{
   const grad=ctx.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'rgba('+rgb+','+amount+')')
   grad.addColorStop(1,'rgba('+rgb+',0)')
   ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 return (t,room,tall)=>{
   const w=layer.width,h=layer.height
   ctx.clearRect(0,0,w,h)
   ctx.globalCompositeOperation='lighter'
   const gold='255,168,65'
   if(room===2){
     ctx.save()
     ctx.translate(w*.5,h*.20)
     ctx.rotate(Math.sin(t*.78)*.43)
     const ray=ctx.createLinearGradient(0,-h*.09,0,h*.09)
     for(const [p,a] of [[0,0],[.5,.24],[1,0]])ray.addColorStop(p,'rgba(255,204,129,'+a+')')
     ctx.fillStyle=ray
     ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,-h*.2);ctx.lineTo(w,h*.2);ctx.lineTo(-w,-h*.2);ctx.lineTo(-w,h*.2);ctx.fill()
     ctx.restore()
   }
   for(let i=0;i<42;i++){
     const age=(t*(.036+.02*(i%4))+i*.618)%1
     const x=w*((i*.3827+.05*Math.sin(t*.7+i)+1)%1)
     const y=h*(1-age)
     const k=Math.sin(age*Math.PI)*(.58+.42*Math.sin(i+t*2))
     const radius=h*(.0012+.00052*(i%4))
     light(x,y,radius*4,gold,k*.25)
     light(x,y,radius,gold,k)
   }
   if(room===1){
     const x=w*(tall?.29:.42)
     light(x,h*.59,h*.14,gold,.19+.06*Math.sin(t*12))
     for(let i=0;i<23;i++){
       const age=(i*.723+t*.47)%1
       light(x+h*(.063*Math.cos(i*5)+.02*Math.sin(t*2+i)),h*(.62-.28*age),h*.004,gold,1-age)
     }
   }
 }
}
export function lite(canvas,tall){
 const ctx=canvas.getContext('2d')
 return t=>{
   ctx.clearRect(0,0,canvas.width,canvas.height)
   ctx.fillStyle='rgba(255,226,145,'+(.08+.04*Math.sin(4*t))+')'
   ctx.beginPath()
   ctx.arc(canvas.width*(tall?.49:.39),canvas.height*(tall?.42:.32),37,0,7)
   ctx.fill()
 }
}
