/* 小凤的语音播放器。音频和声音偏好只留在当前页面。 */
(() => {
'use strict'
const decode=encoded=>{
 if(typeof encoded!=='string'||encoded.length>3000000||!encoded.startsWith('UklG'))throw Error('audio')
 const s=atob(encoded)
 if(s.slice(8,12)!=='WAVE')throw Error('audio')
 const bytes=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
 return bytes.buffer
}
const pronunciation=s=>s.replace(/畲/g,'奢').replace(/3D/gi,'三维')
window.FengVoice=function({doll,onState,onError}){
 const synth=window.speechSynthesis
 const Context=window.AudioContext||window.webkitAudioContext
 let ctx,source,utter,frame,watch,ticket=0
 let playing=false
 function state(value,kind){
  playing=value
  doll.classList.toggle('is-talking',value)
  doll.classList.toggle('fg-meter',value&&kind==='audio')
  document.body.classList.toggle('fg-speaking',value)
  window.dispatchEvent(new Event('fengyi-speech'))
  onState(value,kind)
 }
 function stop(){
  ++ticket
  clearTimeout(watch)
  cancelAnimationFrame(frame)
  if(source){
   source.onended=null
   try{source.stop()}catch{}
   source.disconnect();source=null
  }
  if(utter){
   utter.onend=utter.onerror=utter.onstart=null
   utter=null;synth.cancel()
  }
  doll.style.removeProperty('--fg-mouth')
  if(playing)state(false)
 }
 // Browsers require this to run during the user's tap, before any network request.
 function unlock(){
  if(!Context)return
  try{
   ctx??=new Context()
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   const prime=ctx.createBufferSource()
   prime.buffer=ctx.createBuffer(1,1,ctx.sampleRate)
   prime.connect(ctx.destination);prime.start()
  }catch{}
 }
 function nativeVoices(){
  return (synth?.getVoices?.()||[]).filter(v=>/^(?:zh(?:[-_]CN|[-_]Hans|$)|cmn)/i.test(v.lang)&&v.localService)
 }
 function browser(text,rate,id){
  const failed=()=>{
   if(ticket===id){stop();onError('设备没有可用的中文语音，仍可阅读文字。')}
  }
  if(!synth||!window.SpeechSynthesisUtterance)return failed()
  const voices=nativeVoices()
  if(!voices.length)return failed()
  const u=utter=new SpeechSynthesisUtterance(pronunciation(text))
  u.lang='zh-CN';u.rate=rate;u.pitch=1.08
  const choose=voices.find(v=>/Xiaoxiao|Tingting|婷婷|Xiaoyi|Huihui|慧慧|晓晓/i.test(v.name))||voices[0]
  if(choose)u.voice=choose
  u.onstart=()=>{
   if(id!==ticket)return
   clearTimeout(watch);state(true,'device')
   watch=setTimeout(()=>{if(id===ticket)stop()},Math.max(18000,text.length*650/rate))
  }
  u.onend=()=>{if(id===ticket){utter=null;stop()}}
  u.onerror=failed
  watch=setTimeout(failed,4500)
  try{synth.speak(u)}catch{failed()}
 }
 async function sound(bytes,id,rate){
  if(!ctx||ctx.state!=='running')throw Error('locked')
  const buffer=await ctx.decodeAudioData(bytes)
  if(ticket!==id)return
  const out=source=ctx.createBufferSource(),meter=ctx.createAnalyser()
  out.buffer=buffer;out.playbackRate.value=rate
  meter.fftSize=1024
  out.connect(meter);meter.connect(ctx.destination)
  const samples=new Float32Array(meter.fftSize)
  let openness=0
  function move(){
   if(id!==ticket)return
   meter.getFloatTimeDomainData(samples)
   let sum=0
   for(const v of samples)sum+=v*v
   const level=Math.min(1,Math.sqrt(sum/samples.length)*8)
   openness=Math.max(level,openness*.72)
   doll.style.setProperty('--fg-mouth',(.15+openness*1.14).toFixed(2))
   frame=requestAnimationFrame(move)
  }
  out.onended=()=>{meter.disconnect();if(id===ticket)stop()}
  out.start();state(true,'audio');move()
 }
 async function speak(item,rate=1){
  stop()
  const id=ticket
  if(item.audio){
   try{
    await sound(decode(item.audio),id,rate)
    return
   }catch{
    if(id!==ticket)return
    onError('录音未能播放，尝试设备朗读。')
   }
  }
  if(synth&&synth.getVoices().length===0){
   // The voice inventory loads asynchronously on some Android browsers.
   for(let i=0;i<8&&ticket===id&&!nativeVoices().length;i++)await new Promise(r=>setTimeout(r,140))
  }
  if(id===ticket)browser(item.reply,rate,id)
 }
 nativeVoices()
 return {speak,stop,unlock,available:!!(Context||synth)}
}
})()