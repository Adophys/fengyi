/* 小凤是展厅的虚拟角色。展品、视角和来源由站内白名单确定。 */
(() => {
'use strict'
const E=window.FengGuideEngine
if(!E||!window.FengPortrait)return
const path=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const x=path('M6 6l12 12M6 18L18 6')
const sound=path('M3 9h4l5-4v14l-5-4H3z M16 9a5 5 0 0 1 0 6 M19 6a9 9 0 0 1 0 12')
const mic=path('M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M9 22h6')
const send=path('M12 19V5M5 12l7-7 7 7')
const wave=path('M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4')
const host=document.createElement('div')
host.id='feng-guide'
host.innerHTML='<section id="fg-panel" aria-label="小凤导览" hidden>'+
 '<div class="fg-row"><div class="fg-image" aria-hidden="true"></div>'+
 '<h2>小凤</h2><button type="button" class="fg-location" title="回顾我的足迹" aria-label="回顾我的足迹"></button><button type="button" class="fg-read" aria-pressed="false">'+sound+'<span>听讲解</span></button>'+
 '<button type="button" class="fg-close" aria-label="收起导览">'+x+'</button></div>'+
 '<div class="fg-body"><p class="fg-question" hidden></p><p class="fg-answer" aria-live="polite"></p><div class="fg-credit"></div></div>'+
 '<div class="fg-choices" aria-label="接着聊"></div>'+
 '<form class="fg-form" autocomplete="off"><button type="button" class="fg-mic" aria-label="语音提问" title="使用浏览器语音识别" aria-pressed="false">'+mic+'</button>'+
 '<input type="text" maxlength="240" enterkeyhint="send" placeholder="问小凤，或说你想去哪儿" aria-label="向小凤提问"><button type="submit" class="fg-send" aria-label="发送">'+send+'</button></form>'+
 '<p class="fg-status" role="status" hidden></p></section>'
document.body.appendChild(host)
const $=s=>host.querySelector(s)
const panel=$('#fg-panel'), question=$('.fg-question'), answer=$('.fg-answer'),credit=$('.fg-credit')
const choices=$('.fg-choices'),form=$('form'),input=$('input'),read=$('.fg-read'),voice=$('.fg-mic'),info=$('.fg-status')
const doll=document.createElement('span')
doll.className='fg-character'
doll.innerHTML=window.FengPortrait
doll.setAttribute('aria-hidden','true')
const button=document.createElement('button')
button.type='button'
button.className='fg-call'
button.setAttribute('aria-controls','fg-panel')
button.setAttribute('aria-label','找小凤带路')
button.setAttribute('aria-expanded','false')
button.innerHTML='<span class="fg-hello">'+wave+'<span>我是小凤，跟我逛逛</span></span><span class="fg-mini">问小凤</span>'
const getScene=()=>E.scenes.includes(location.hash.slice(1))?location.hash.slice(1):'hall0'
let scene=getScene(),visited=[],active=false,auto=false,utter=null,rec=null,latest=null,pending=null,batch=0,waveTimer
const memory='fengyi.rooms.1'
try{visited=JSON.parse(sessionStorage.getItem(memory)||'[]').filter(v=>E.scenes.includes(v))}catch{visited=[]}
const remember=()=>{
 if(!visited.includes(scene))visited.push(scene)
 try{sessionStorage.setItem(memory,JSON.stringify(visited))}catch{}
}
const endpoint=document.querySelector('meta[name=fengyi-guide-endpoint]')?.content.trim()||''
const cloud=/^https:\/\/[a-z0-9.-]+\/guide$/i.test(endpoint)
if(cloud)document.querySelector('#guidePrivacy').textContent='使用千问讲解时，问题、当前场景、上次讲解条目编号和本次走过的展区会发给导游服务与模型提供方。回答可能有误，详见资料出处。浏览器语音识别和朗读可能调用在线服务。请勿输入个人隐私。'
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
const speakOK='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window
function message(text=''){
 info.hidden=!text
 info.textContent=text
}
function animate(){
 clearTimeout(waveTimer)
 doll.classList.remove('is-waving')
 requestAnimationFrame(()=>doll.classList.add('is-waving'))
 waveTimer=setTimeout(()=>doll.classList.remove('is-waving'),1850)
}
function updateButtons(){
 read.hidden=!speakOK
 read.setAttribute('aria-pressed',String(auto))
 read.querySelector('span').textContent=auto?'关讲解':'听讲解'
 read.title=auto?'停止朗读和自动讲解':'朗读这段话，之后自动讲解'
 voice.setAttribute('aria-pressed',String(!!rec))
 voice.setAttribute('aria-label',rec?'停止语音输入':'语音提问')
 $('.fg-send').disabled=!input.value.trim()
}
function silence(){
 const was=utter
 utter=null
 if(was)window.speechSynthesis.cancel()
 doll.classList.remove('is-talking')
}
function narrate(){
 silence()
 if(!auto||!speakOK||!active||!latest?.reply||document.hidden||rec)return
 const u=utter=new SpeechSynthesisUtterance(latest.reply)
 u.lang='zh-CN';u.rate=1;u.pitch=1.09
 const zh=window.speechSynthesis.getVoices().filter(v=>/^zh[-_]CN/i.test(v.lang))
 const pick=zh.find(v=>/Xiaoxiao|Tingting|婷婷|Xiaoyi/i.test(v.name))||zh.find(v=>v.localService)||zh[0]
 if(pick)u.voice=pick
 u.onstart=()=>{if(utter===u)doll.classList.add('is-talking')}
 u.onend=()=>{if(utter===u){utter=null;doll.classList.remove('is-talking')}}
 u.onerror=()=>{if(utter===u){u.onend();auto=false;updateButtons();message('暂时无法朗读，请检查设备的中文语音设置。')}}
 try{window.speechSynthesis.speak(u)}catch{u.onerror()}
}
function endMic(){
 const old=rec;rec=null
 if(old)try{old.abort()}catch{}
 input.readOnly=false
 updateButtons()
}
function listen(){
 if(!Speech){message('浏览器暂不支持语音识别，可以用键盘上的语音输入。');input.focus();return}
 if(rec){endMic();message();return}
 silence()
 try{
  const r=rec=new Speech()
  r.lang='zh-CN';r.interimResults=true;r.continuous=false
  updateButtons();input.readOnly=true
  message('正在听，试试说“带我看银牌”。再点话筒可取消。')
  r.onresult=e=>{
   if(rec!==r)return
   const line=e.results[e.results.length-1],s=line[0].transcript.trim().slice(0,240)
   if(!line.isFinal){message('正在听 · '+s);return}
   endMic()
   if(s)ask(s)
   else message('没有听清，请再说一遍。')
  }
  r.onerror=e=>{
   if(r!==rec)return
   endMic()
   message(e.error==='not-allowed'||e.error==='service-not-allowed'?'未获麦克风权限，可直接打字提问。':'语音识别暂不可用，可以打字或用键盘语音输入。')
  }
  r.onend=()=>{if(r===rec){endMic();message('没有听清，请再说一次或打字提问。')}}
  r.start()
 }catch{endMic();message('语音识别暂不可用，请用文字提问。')}
}
function present(data,q='',byModel=false){
 latest=data
 question.hidden=!q;question.textContent=q?'你 · '+q:''
 question.title=q
 answer.textContent=data.reply
 const f=Object.hasOwn(E.records,data.factId)?E.records[data.factId]:null
 credit.replaceChildren()
 if(byModel){const small=document.createElement('span');small.textContent='千问生成';credit.append(small)}
 if(f){
  const element=document.createElement(f.url?'a':'span')
  if(f.url){element.href=f.url;element.rel='noreferrer noopener';element.target='_blank'}
  element.textContent=f.source+(f.url?' ↗':'')
  credit.append(element)
 }
 credit.hidden=!credit.childElementCount
 choices.replaceChildren()
 const options=data.choices||E.suggestions[scene]
 for(const option of options){
  const c=document.createElement('button')
  c.type='button';c.textContent=option
  c.onclick=()=>ask(option,true)
  choices.append(c)
 }
 $('.fg-body').scrollTop=0;choices.scrollLeft=0
 $('.fg-location').textContent=E.names[E.room(scene)]
 narrate()
}
function welcome(){
 if(scene==='hall0'){
  present({reply:visited.length>1?'又回到湖畔啦！我还记得我们逛过的地方。要不要去下一站？':'我叫小凤，就住在这对屋檐下。想先看看会转的银牌，还是跟我沿着红丝线走进主厅？',choices:visited.length>1?['我去过哪儿','带我入馆','带我拼花']:E.suggestions.hall0})
 }else{
  const id=E.describe[scene]
  present({factId:id,reply:E.records[id].text})
 }
}
function attach(){
 const home=scene==='hall0'
 button.classList.toggle('fg-home',home)
 button.setAttribute('aria-expanded',String(active))
 const anchor=document.querySelector(home?'#app .plate':'#app header .icons')
 if(!anchor)return
 if(home)anchor.append(button)
 else anchor.prepend(button)
 button.hidden=active
 if(!active)button.prepend(doll)
}
function toggle(open){
 active=open
 panel.hidden=!active;button.hidden=active
 document.body.classList.toggle('fg-open',active)
 button.setAttribute('aria-expanded',String(open))
 if(active){
  $('.fg-image').append(doll);animate()
  if(!latest)welcome()
  else narrate()
  $('.fg-close').focus({preventScroll:true})
 }else{
  cancel();pending=null;message();silence();endMic();attach()
  button.focus({preventScroll:true})
 }
}
function cancel(){
 batch++
 if(controller)controller.abort()
 controller=null
 panel.removeAttribute('aria-busy')
 doll.classList.remove('is-thinking')
}
function operate(action,data){
 if(!E.controls.includes(action))return
 const select=id=>document.querySelector('#app #'+id)
 const spin=select('spin')
 if(scene==='crown'&&document.querySelector('#app .orbit')?.hidden){
  Object.assign(data,{reply:'当前浏览器没能打开三维模型。点“对照图稿”也能放大银牌的纹路。',factId:'',choices:['打开对照图稿','去服饰馆']});return
 }
 if(action==='stop'||action==='spin'){
  if(spin&&(spin.getAttribute('aria-pressed')==='true')!==(action==='spin'))spin.click()
 }else{
  const b=select(action)
  if(b?.disabled)data.reply='这个视角已经到缩放边界了。可以试试恢复原样。'
  else b?.click()
 }
 const b=select(action)
 if(b){b.classList.add('fg-chosen');setTimeout(()=>b.classList.remove('fg-chosen'),1150)}
}
function complete(task){
 operate(task.data.action,task.data)
 present(task.data,task.q,task.byModel)
 if(task.fallback)message('在线讲解暂不可用，已改用馆内资料。')
}
function apply(task){
 let a=task.data.action
 if(!E.actions.has(a))a='none'
 if(!task.byModel&&a==='crown'&&scene==='hall2'){
  task.data.reply='刚才还在冠上的一片银牌，现在到了你眼前。指尖轻轻一拨就能转动它。想先找尾羽，还是翻到背面？'
  task.data.factId='tail'
 }
 let dest=E.scenes.includes(a)?a:scene
 if(E.controls.includes(a)){
  if(!(['zin','zout','zreset'].includes(a)&&['silverphoto','collar','flower','story'].includes(scene)))dest='crown'
 }
 if(scene!==dest){
  pending={...task,dest}
  location.hash=dest
 }else complete(task)
}
let controller=null
async function ask(s,shortcut=false){
 const q=s.trim().slice(0,240)
 if(!q||!active)return
 endMic();cancel();silence();message()
 const requestId=batch,previous=latest?.factId||''
 input.value='';input.blur();updateButtons()
 let data=E.interpret(q,scene,visited,previous)
 if(!shortcut&&/^(好[啊呀的]?|可以|好哇|嗯|走吧|出发|带我去|想听|想去)[！。!？?]*$/.test(q)){
  const next=latest?.choices?.[0]||E.suggestions[scene]?.[0]
  if(next)data=E.interpret(next,scene,visited,previous)
 }
 let byModel=false,fallback=false
 const direct=data.action!=='none'||/去过|记得我|足迹|逛过|你的名字|你是谁|你叫什么|你喜欢什么|你的故事|你住哪|你最喜欢|^你好|资料来源|依据|出处|再讲一遍|再说一遍/.test(q)
 if(cloud&&!shortcut&&!direct){
  const ac=controller=new AbortController()
  const t=setTimeout(()=>ac.abort(),8500)
  panel.setAttribute('aria-busy','true');doll.classList.add('is-thinking')
  message('小凤在翻阅馆内资料…')
  try{
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ac.signal,body:JSON.stringify({question:q,scene,visited,previous})})
   if(!r.ok)throw Error('guide')
   const res=await r.json()
   if(!E.actions.has(res.action)||!(res.factId===''||Object.hasOwn(E.records,res.factId))||typeof res.reply!=='string'||!res.reply.trim()||res.reply.length>260)throw Error('reply')
   data={action:res.action,reply:res.reply,factId:res.factId};byModel=true
  }catch{fallback=true}finally{clearTimeout(t)}
  if(requestId!==batch||!active)return
  cancel();message()
 }
 apply({data,q,byModel,fallback})
}
window.addEventListener('hashchange',()=>{
 cancel();silence();endMic();message()
 scene=getScene();remember();attach()
 const task=pending;pending=null
 if(!active){latest=null;return}
 if(task&&task.dest===scene)complete(task)
 else welcome()
})
button.onclick=()=>toggle(true)
$('.fg-close').onclick=()=>toggle(false)
voice.onclick=listen
$('.fg-location').onclick=()=>ask('我去过哪儿',true)
read.onclick=()=>{endMic();message();auto=!auto;updateButtons();narrate()}
input.oninput=updateButtons
form.onsubmit=e=>{e.preventDefault();ask(input.value)}
form.addEventListener('keydown',e=>{if(e.isComposing)e.stopPropagation()})
document.addEventListener('keydown',e=>{
 if(!active||document.querySelector('dialog[open]')||e.isComposing)return
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();toggle(false)}
 else if(host.contains(e.target))e.stopPropagation()
},true)
if('ResizeObserver' in window)new ResizeObserver(()=>{
  if(active)document.body.style.setProperty('--fg-reserve',Math.ceil(panel.getBoundingClientRect().height+50)+'px')
 }).observe(panel)
function fit(){
 const v=window.visualViewport
 if(!v)return
 host.style.setProperty('--fg-inset',Math.max(0,window.innerHeight-v.height-v.offsetTop)+'px')
 host.style.setProperty('--fg-height',v.height+'px')
}
window.visualViewport?.addEventListener('resize',fit)
window.visualViewport?.addEventListener('scroll',fit)
document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();endMic();message()}})
window.addEventListener('pagehide',()=>{silence();endMic();cancel()})
fit();remember();attach();updateButtons();animate()
})()
