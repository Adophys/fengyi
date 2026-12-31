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
const historyIcon=path('M3 4v5h5M3.3 9a9 9 0 1 1 .3 7M12 7v5l3 2')
const wave=path('M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4')
const host=document.createElement('div')
host.id='feng-guide'
host.innerHTML='<section id="fg-panel" aria-label="小凤导览" hidden>'+
 '<div class="fg-row"><div class="fg-image" aria-hidden="true"></div>'+
 '<h2>小凤</h2><button type="button" class="fg-location" title="回顾我的足迹" aria-label="回顾我的足迹"></button><button type="button" class="fg-history" aria-label="对话记录" title="对话记录" aria-haspopup="dialog">'+historyIcon+'</button><button type="button" class="fg-read" aria-label="听讲解" aria-pressed="false">'+sound+'<span>听讲解</span></button>'+
 '<button type="button" class="fg-close" aria-label="收起导览">'+x+'</button></div>'+
 '<div class="fg-player" hidden><span class="fg-state">朗读已开</span>'+
 '<select aria-label="千问回答音色" class="fg-style" hidden><option value="Serena">苏瑶</option><option value="Cherry">芊悦</option><option value="Momo">茉兔</option><option value="">设备朗读</option></select>'+
 '<button type="button" class="fg-rate" aria-label="切换语速">1×</button><button type="button" class="fg-replay">重听</button></div>'+
 '<div class="fg-body"><div class="fg-caption"><p class="fg-question" hidden></p><button class="fg-exit" type="button" hidden>结束路线</button></div><p class="fg-answer" aria-live="polite"></p><div class="fg-credit"></div></div>'+
 '<div class="fg-choices" aria-label="接着聊"></div>'+
 '<form class="fg-form" autocomplete="off"><button type="button" class="fg-mic" aria-label="语音提问" title="使用浏览器语音识别" aria-pressed="false">'+mic+'</button>'+
 '<input type="text" maxlength="240" enterkeyhint="send" placeholder="问小凤，或说你想去哪儿" aria-label="向小凤提问"><button type="submit" class="fg-send" aria-label="发送">'+send+'</button></form>'+
 '<div class="fg-feedback"><p class="fg-status" role="status" hidden></p><button class="fg-skip" type="button" hidden>改看展签</button></div></section>'+
 '<dialog id="fg-log" aria-labelledby="fg-log-title"><div class="fg-log-top"><h2 id="fg-log-title">对话记录</h2>'+
 '<button type="button" class="fg-clear">清空记录</button><button type="button" class="fg-done" aria-label="关闭记录" autofocus>'+x+'</button></div>'+
 '<p class="fg-log-tip">最近 12 轮对话只在本页保留，刷新后清空。</p><div class="fg-entries" tabindex="0"></div></dialog>'
