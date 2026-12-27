import {scenePixels,lite} from './sprites.js'
const $=s=>document.querySelector(s), scene=$('section'), modal=$('dialog')
let canvas=$('canvas')
const icons=[
'<path fill="#ffdc96" d="M1 4H19V16H1Z"/><path fill="#ab5a30" d="M1 5H3L10 10L17 5H19L10 13Z"/><path fill="#ef4844" d="M8 9H12V13H8Z"/>',
'<path fill="#79cddd" d="M1 10L5 6H13L16 9L20 5V15L16 11L13 14H5Z"/><path fill="white" d="M4 11H15L12 14H6Z"/><path fill="black" d="M5 8H7V10H5Z"/>',
'<path stroke="#ffbe48" stroke-width="2.5" d="M12 8L3 17M5 15L8 18M8 12L10 14"/><circle cx="14" cy="6" r="4" stroke="#ffda69" stroke-width="2"/>',
'<path fill="#ffc171" d="M1 5H19V9H17V11H19V15H1V11H3V9H1Z"/><path stroke="#95373a" stroke-dasharray="2" d="M13 5V15"/><path fill="#95373a" d="M6 8H10V12H6Z"/>'
].map(i=>'<svg viewBox="0 0 20 20">'+i+'</svg>')
$('#title').insertAdjacentHTML('afterbegin',icons[0])
const read=(p,n)=>new TextDecoder().decode(new Uint8Array(wasm.memory.buffer,p,n))
let render=()=>{},shader
const {instance:{exports:wasm}}=await WebAssembly.instantiateStreaming(fetch('story.wasm'),{env:{
 display:(p,n)=>update(read(p,n)),pipeline:(p,n)=>shader=read(p,n),draw:t=>render(t)
}})
function button(parent,label,fn,cls=''){
 const b=document.createElement('button')
 b.className=cls;b.ariaLabel=label;b.onclick=fn;parent.append(b);return b
}
const targets=[
 ['Mr. Boggs',12,41,15.5,23],['Bell',27.5,55,6,10],['Sardines',0,74,20,26],['Gull',84,56,15,18],
 ['Ferry',65,29,35,27],['Notice',6,43,6,18],['Moon',52,2,18,30],['Pip',41,54,12,34],['Skull',13,42,4,6],['Other Side',42,32,22,16]
]
const portrait=matchMedia('(orientation: portrait)')
const upright=[
 [15,47,21,15],[36,55,12,8],[0,76,30,22],[73,65,27,14],
 [54,34,46,23],[4,48,11,13],[29,0,46,26],[37,63,24,25],
 [15,47,7,6],[41,26,41,8]
]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let hop=-1000,previousStage='0'
function interact(id){
 if(!reduced.matches){
   hop=performance.now()
   const b=spots[id-1]
   if(b){
     const ring=document.createElement('i')
     ring.className='pulse'
     b.append(ring)
     ring.animate([{transform:'scale(.25)',opacity:1},{transform:'scale(1.5)',opacity:0}],{duration:440,easing:'ease-out'}).onfinish=()=>ring.remove()
   }
   if(id>=33&&id<=35){
     for(let i=0;i<id-30;i++){
       const note=document.createElement('i')
       note.className='chime'
       note.textContent='✦'
       spots[1].append(note)
       note.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-2.5em)'}],{delay:i*220,duration:540,fill:'both'}).onfinish=()=>note.remove()
     }
   }
 }
 wasm.action(id)
}
const spots=targets.map(([label],i)=>{
 const b=button(scene,label,()=>interact(i+1),'hot')
 return b
})
function layout(){
 const tall=portrait.matches
 canvas.width=tall?1024:1672
 canvas.height=tall?1536:941
 spots.forEach((b,i)=>{
 const [x,y,w,h]=tall?upright[i]:targets[i].slice(1)
 b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
})
}
layout()
portrait.addEventListener('change',()=>{layout();loadArt()})
const choices=$('#choices')
scene.append(choices)
function update(data){
 const [stage,held,menu,name,line]=data.split('|')
 $('#speech').innerHTML='<strong>'+name+'</strong>'+line
 choices.replaceChildren()
 const answers=[[],[[31,'One ticket, please.'],[32,'Has anyone been asking for me?']],[[33,'Three'],[34,'Four'],[35,'Five']]]
 if(+menu)for(const [id,text] of [...answers[menu],[8,'Never mind.']])button(choices,text,()=>interact(id)).textContent=text
 const bag=$('#bag')
 bag.replaceChildren()
 ;[10,...([1,2,4].includes(+stage)?[10+Number(stage)]:[]),0,0,0].slice(0,4).forEach(id=>{
 if(!id){bag.insertAdjacentHTML('beforeend','<div class=slot></div>');return}
 const i=id===14?3:id-10
 const label=['Sealed letter','Sardine','Brass key','Ferry ticket'][i]
 const b=button(bag,label,()=>interact(id),'slot'+(held==id?' selected':''))
 b.title=label;b.innerHTML=icons[i]
 })
 if(!reduced.matches){
   $('#speech').animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:145})
   if(previousStage!==stage && ['1','2','4'].includes(stage)){
     bag.children[1].animate([{transform:'translateY(-16px) scale(.75)',opacity:.4},{transform:'scale(1.14)',filter:'brightness(2)'},{transform:'none'}],{duration:450})
   }
 }
 previousStage=stage
 if(stage==='5'){
 modal.innerHTML='<em>CHAPTER ONE COMPLETE</em><h2>'+name+'</h2><p>'+line+'</p>'
 button(modal,'Play again',()=>{modal.close();wasm.action(0)}).textContent='Play again'
 modal.showModal()
 }
}
modal.oncancel=e=>e.preventDefault()
$('#eye').onclick=()=>scene.classList.toggle('show')
onkeydown=e=>{if(e.code==='Space'&&!modal.open&&!e.repeat){e.preventDefault();$('#eye').click()}}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#help').onclick=()=>{
 modal.innerHTML='<h2>How to play</h2><p>Tap people and objects to investigate. Select an item in your bag, then tap where to use it.</p><p>Use the eye or press Space to reveal hotspots.</p>'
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
 d.queue.writeTexture({texture:tex},scenePixels(pixels,...size,portrait.matches),{bytesPerRow:img.width*4},size)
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
 let busy=false
 render=async t=>{
 if(busy)return
 busy=true
 d.queue.writeBuffer(buffer,0,new Float32Array([t,bounce(),0,0]))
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
 if(!reduced.matches && t-last>=40){wasm.frame(t/1000);last=t}
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
gpu().catch(e=>{console.warn(e);fallback()})
