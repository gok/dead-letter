import {mailCarrier,lite,atmosphere} from './sprites.js'
const $=s=>document.querySelector(s), scene=$('section'), modal=$('dialog')
let canvas=$('canvas')
const icons=[
 '<rect x="1" y="3.6" width="18" height="13" rx="2" fill="#ffdf9a"/><path d="M2 15L9 9H11L18 15M2 5L10 11L18 5" fill="none" stroke="#c48341" stroke-width=".9"/><circle cx="10" cy="10" r="2.8" fill="#ba3433"/><circle cx="10" cy="10" r="1.7" fill="none" stroke="#fc8663" stroke-width=".45"/>',
 '<path fill="#79cddd" d="M.5 10Q6 2 15 9L19 5Q18 10 19 15L15 11Q6 18 .5 10"/><path fill="white" d="M1 10Q7 13 15 11Q6 18 1 10"/><circle cx="4.8" cy="9.5" r="1" fill="#241538"/>',
 '<path stroke="#ec963c" stroke-width="2.7" d="M12 8L3 17M5 15L8 18M8 12L10 14"/><path stroke="#ffe689" stroke-width="1.25" d="M12 8L3 17M5 15L8 18M8 12L10 14"/><circle cx="14" cy="6" r="4" stroke="#ffda69" stroke-width="2.3"/>',
 '<path fill="#ffc171" d="M1 5Q1 4 2 4H18Q19 4 19 5V8A2 2 0 0 0 19 12V15Q19 16 18 16H2Q1 16 1 15V12A2 2 0 0 0 1 8Z"/><path stroke="#95373a" stroke-dasharray="2" d="M13 5V15"/><circle cx="7" cy="10" r="2.7" fill="#95373a"/>'
].map(i=>'<svg viewBox="0 0 20 20">'+i+'</svg>')
$('#title').insertAdjacentHTML('afterbegin',icons[0])
const read=(p,n)=>new TextDecoder().decode(new Uint8Array(wasm.memory.buffer,p,n))
let render=()=>{},shader
const {instance:{exports:wasm}}=await WebAssembly.instantiateStreaming(fetch('story.wasm'),{env:{
 display:(p,n)=>update(read(p,n)),pipeline:(p,n)=>shader=read(p,n),draw:t=>{if(!room)render(t)},position,found
}})
function button(parent,label,fn,cls=''){
 const b=document.createElement('button')
 b.className=cls;b.ariaLabel=label;b.onclick=fn;parent.append(b);return b
}
const portrait=matchMedia('(orientation: portrait)')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const names=['Pier 13','Smokery','Lighthouse']
const pip=mailCarrier(),mist=atmosphere(scene)
let speed=0
const key=document.createElement('div')
key.id='beak'
key.innerHTML='<svg viewBox="0 0 24 54"><g stroke="#b05512" stroke-width="7"><path d="M12 18V49M12 46H20M12 39H17"/><circle cx="12" cy="11" r="8"/></g><g stroke="url(#brass)" stroke-width="4.5"><defs><linearGradient id="brass" x2=".7" y2="1"><stop stop-color="#fffdb9"/><stop offset=".5" stop-color="#ffb829"/><stop offset="1" stop-color="#fff499"/></linearGradient></defs><path d="M12 18V49M12 46H20M12 39H17" stroke="#ffcc4d"/><circle cx="12" cy="11" r="8"/></g></svg>'
const signal=document.createElement('div')
signal.id='signal'
signal.textContent='INK → MOON → SMOKE'
const aura=document.createElement('div')
aura.id='aura'
scene.append(aura,key,pip,signal)
const areas=[
 [[1,'Mr. Boggs',12,41,15.5,23],[2,'Bell',27.5,55,6,10],[3,'Sardines',0,74,20,20],[4,'Gull',84,56,15,18],
 [5,'Ferry',65,29,35,27],[6,'Notice',6,43,6,18],[7,'Moon',52,2,18,30],[9,'Skull',13,42,4,6],[19,'Other Side',42,32,22,16]],
 [[50,'Chef Inky',51,38,17,22],[51,'Smoker',34,31,16,35],[52,'Ledger',46,61,15,13]],
 [[54,'Lens',38,2,24,36],[55,'Chest',40,61,20,23],[56,'Lever',36,39,12,21],[57,'Wheel',50,39,14,21]]
]
const upright=[[15,47,21,15],[36,55,12,8],[0,76,30,17],[73,65,27,14],[54,34,46,23],[4,48,11,13],[29,0,46,26],[15,47,7,6],[41,26,41,8]]
const spots=new Map()
const choices=$('#choices')
let room=-1,hop=-1000,previousStage='0',lastX=48
const stamp=button(scene,'Lost stamp',()=>{
 const [x,y]=perches[room]
 go(x,y)
},'stamp')
const perches=[[16,19],[78,17],[18,17]]
stamp.innerHTML='<span>✦</span>'
const recovered=new Set()
const toast=document.createElement('div')
toast.id='stampToast'
toast.setAttribute('role','status')
toast.hidden=true
scene.append(toast)
let timer
function found(index,count){
 recovered.add(index)
 stamp.hidden=true
 toast.textContent=['The postmark is from tomorrow.','The ink smells like Mum’s kitchen.','That’s my handwriting…'][index]
 toast.textContent='Stamp '+count+'/3 · '+toast.textContent
 toast.hidden=false
 clearTimeout(timer)
 timer=setTimeout(()=>toast.hidden=true,3000)
}
function position(x,y,angle){
 if(Math.abs(x-lastX)>.03)pip.style.setProperty('--face',x>lastX?-1:1)
 speed=Math.abs(angle)
 lastX=x
 pip.style.left=x+'%'
 pip.style.top=y+'%'
 pip.style.rotate=angle+'deg'
}
function go(x,y,snap=false){
 wasm.fly(Math.max(11,Math.min(89,x)),Math.max(16,Math.min(83,y)),snap||reduced.matches)
}
scene.addEventListener('click',e=>{
 if(e.target.closest('button,#choices'))return
 const bounds=scene.getBoundingClientRect()
 go(100*(e.clientX-bounds.left)/bounds.width,100*(e.clientY-bounds.top)/bounds.height)
})
function interact(id){
 if(!reduced.matches){
   hop=performance.now()
   if(id>=61&&id<=65){
     for(let i=0;i<id-60;i++){
       const note=document.createElement('i')
       note.className='chime'
       note.textContent='✦'
       spots.get(2).append(note)
       note.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-2.5em)'}],{delay:i*155,duration:400,fill:'both'}).onfinish=()=>note.remove()
     }
   }
 }
 wasm.action(id)
}
function route(side,dir){
 const b=button(scene,side,()=>interact(40+(room+dir+3)%3),'route')
 b.id=side
 return b
}
const left=route('left',-1),right=route('right',1)
function layout(){
 const tall=portrait.matches
 canvas.width=tall?1024:1671
 canvas.height=tall?1536:941
 for(const b of spots.values())b.remove()
 spots.clear()
 areas[room].forEach(([id,label,x,y,w,h],i)=>{
   if(tall){
     if(room===0)[x,y,w,h]=upright[i]
     else {x=(x-31.24)/.3752;w/=.3752}
   }
   const b=button(scene,label,()=>{
     const mid=x+w/2
     go(mid+(mid>50?-1:1)*(tall?21:13),y+h/2+8)
     interact(id)
   },'hot')
   spots.set(id,b)
   b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
 })
 scene.append(choices)
}
portrait.addEventListener('change',()=>{layout();loadArt()})
function enter(next){
 const old=room
 room=next
 scene.dataset.room=room
 stamp.hidden=recovered.has(room)
 stamp.style.left=perches[room][0]+'%'
 stamp.style.top=perches[room][1]+'%' 
 left.textContent='‹ '+names[(room+2)%3]
 right.textContent=names[(room+1)%3]+' ›'
 left.ariaLabel=names[(room+2)%3]
 right.ariaLabel=names[(room+1)%3]
 $('#place').textContent=names[room]
 layout()
 go(old<0?48:next===(old+1)%3?12:88,74,true)
 if(old>=0){
   go(room===2?14:48,room===1?81:room===2?69:74)
   if(!reduced.matches)scene.animate([{opacity:.32},{opacity:1}],{duration:320})
 }
}
const inventory={
 10:['Sealed letter',icons[0]],11:['Sardine',icons[1]],12:['Brass key',icons[2]],14:['Ferry ticket',icons[3]],
 15:['Smoked sardine',icons[1].replace('#79cddd','#e7772c').replace('white','#ffc55c')],
 13:['Glass slide','<svg viewBox="0 0 20 20"><path fill="#82ebfa" d="M2 3H18V17H2Z"/><path fill="#295574" d="M4 5H16V15H4Z"/><path fill="#b6faff" d="M5 10L10 5H13L5 13Z"/></svg>'],
 16:['Printing die','<svg viewBox="0 0 20 20"><path fill="#f4b657" d="M2 2H18V18H2Z"/><path fill="#943a28" d="M4 5H16V8H12V15H8V8H4Z"/></svg>']
}
function update(data){
 const [place,stage,held,menu,slide,name,line]=data.split('|')
 if(+place!==room)enter(+place)
 key.hidden=room!==0||+stage>=3
 signal.hidden=room!==2||slide==='0'
 $('#speech').innerHTML='<strong>'+name+'</strong>'+line
 left.hidden=right.hidden=menu!=='0'
 choices.replaceChildren()
 choices.classList.toggle('code',menu==='2')
 const answers=[[],[[31,'One ticket, please.'],[32,'Anyone asking for me?']],[[61,'1'],[62,'2'],[63,'3'],[64,'4'],[65,'5']],[[33,'Who’s your best customer?'],[34,'Seen the keeper?']]]
 if(+menu)for(const [id,text] of [...answers[menu],[8,menu==='2'?'×':'Never mind.']])button(choices,text,()=>interact(id)).textContent=text
 const bag=$('#bag')
 bag.replaceChildren()
 const items=[10,[0,11,15,12,16,0,14,0][stage],+stage>=4&&slide==='0'?13:0].filter(Boolean)
 while(items.length<4)items.push(0)
 items.forEach(id=>{
 if(!id){bag.insertAdjacentHTML('beforeend','<div class=slot></div>');return}
 const [label,icon]=inventory[id]
 const b=button(bag,label,()=>interact(id),'slot'+(held==id?' selected':''))
 b.title=label;b.innerHTML=icon
 })
 if(!reduced.matches){
   $('#speech').animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:145})
   if(previousStage!==stage && ['1','2','3','4','6'].includes(stage)){
     bag.children[1].animate([{transform:'translateY(-16px) scale(.75)',opacity:.4},{transform:'scale(1.14)',filter:'brightness(2)'},{transform:'none'}],{duration:450})
   }
 }
 previousStage=stage
 if(stage==='7'){
 modal.innerHTML='<em>CHAPTER ONE COMPLETE</em><h2>'+name+'</h2><p>'+line+'</p>'
 button(modal,'Play again',()=>{modal.close();recovered.clear();room=-1;toast.hidden=true;wasm.action(0)}).textContent='Play again'
 modal.showModal()
 }
}
modal.oncancel=e=>e.preventDefault()
$('#eye').onclick=()=>scene.classList.toggle('show')
onkeydown=e=>{if(e.code==='Space'&&!modal.open&&!e.repeat){e.preventDefault();$('#eye').click()}}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#help').onclick=()=>{
 modal.innerHTML='<h2>How to play</h2><p>Tap to fly. Use the arrows to travel between the pier, smokery and lighthouse. Select an item in your bag, then tap where to use it.</p><p>Fly through three lost stamps for a secret ending. The eye reveals hotspots. Ask twice for a stronger hint.</p>'
 for(const [text,id] of [['Get a hint',21],['Keep playing',0]])button(modal,text,()=>{modal.close();if(id)wasm.action(id)}).textContent='[ '+text+' ] '
 modal.showModal()
}
wasm.init()
let loadArt=()=>{}
async function gpu(){
 if(reduced.matches)return
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter)return fallback()
 const d=await adapter.requestDevice()
 // Software adapters can lack a shared presentation surface.
 const soft=adapter.info?.isFallbackAdapter || adapter.info?.architecture==='swiftshader'
 const ctx=canvas.getContext(soft?'2d':'webgpu')
 const format=soft?'rgba8unorm':navigator.gpu.getPreferredCanvasFormat()
 if(!soft)ctx.configure({device:d,format})
 const buffer=d.createBuffer({size:16,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
 const module=d.createShaderModule({code:shader})
 const pipe=await d.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vs'},fragment:{module,entryPoint:'fs',targets:[{format}]}})
 let current=0,texture,output,readback
 loadArt=async()=>{
 const version=++current
 render=()=>{}
 canvas.style.visibility='hidden'
 const img=await createImageBitmap(await (await fetch(portrait.matches?'portrait.png':'pier.png')).blob())
 if(version!==current){img.close();return}
 texture?.destroy()
 const size=[img.width,img.height]
 const tex=d.createTexture({size,format:'rgba8unorm',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT})
 const staging=new OffscreenCanvas(...size)
 const pixels=staging.getContext('2d',{willReadFrequently:true})
 pixels.drawImage(img,0,0)
 d.queue.writeTexture({texture:tex},pixels.getImageData(0,0,...size).data,{bytesPerRow:img.width*4},size)
 texture=tex
 img.close()
 const group=d.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:[{binding:0,resource:tex.createView()},{binding:1,resource:{buffer}}]})
 const stride=Math.ceil(size[0]/64)*256
 output?.destroy()
 readback?.destroy()
 if(soft){
   output=d.createTexture({size,format,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_SRC})
   readback=d.createBuffer({size:stride*size[1],usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
 }
 const copy=readback
 let busy=false,lastDraw=-1
 render=async t=>{
 if(busy||t-lastDraw<.031)return
 lastDraw=t
 busy=true
 d.queue.writeBuffer(buffer,0,new Float32Array([t,bounce(),key.hidden?0:1,0]))
 const encoder=d.createCommandEncoder()
 const pass=encoder.beginRenderPass({colorAttachments:[{view:(output??ctx.getCurrentTexture()).createView(),loadOp:'clear',storeOp:'store'}]})
 pass.setPipeline(pipe);pass.setBindGroup(0,group);pass.draw(3);pass.end()
 if(soft)encoder.copyTextureToBuffer({texture:output},{buffer:copy,bytesPerRow:stride},size)
 d.queue.submit([encoder.finish()])
 if(soft){
   try{
     await copy.mapAsync(GPUMapMode.READ)
     if(version===current)ctx.putImageData(new ImageData(new Uint8ClampedArray(copy.getMappedRange()),stride/4,size[1]),0,0)
     copy.unmap()
   }catch(e){if(version===current)fallback()}
 }
 busy=false
 }
 canvas.style.visibility='visible'
 }
 await loadArt()
 canvas.dataset.renderer='webgpu'
 d.lost.then(fallback)
}
function bounce(){return Math.max(0,1-(performance.now()-hop)/390)**2}
function fallback(){
 if(canvas.dataset.renderer==='lite')return
 render=()=>{}
 const next=canvas.cloneNode()
 canvas.replaceWith(next)
 canvas=next
 canvas.style.visibility='visible'
 canvas.dataset.renderer='lite'
 let version=0
 loadArt=async()=>{
   const id=++version
   render=()=>{}
   const draw=await lite(canvas,portrait.matches)
   if(id===version)render=t=>draw(t,bounce())
 }
 loadArt()
}
let last=-100
function loop(t){
 if(!reduced.matches){
   if(t-last>=32){mist(t/1000,room,portrait.matches);last=t}
   wasm.frame(t/1000)
   pip.pose(t/1000,speed)
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
gpu().catch(e=>{console.warn(e);fallback()})