document.body.appendChild(host)
const $=s=>host.querySelector(s)
const panel=$('#fg-panel'), question=$('.fg-question'), answer=$('.fg-answer'),credit=$('.fg-credit')
const choices=$('.fg-choices'),form=$('form'),input=$('input'),read=$('.fg-read'),voice=$('.fg-mic'),info=$('.fg-status')
const exitTour=$('.fg-exit')
const log=$('#fg-log'),entries=$('.fg-entries'),clear=$('.fg-clear')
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
let scene=getScene(),visited=[],active=false,auto=false,rec=null,latest=null,pending=null,batch=0,waveTimer
const turns=[]
let topic='',tour=-1
const stops=[
 {action:'crown',id:'silver',label:'银凤冠'},
 {action:'closeup',id:'tail',label:'凤尾'},
 {action:'jacket',id:'dress',label:'上衣'},
 {action:'flower',id:'flower',label:'角隅花'},
 {action:'act1',id:'act1',label:'凤凰头'},
 {action:'loom',id:'pattern',label:'拼花'}
]
const memory='fengyi.rooms.1'
try{visited=JSON.parse(sessionStorage.getItem(memory)||'[]').filter(v=>E.scenes.includes(v))}catch{visited=[]}
const remember=()=>{
 if(!visited.includes(scene))visited.push(scene)
 try{sessionStorage.setItem(memory,JSON.stringify(visited))}catch{}
}
const endpoint=document.querySelector('meta[name=fengyi-guide-endpoint]')?.content.trim()||''
const config=document.querySelector('meta[name=fengyi-local]')?.dataset
const local=location.hostname==='127.0.0.1'&&endpoint===location.origin+'/guide'&&!!config
const setup=local&&/^http:\/\/127\.0\.0\.1:\d+$/.test(config.setup)?config.setup:''
const cloud=local||location.protocol!=='file:'&&/^https:\/\/[a-z0-9.-]+\/guide$/i.test(endpoint)
const single=local&&config.mode!=='continuous'
let trialSent=single&&config.mode==='used'
const Speech=!local&&(window.SpeechRecognition||window.webkitSpeechRecognition)
const player=$('.fg-player'),style=$('.fg-style'),rate=$('.fg-rate'),replay=$('.fg-replay'),playState=$('.fg-state')
const canVoice=cloud&&!single&&(local||document.querySelector('meta[name=fengyi-guide-endpoint]')?.dataset.voice==='on')
style.hidden=!canVoice
if(!canVoice)style.value=''
const voices={Serena:'苏瑶',Cherry:'芊悦',Momo:'茉兔'}
function audioNotice(code){
 const reasons={auth:'语音认证未通过',access:'语音权限或额度受限',model:'语音模型不可用',quota:'语音额度受限',limit:'语音请求较多',timeout:'语音合成超时'}
 return (Object.hasOwn(reasons,code)?reasons[code]:'千问语音暂不可用')+'，保留文字并尝试设备朗读。'
}
let speed=1,playing=false
const speaker=window.FengVoice({
 doll,
 onState(value,kind){
  playing=value
  replay.textContent=value?'停止':'重听'
  player.classList.toggle('is-playing',value)
  playState.textContent=value?(kind==='audio'?(voices[latest?.voice]||'小凤')+'讲解中':'设备朗读中'):'朗读已开'
 },
 onError(text){message(text)}
})
const speakOK=speaker.available
if(cloud){
 const context=single?'短问题和一条相关展签':(local?'当前问题、最近三轮提问、展区足迹和相关展签':'当前问题、最近三轮在线问答中的提问、展区足迹和相关展签')
 document.querySelector('#guidePrivacy').textContent='使用千问讲解时，'+context+'会提交给导游服务和模型提供方。回答可能有误，详见资料出处。对话记录保留在本页，刷新或清空后消失。'+(local?'设备朗读仅使用本机中文音色。连续模式可另选千问音色，合成回答会消耗语音额度。':'语音输入和展签朗读使用设备本地能力。打开「听讲解」后，千问回答默认由百炼以苏瑶音色合成，可改为设备朗读。')+'请勿输入个人隐私。'
}
if(local){
 voice.hidden=true
 input.maxLength=single?60:240
 input.placeholder=trialSent?'馆内讲解 · 可以继续看展':single?'千问试问一次 · 请输入短问题':'可以接着问，试试“它有什么寓意？”'
 if(setup){
  const back=document.createElement('a')
  back.href=setup;back.className='fg-settings';back.textContent='设置'
  read.before(back)
 }
}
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
 player.hidden=!auto
 read.hidden=!speakOK
 read.setAttribute('aria-label',auto?'关讲解':'听讲解')
 read.setAttribute('aria-pressed',String(auto))
 read.querySelector('span').textContent=auto?'关讲解':'听讲解'
 read.title=auto?'停止朗读和自动讲解':'朗读这段话，之后自动讲解'
 voice.setAttribute('aria-pressed',String(!!rec))
 voice.setAttribute('aria-label',rec?'停止语音输入':'语音提问')
 $('.fg-send').disabled=!input.value.trim()
}
function silence(){speaker.stop()}
function narrate(){
 silence()
 if(!auto||!speakOK||!active||!latest?.reply||document.hidden||rec||log.open||controller)return
 speaker.speak(latest,speed)
}
function endMic(){
 const old=rec;rec=null
 if(old)try{old.abort()}catch{}
 input.readOnly=false
 updateButtons()
}
function listen(){
 if(!Speech||!('processLocally' in Speech.prototype)){
  input.focus();message('浏览器没有本机语音识别，可用键盘上的话筒输入。');return
 }
 if(rec){endMic();message();return}
 cancel();silence()
 try{
  const r=rec=new Speech()
  r.processLocally=true;r.lang='zh-CN';r.interimResults=true;r.continuous=false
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
   message(e.error==='not-allowed'||e.error==='service-not-allowed'?'未获麦克风权限，可直接打字提问。':'本机中文识别暂不可用，可以打字或用键盘语音输入。')
  }
  r.onend=()=>{if(r===rec){endMic();message('没有听清，请再说一次或打字提问。')}}
  r.start()
 }catch{endMic();message('语音识别暂不可用，请用文字提问。')}
}
function addText(parent,tag,text){
 const el=document.createElement(tag)
 el.textContent=text;parent.append(el)
 return el
}
// Only link to sources defined by the museum, even when the reply came from a model.
function cite(target,id,byModel){
 target.replaceChildren()
 if(byModel)addText(target,'span','千问生成')
 if(Object.hasOwn(E.records,id)){
  const f=E.records[id]
  const el=addText(target,f.url?'a':'span',f.source+(f.url?' ↗':''))
  if(f.url){el.href=f.url;el.rel='noreferrer noopener';el.target='_blank'}
 }
 target.hidden=!target.childElementCount
}
function showLog(){
 endMic();silence()
 entries.replaceChildren()
 clear.disabled=!turns.length&&!controller
 if(!turns.length)addText(entries,'p','还没有对话。问问小凤，或跟她走一段吧。')
 for(const t of turns.slice().reverse()){
  const entry=document.createElement('article')
  addText(entry,'small',E.names[E.room(t.scene)]+'  ·  '+(t.tour?'跟小凤看展':'你问'))
  addText(entry,'h3',t.question)
  addText(entry,'p',t.reply)
  const source=document.createElement('div')
  source.className='fg-credit'
  cite(source,t.factId,t.byModel)
  entry.append(source);entries.append(entry)
 }
 if(!log.open)log.showModal()
 entries.scrollTop=0
}
$('.fg-history').onclick=showLog
$('.fg-done').onclick=()=>log.close()
log.onclose=()=>entries.replaceChildren()
clear.onclick=()=>{
 cancel();pending=null;turns.length=0;topic='';tour=-1
 log.close();input.value='';updateButtons();welcome();message('对话记录已清空。')
}
function chip(label,run,style=''){
 const el=addText(choices,'button',label)
 el.type='button';el.className=style;el.onclick=run
}
function tourStep(i){
 if(!active)return
 endMic();cancel();silence();message()
 input.value='';input.blur();updateButtons()
 if(i>=stops.length){
  tour=-1
  if(scene!=='loom')location.hash='loom'
  else welcome()
  toggle(false)
  return
 }
 tour=i
 const {id,action,label}=stops[i]
 apply({tour:true,q:label,data:{factId:id,action,reply:E.records[id].text}})
}
function leaveTour(){
 tour=-1
 exitTour.hidden=true
 question.hidden=!latest.q||latest.guided
 if(!question.hidden)question.textContent='你 · '+latest.q
 question.removeAttribute('data-route')
 renderChoices()
 message('路线已结束，可以自由看展。')
}
exitTour.onclick=leaveTour
function renderChoices(){
 choices.replaceChildren()
 exitTour.hidden=tour<0
 if(tour>=0){
  const next=stops[tour+1]
  chip(next?'下一站 · '+next.label:'自己拼花',()=>tourStep(tour+1),'fg-gold')
 }else if(scene==='hall0'){
  chip('跟小凤看展',()=>tourStep(0),'fg-gold')
 }
 if(setup&&!trialSent&&tour<0){
  chip('试问千问',()=>ask('凤凰有什么寓意？'),'fg-try')
 }
 const count=Math.max(1,3-choices.childElementCount)
 for(const option of latest.choices.slice(0,count))chip(option,()=>ask(option,true))
 choices.scrollLeft=0
}
function present(data,q='',byModel=false,guided=false){
 const id=Object.hasOwn(E.records,data.factId)?data.factId:''
 if(id)topic=id
 const options=data.choices||E.followups?.(id,scene)||E.suggestions[scene]
 latest={...data,choices:options,q,guided}
 if(q){
  turns.push({question:q,scene,factId:id,reply:data.reply,byModel,tour:guided})
  if(turns.length>12)turns.shift()
 }
 question.hidden=!q;question.toggleAttribute('data-route',tour>=0)
 const progress=tour<0?'':(tour+1)+' / '+stops.length+'  ·  '
 question.textContent=q?(guided?'跟小凤看展  '+progress:progress+'你 · ')+q:''
 question.title=q
 answer.textContent=data.reply
 cite(credit,id,byModel)
 renderChoices()
 $('.fg-body').scrollTop=0
 $('.fg-location').textContent=E.names[E.room(scene)]
 if(log.open)showLog()
 else narrate()
}
function welcome(){
 if(scene==='hall0'){
  const again=visited.length>1
  present({reply:again?'又回到湖畔啦！可以回顾足迹，也可以跟我再走一趟。':'我叫小凤。跟我走六站，先看银牌上的凤尾，再去衣角找一朵花，最后亲手拼出自己的纹样。路上随时可以问我。',choices:again?['我去过哪儿','带我入馆','带我拼花']:E.suggestions.hall0})
 }else{
  const id=E.describe[scene]
  present({factId:id,reply:E.records[id].text,choices:E.suggestions[scene]})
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
const skip=$('.fg-skip')
function cancel(){
 batch++
 skip.hidden=true;skip.onclick=null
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
 present(task.data,task.q,task.byModel,task.tour)
 if(task.notice)message(task.notice)
}
function apply(task){
 let a=task.data.action
 if(!E.actions.has(a))a='none'
 if(!task.tour&&!task.byModel&&a==='crown'&&scene==='hall2'){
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
function recentQuestions(){
 // 公开页不补发离线期间的提问，也不把本地操作指令当成云端提问。
 return turns.filter(t=>!t.tour&&(local||t.byModel)).slice(-3).map(t=>({
  question:[...t.question].slice(0,80).join(''),scene:t.scene,factId:t.factId
 }))
}
// 只在自由提问前读取公开开关。状态不明时，问题留在本页。
async function siteOnline(ac){
 const timeout=setTimeout(()=>ac.abort(),3000)
 try{
  const path='guide/status.json?v='+Math.floor(Date.now()/30000)
  const r=await fetch(path,{mode:'same-origin',redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ac.signal})
  if(!r.ok)throw Error('status')
  const state=await r.json()
  if(typeof state?.online!=='boolean')throw Error('status')
  return state.online
 }finally{clearTimeout(timeout)}
}
function failure(r){
 if(!local)return r.status===429?'在线讲解已达使用限制，已改用馆内资料。':'在线讲解暂不可用，已改用馆内资料。'
 const code=r.headers.get('X-Fengyi-Provider')
 const detail=({
  400:'百炼 400，请核对请求参数。',
  401:'百炼 401，密钥未通过验证。请在设置里更换北京区密钥。',
  403:'百炼 403，请检查模型权限和免费额度。',
  404:'百炼 404，请核对北京区的模型权限。',
  429:'百炼 429，请稍后再试或查看可用额度。',
  200:'千问回答的格式或出处未通过校验。'
 })[code]
 return (detail||(r.status===429?'已到本机试用限制。':'在线讲解暂不可用。'))+'已改用馆内资料。'
}
async function ask(s,shortcut=false){
 const q=s.trim().slice(0,input.maxLength)
 if(!q||!active)return
 endMic();cancel();silence();message()
 const requestId=batch,previous=topic
 input.value='';input.blur();updateButtons()
 if(/\bsk-[\w.*-]+|\bbearer[\s:]+\S|(?:api[ _-]?key|access[ _-]?token|authorization|密钥|令牌)\s*[:=]\s*\S/iu.test(q.normalize('NFKC').replace(/\p{Cf}/gu,''))){
  message('请勿在问题里粘贴密钥。'+(setup?'可在「设置」中连接千问。':''))
  return
 }
 const intent=q.replace(/[，。！!？?\s]/g,'')
 if(/^(跟小凤看展|开始导览|跟你看展|带我看展)$/.test(intent))return tourStep(0)
 if(tour>=0){
  if(/^(下一站|继续|下一步|接着走|走吧|继续看展|接着看|好[啊呀的]?|出发|带我去下一站)$/.test(intent))return tourStep(tour+1)
  if(/^(上一站|退回上一站)$/.test(intent))return tourStep(Math.max(0,tour-1))
  if(/^(结束路线|退出路线|结束导览|自由看展)$/.test(intent)){
   return leaveTour()
  }
 }
 if(!shortcut&&/^(好[啊呀的]?|可以|好哇|嗯|走吧|出发|带我去|想听|想去)$/.test(intent)){
  if(scene==='hall0'&&!turns.length)return tourStep(0)
  const next=latest?.choices?.[0]
  if(next)return ask(next,true)
 }
 let data=E.interpret(q,scene,visited,previous)
 let byModel=false,notice=''
 const direct=data.action!=='none'||/去过|记得我|足迹|逛过|你的名字|你是谁|你叫什么|你喜欢什么|你的故事|你住哪|你最喜欢|^你好|资料来源|依据|出处|再讲一遍|再说一遍|谢谢|多谢|再见|拜拜/.test(q)
 if(cloud&&!shortcut&&!direct&&single&&trialSent){
  notice='本次试问已结束，正在使用馆内资料。'
 }else if(cloud&&!shortcut&&!direct&&!local&&navigator.onLine===false){
  notice='当前已离线，已改用馆内资料。'
 }else if(cloud&&!shortcut&&!direct){
  const payload={question:q,scene,previous,hint:data.factId||''}
  if(auto)speaker.unlock()
  if(!single)Object.assign(payload,{visited,history:recentQuestions()})
  if(canVoice&&auto&&style.value)Object.assign(payload,{narrate:true,voice:style.value})
  const ac=controller=new AbortController()
  let t
  panel.setAttribute('aria-busy','true');doll.classList.add('is-thinking')
  message(payload.narrate?'小凤正在准备语音…':'小凤在翻阅资料…')
  skip.hidden=false
  skip.onclick=()=>{notice='已停止等待，改用馆内资料。';ac.abort()}
  const offline=()=>{notice='当前已离线，已改用馆内资料。';ac.abort()}
  if(!local)window.addEventListener('offline',offline)
  try{
   if(!local&&!(await siteOnline(ac))){
    notice='在线讲解暂未开启，已改用馆内资料。'
    throw Error('paused')
   }
   if(ac.signal.aborted)throw Error('aborted')
   if(requestId!==batch||!active)return
   trialSent=true
   if(single)input.placeholder='馆内讲解 · 可以继续看展'
   $('.fg-try')?.remove()
   t=setTimeout(()=>ac.abort(),(local?21000:12500)+(payload.narrate?14000:0))
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ac.signal,body:JSON.stringify(payload)})
   if(!r.ok){notice=failure(r);throw Error('guide')}
   const res=await r.json()
   if(!E.actions.has(res.action)||!(res.factId===''||Object.hasOwn(E.records,res.factId))||typeof res.reply!=='string'||!res.reply.trim()||res.reply.length>260)throw Error('reply')
   data={action:res.action,reply:res.reply,factId:res.factId};byModel=true
   const usage=r.headers.get('X-Fengyi-Tokens')
   if(local&&usage)notice='文字用量 '+usage+' Token'
   if(payload.narrate){
    if(typeof res.audio==='string'&&res.audio.length<3000000&&res.audio.startsWith('UklG')){
     data.audio=res.audio
     data.voice=payload.voice
    }else notice=audioNotice(res.voiceStatus)
   }
  }catch{notice||='在线讲解暂不可用，已改用馆内资料。'}finally{
   clearTimeout(t);window.removeEventListener('offline',offline)
  }
  if(requestId!==batch||!active)return
  cancel();message()
 }
 apply({data,q,byModel,notice})
}
window.addEventListener('hashchange',()=>{
 cancel();silence();endMic();message()
 scene=getScene();remember();attach()
 const task=pending;pending=null
 if(active&&task&&task.dest===scene)complete(task)
 else{
  tour=-1;topic='';latest=null
  if(active)welcome()
 }
})
button.onclick=()=>toggle(true)
$('.fg-close').onclick=()=>toggle(false)
voice.onclick=listen
$('.fg-location').onclick=()=>ask('我去过哪儿',true)
read.onclick=()=>{
 endMic();message();auto=!auto
 if(auto){
  speaker.unlock()
  if(canVoice&&style.value)message('展签由设备朗读，手动提问的千问回答使用「'+voices[style.value]+'」。'+(local?'语音合成另计额度。':''))
 }
 updateButtons();narrate()
}
replay.onclick=()=>{
 if(playing){silence();return}
 endMic();speaker.unlock();narrate()
}
rate.onclick=()=>{
 speed=speed===1?1.2:speed===1.2?.85:1
 rate.textContent=speed+'×'
 if(playing)narrate()
}
style.onchange=()=>{
 speaker.unlock()
 const name=style.selectedOptions[0].textContent
 message(style.value?'下次千问回答使用「'+name+'」，语音合成另计额度。':'后续回答使用设备朗读。')
}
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
document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();endMic();if(!controller)message()}})
window.addEventListener('pagehide',()=>{silence();endMic();cancel()})
fit();remember();attach();updateButtons();animate()
if(setup)toggle(true)
if(!local&&!location.hash&&new URLSearchParams(location.search).get('tour')==='1'){
 toggle(true);tourStep(0)
}
})()
