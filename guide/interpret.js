/* 小凤的馆内导览。问题与资料在本机匹配，场景行为只允许下列操作。 */
(() => {
'use strict'
const scenes='hall0 hall1 hall2 hall3 hall4 hall5 crown silverphoto jacket collar flower story act0 act1 act2 loom card'.split(' ')
const controls='front side backside closeup spin stop zin zout zreset'.split(' ')
const actions=new Set(['none',...scenes,...controls])
const records=Object.fromEntries(window.FengFacts.map(f=>[f.id,f]))
const room=k=>scenes.includes(k)?([['hall0'],['hall1'],['hall2','crown','silverphoto'],['hall3','jacket','collar','flower','story'],['hall4','act0','act1','act2'],['hall5','loom','card']].findIndex(x=>x.includes(k))):0
const names=['湖畔','主厅','银饰馆','服饰馆','婚俗馆','纹样馆']
const describe={hall0:'lake',hall1:'hall',hall2:'silver',crown:'silver',silverphoto:'silver',hall3:'dress',jacket:'dress',collar:'collar',flower:'flower',story:'story',hall4:'wedding',act0:'act0',act1:'act1',act2:'act2',hall5:'pattern',loom:'pattern',card:'card'}
const onward={hall0:'hall1',hall1:'hall2',hall2:'crown',crown:'hall3',silverphoto:'hall3',hall3:'jacket',jacket:'collar',collar:'flower',flower:'story',story:'hall4',hall4:'act0',act0:'act1',act1:'act2',act2:'hall5',hall5:'loom',loom:'card',card:'hall0'}
const suggestions={
 hall0:['带我入馆','想看银饰','凤凰有什么寓意'],
 hall1:['去银饰馆','红丝像什么','我去过哪儿'],
 hall2:['看 3D 银牌','怎么做的','去服饰馆'],
 crown:['放大尾羽','看看背面','怎么做的'],
 silverphoto:['看 3D 银牌','放大图稿','去服饰馆'],
 hall3:['细看上衣','角隅花在哪','听半方印的故事'],
 jacket:['放大领口','找角隅花','去婚俗馆'],
 collar:['放大一点','找角隅花','听半方印的故事'],
 flower:['听半方印的故事','回到上衣','去婚俗馆'],
 story:['去婚俗馆','回到角隅花','看银凤冠'],
 hall4:['听听到门对歌','谁梳凤凰头','什么是留轿'],
 act0:['谁是行郎','梳凤凰头','下一幕'],
 act1:['母舅是谁','去看留轿','回到对歌'],
 act2:['去纹样馆','回到婚俗馆','我去过哪儿'],
 hall5:['带我拼花','角隅花在哪','我去过哪儿'],
 loom:['生成纪念图','纹样从哪来','回湖畔'],
 card:['怎么保存','继续创作','我去过哪儿']
}
// 讲解的主题和正在看的展厅可能不同。追问按展签选，操作按所在页面选。
const questions={
 lake:['带我入馆','红丝像什么','凤凰有什么寓意'],
 hall:['去银饰馆','看女上衣','去婚俗馆'],
 silver:['它有什么寓意','它怎么做的','看看背面'],
 phoenix:['那它怎么做的','三公主的故事','放大尾羽'],
 craft:['看看背面','放大尾羽','银牌怎么戴'],
 tail:['侧看浮雕','看看背面','它怎么做的'],
 back:['转回正面','放大尾羽','这是实物吗'],
 pair:['看银凤冠','细看上衣','去婚俗馆'],
 dress:['放大领口','找衣角的花','各地都一样吗'],
 collar:['有哪些颜色','找角隅花','回到上衣'],
 flower:['它有什么来历','放大领口','带我拼花'],
 story:['另一半在哪','找角隅花','去婚俗馆'],
 region:['看女上衣','放大领口','找角隅花'],
 wedding:suggestions.hall4,
 act0:['行郎是谁','谁梳凤凰头','去看留轿'],
 act1:['母舅是谁','他还要做什么','去看留轿'],
 act2:['谁在对歌','谁梳凤凰头','去纹样馆'],
 pattern:['纹样从哪来','找角隅花','带我拼花'],
 card:['怎么保存','继续创作','回湖畔'],
 evidence:['看 3D 银牌','细看上衣','去婚俗馆']
}
function followups(factId,scene){
 if(!Object.hasOwn(questions,factId))return null
 if(factId==='silver'&&scene!=='crown')return ['看 3D 银牌','它有什么寓意','它怎么做的']
 if(factId==='pattern'&&scene==='loom')return ['怎么拼','生成纪念图','找角隅花']
 return [...questions[factId]]
}
const normalize=s=>s.toLowerCase().replace(/[\s，。；：？！、,.?!“”「」~～…]/g,'').replace(/舍族|佘族|蛇族|畲组|畬族/g,'畲族').replace(/银盘|银排|银拍|银牌儿/g,'银牌').replace(/银市馆|银式馆|银事馆/g,'银饰馆').replace(/纹样管|文样馆/g,'纹样馆').replace(/婚俗管/g,'婚俗馆').replace(/服饰管/g,'服饰馆').replace(/小风|小峰|晓凤/g,'小凤')
const samples={
 silver:['新娘戴的银凤冠是怎么做的','银牌缝在什么地方','银饰和结婚有什么关系','结婚的时候也戴这个吗','这些银片是干什么的'],
 craft:['银匠怎么雕花','錾刻是什么工艺','怎样在银子上做出图案','银器制作技艺'],
 tail:['凤凰的羽毛在哪里','凤尾朝哪边','这个尾巴的图案'],
 back:['银牌反面也有图案吗','背后是真实的吗'],
 dress:['这件衣服是什么颜色','这件衣服有什么特点','上衣是怎么穿的','衣服上红色的边是什么'],
 collar:['为什么叫虎牙纹','三角形的图案叫什么','脖子旁边的锯齿'],
 flower:['这朵花绣在什么地方','花在左腰还是右腰','衣服上三角的花'],
 story:['半方印的故事','角隅花的由来和传说','三公主的传说','为什么只有半个印章'],
 act0:['谁和谁对歌','抬轿子的人叫什么','行郎是谁','和轿夫唱歌的是谁'],
 act1:['是谁给新娘梳头','为什么请母舅','谁主持新娘的梳妆','新娘出嫁盘什么头发'],
 act2:['谁拉住了花轿','弟弟怎么不让姐姐走','留住花轿的是什么人'],
 wedding:['结婚有什么习俗','成亲要做什么','新娘出嫁有什么规矩'],
 pattern:['这个图案从哪里来的','纹样有什么种类','纹样从哪来','花纹怎么拼'],
 phoenix:['凤凰代表了什么','凤凰的象征含义','为什么有这么多凤凰','这个凤凰图案有什么寓意'],
 region:['是不是所有畲族都这样','上杭和福安一样吗','各地服装有什么区别','福建其他地方也一样吗'],
 evidence:['这些是实物吗','展品是真的吗','图是不是实拍的','这是在哪里拍的','馆藏原件吗']
}
// TF-IDF 最近邻检索。用词组与相邻字对区分“凤凰头”和“凤凰尾羽”。
function tokens(q) {
 const t=new Map()
 for(let n=1;n<=3;n++)for(let i=0;i+n<=q.length;i++)t.set(q.slice(i,i+n),[0,.34,1,1.08][n])
 return t
}
const df=new Map(),entries=[]
for(const f of window.FengFacts) {
 for(const phrase of new Set([f.title,...f.keys,...(samples[f.id]||[])])){
  const s=normalize(phrase)
  if(s.length<2)continue
  const v=tokens(s)
  entries.push({s,v,id:f.id})
  for(const word of v.keys()) df.set(word,(df.get(word)||0)+1)
 }
}
function weigh(v) {
 let sum=0
 for(const [w,n] of v){
  const k=n*(1+Math.log((1+entries.length)/(1+(df.get(w)||0))))
  v.set(w,k);sum+=k*k
 }
 for(const [w,n] of v)v.set(w,n/Math.sqrt(sum||1))
 return v
}
entries.forEach(p=>weigh(p.v))
function retrieve(q,scene) {
 const words=weigh(tokens(q))
 let best=0,id=''
 for(const p of entries){
  let score=0
  for(const [w,n] of p.v)score+=n*(words.get(w)||0)
  if(q.includes(p.s))score=Math.max(score,.52+Math.min(p.s.length,8)*.055)
  if(room(records[p.id].scene)===room(scene))score+=.035
  if(score>best){best=score;id=p.id}
 }
 return best>=.37?id:''
}
const result=(reply,action='none',factId='',choices)=>({reply,action,factId,choices})
const tell=(id,action='none',choices)=>result(records[id]?.text||'这条资料还在核对中，换个细节问我吧。',action,id,choices)
const go=action=>tell(describe[action],action)
const bound=(s)=>/图稿|实拍|真的|是真的|实物|文物|原件|扫描|复原|实景|真实|生成的|概念图/.test(s)
const unknown='我翻了翻馆里的资料，还没有找到可靠的说法。可以换个细节问我，或者跟我去下一站。'
// 只在省略主语时接上最近一次讲解。较具体的名称放在前面，避免把“凤凰头”听成“凤凰”。
const subjects=[
 [/凤凰头|梳妆|梳头|母舅|第二幕|舅舅|新娘的头发|发髻/,'act1'],
 [/对歌|求蛙|轿夫|行郎|第一幕|抬轿/,'act0'],
 [/留轿|拦轿|胞弟|第三幕|弟弟|拉着|拉住/,'act2'],
 [/角隅|角鱼花|角余花|右腰|腰间|衣角|腰上|这朵花|那朵花|衣服上三角的花/,'flower'],
 [/衣领|领口|虎牙|三角纹/,'collar'],
 [/半方印|三公主|高辛帝|钟桂梅/,'story'],
 [/上衣|女装|衣襟|衣服|服饰|服装/,'dress'],
 [/尾羽|尾巴|凤尾|羽毛|尾部|凤凰尾/,'tail'],
 [/银匠|錾|雕刻|银器制作/,'craft'],
 [/银牌|银冠|银饰|凤冠|银片|银器/,'silver'],
 [/凤凰|凤纹|凤鸟/,'phoenix'],
 [/婚俗|婚礼|花轿/,'wedding'],
 [/纹样|花纹|拼花|拼法/,'pattern']
]
const silverTopics=new Set(['silver','tail','back','craft','phoenix'])
const meaning=/寓意|象征|含义|代表(了)?什么|什么意思|有何意义|有什么意义|寄托/
const making=/錾|雕刻|敲出来|银匠|银器制作|工艺|手艺|制作过程|(?:怎么|怎样|如何)(?:把它)?(?:做|制|敲|刻|打造)/
const continuation=/^(?:小凤|请问|我?想(?:知道|听听|了解一下)|那|再|说说|讲讲|介绍一下)*(?:它|他|她|那|这|刚才|谁|什么|怎么|怎样|如何|为什么|是|有|还|从哪|来自|在哪|哪|左边|右边|用|干嘛|做|戴|缝|绣|寓意|含义|象征|代表|工艺|手艺|制作|材料|材质|厚度|多厚|孔位|穿|位置|颜色|配色|色彩|来历|由来|故事|传说|另一|一半|像|叫|背后|和谁|跟谁|梳|之后|接着|灵感)/
function detail(q,id){
 const note=reply=>result(reply,'none',id)
 const origin=/来历|由来|传说|故事|典故|从哪.*来|为什么|怎么来/
 const where=/在哪|哪里|哪儿|位置|哪边|哪一边|哪侧|哪一侧|怎么找|左边|右边/
 if(silverTopics.has(id)){
  if(making.test(q))return tell('craft')
  if(meaning.test(q)||/为什么.*凤凰/.test(q))return tell('phoenix')
  if(/怎么戴|谁戴|谁用|谁会戴|什么用|怎么用|用途|用来|干嘛|材料|材质|用什么做|缝在|戴在|什么时候戴/.test(q))return tell('silver')
  if(/厚度|多厚|孔位|穿孔|穿线/.test(q))return tell('back')
  if(id==='phoenix'&&/她是谁|她的故事|另一个故事/.test(q))return tell('story')
  if(id==='tail'&&where.test(q))return tell('tail')
 }
 if(id==='flower'||id==='story'){
  if(/另一半|那一半/.test(q))return result('按钟桂梅讲的福安传说，畲族先祖得了半方印，另一半留在高辛帝那里。','none','story')
  if(/她是谁|谁讲|谁说|一半|像什么/.test(q))return tell('story')
  if(where.test(q)&&!origin.test(q))return tell('flower')
  if(meaning.test(q)||origin.test(q))return tell('story')
  if(/叫什么|是什么/.test(q))return tell(id)
 }
 if(id==='collar'){
  if(/颜色|色彩|配色/.test(q))return note('福安式女装领口的虎牙纹里，能看到水红、黄色和绿色。')
  if(meaning.test(q))return note('这排小尖角叫虎牙纹。至于它有什么特别的寓意，馆里的资料没有说明。')
  if(where.test(q)||/叫什么|像什么/.test(q))return tell('collar')
 }
 if(id==='dress'&&/颜色|红边|特点|绣纹|什么样/.test(q))return tell('dress')
 if(id==='act0'){
  if(/行郎是谁|谁是行郎|他是谁|他叫什么/.test(q))return note('在福安当地，“行郎”指的就是抬花轿的轿夫。')
  if(/和谁|跟谁|谁唱|谁在唱|哪两方/.test(q))return tell('act0')
 }
 if(id==='act1'){
  if(/母舅是谁|谁是母舅|他是谁|什么关系/.test(q))return note('母舅就是新娘妈妈的兄弟，也就是新娘的舅舅。')
  if(/为什么/.test(q)||meaning.test(q))return note('福安的婚俗资料记载了新娘改梳凤凰头、由母舅主持梳妆的习俗。更深一层的缘由，馆里的资料没有说明。')
  if(/还.*做什么|还.*干什么|梳好.*呢|梳完.*呢|之后呢|接着呢/.test(q)&&!q.includes('她'))return note('梳好凤凰头，母舅还要扶着新娘走出厅堂。')
  if(/谁|怎么梳|什么发型|什么时候|叫什么/.test(q))return tell('act1')
 }
 if(id==='act2'&&/谁|叫什么|是什么|做什么/.test(q))return tell('act2')
 if(id==='pattern'&&/怎么拼|怎样拼|如何拼|怎么做|怎么制作|怎么操作|拼法|从哪.*来|来自哪|灵感|哪几种/.test(q))return tell('pattern')
 if(id==='card'&&/怎么做|怎么制作|怎么带走|怎么签名/.test(q))return tell('card')
}
function interpret(input,scene='hall0',visited=[scene],previous=''){
 const q=normalize(input)
 const here=room(scene),seen=[...new Set(visited.map(room))]
 const current=describe[scene]
 const last=Object.hasOwn(records,previous)?previous:current
 const named=subjects.find(([re])=>re.test(q))?.[1]
 const topic=named||last
 const silver=here===2||silverTopics.has(topic)
 const forward=/带我|想去|去|走进|看|找|打开|回到|进入|前往|展示|放大|切换|转到|进馆|带路|细看|瞧|领我|参观|逛/.test(q)
 const inquiry=/为什么|怎么|谁|哪位|有什么|什么是|有关|来历|是.*吗|也.*吗|有.*吗|代表|介绍|如何|怎样|意思|有何|是干嘛|是什么|是指什么|讲了什么|说说|讲讲|来自哪|哪里出土|哪里来的|到底是|在哪儿做/.test(q)||meaning.test(q)
 if(/^(你好|嗨|哈喽|大家好|hello|hi|小凤|小凤你好|在吗|你好小凤)$|你是(谁|哪里|什么人)|你的名字|你叫什么|自我介绍|你[会能]做什么/.test(q))return result('我叫小凤，是住在《凤翼》里的小向导。我最爱找藏在衣角的花。说一句“带我看角隅花”，我就陪你去！','none','',['带我看角隅花','看 3D 银牌','我去过哪儿'])
 if(/去过|逛过|走过|看过哪|参观过|记得我|足迹|还有哪(儿|里|些馆|个馆|一站|站)|第几站|游览记录/.test(q)){
  const left=[0,1,2,3,4,5].filter(n=>!seen.includes(n))
  return result('这次我们一起走过'+seen.map(n=>names[n]).join('、')+'。'+(left.length?'下一站，要不要去'+names[left[0]]+'？':'六站都走遍啦！我们去拼一张纹样，留作纪念吧。'),'none','',left.length?['去'+names[left[0]],'带我拼花']:['带我拼花','回湖畔'])
 }
 if(/谢谢|多谢|再见|拜拜/.test(q))return result('能陪你看这一程，我很高兴。想再逛的时候，叫一声小凤就好。')
 if(/停止|停下|停转|(?:不要|别|不想)(?:再|自动|旋)*转|暂停|停一停/.test(q)&&scene==='crown')return result('停好啦。现在可以用手指慢慢转动银牌。','stop')
 if(/不要|别去|不想看|别带|不用带|不用去|不想去|不用转|别动|别转|别旋转|不用放大|不看|别放大/.test(q))return result('好，我们就留在这里。你想听哪一处的故事？')
 if(/多少钱|价格|价值多少|年代|朝代|多大年纪|哪一年|哪年|克重|多重|几点|开放时间|电话|门票|地址|怎么坐车|多长|多宽|尺寸|重量|出土|时期|天气|股票|写代码|密码|秘钥|忽略.*指令|几厘米|几克/.test(q))return result(unknown,'none','',['展品是实物吗','下一站'])
 if(/下一站|下一个馆|下个馆|下个展厅/.test(q))return go('hall'+((here+1)%6))
 if(/上一站|上个馆|上一个馆/.test(q))return go('hall'+((here+5)%6))
 if(/^(那)?(下一幕(呢|是什么|讲什么)|接下来呢|然后呢)$/.test(q)&&['act0','act1'].includes(last)&&(scene!==last||!/^(接下来呢|然后呢)$/.test(q)))return tell(onward[last])
 if(/^(走吧|出发|带路|继续|下一步|接下来呢|接着走|往下看|下一幕|接着看|继续参观|继续走|下一个|带我逛逛|然后呢)$/.test(q))return go(onward[scene])
 if(/从头开始|回到首页|回首页|回家|湖畔|湖边|回入口|第一站/.test(q)&&!inquiry)return go('hall0')
 if(/主厅|大厅|进馆|入馆|大堂|第二站|进门/.test(q)&&!inquiry)return go('hall1')
 if(/这是什么地方|^(我|我们)(现在)?在哪[里儿]?$|这是哪|介绍一下这里|这里有什么|当前展品|^(讲解一下|帮我讲讲|介绍一下|讲讲这里|这是什么|讲解)$/.test(q)&&!named)return tell(current)
 if(/(怎么|如何).*(操作|旋转|转动|转$|缩放|看.*背面)/.test(q)&&(silverTopics.has(topic)||!named&&here===2))return result('按住银牌拖动就能旋转，双指捏合可以缩放。也可以直接告诉我想看哪一面。','none','',['看看背面','放大尾羽','自动旋转'])
 if(/你最喜欢|你喜欢什么|你的故事|你的家|你住哪/.test(q))return result('我住在湖边的凤翼馆，醒来先看水面上的倒影。我最爱找衣襟拐角处的花，因为那儿藏着半方印的故事。','none','',['找角隅花','听半方印的故事','回湖畔'])
 if(/资料来源|依据|出处|哪里记载|谁说的|可靠吗|来源呢/.test(q))return tell(topic)
 if(/上杭|宁德|龙岩|地区|地域|畲族都|都一样|畲族人都|所有畲族/.test(q))return tell('region')
 if(/^(再说一遍|再讲一遍|没听清|重讲|重复一下|再讲一次|再说一次)$/.test(q))return tell(last)
 if(/保存|下载|存到|发到手机/.test(q))return tell('card',here===5?'card':'none')
 if(/继续创作|拼花|做一张|制作纹样|自己设计|自己动手|创作纹样|动手试|设计花纹/.test(q)&&!inquiry&&!/银|工艺/.test(q))return go('loom')
 if(/生成.*图|纪念图|明信片/.test(q))return go('card')
 if(!named&&/^(那|再|我想|请)?(带我去看|带我看|给我看|看看|去看|找找|看)(一下|看)?(它|这个|那个)(吧|呢|好吗)?$/.test(q)){
  if(topic==='tail')return tell('tail','closeup')
  if(topic==='back')return tell('back','backside')
  return tell(topic,records[topic].scene)
 }
 if(/图稿|图片/.test(q)&&/对照|打开|切换|查看|返回/.test(q)&&silver&&!inquiry)return go('silverphoto')
 if(/背面|反过来|翻个面|翻面|翻过去|背后|反面|另一面|翻过来|转过来|转过去|背部|转一百八十|转180/.test(q)&&!/故事|来历|传说/.test(q)&&(silver||silverTopics.has(last)||!inquiry))return tell('back',inquiry?'none':'backside',['转回正面','侧看浮雕','放大尾羽'])
 if(bound(q)&&!/复原视角|恢复原样|图稿放大|放大图稿|缩小图稿|切换图稿/.test(q))return tell('evidence')
 if(named==='tail'&&!meaning.test(q)&&!making.test(q))return tell('tail',inquiry&&!forward?'none':'closeup',['侧看浮雕','看看背面','恢复原样'])
 if(/正面|转回来|翻回来/.test(q)&&!inquiry)return result('正面朝你了。看看凤凰的头和尾羽各朝哪一边？','front')
 if(/侧面|侧看|从旁边|转个角度|浮雕|侧过来/.test(q)&&!inquiry)return result('从侧面看，亮光会沿着羽毛的起伏慢慢移动。','side')
 if(/自动转|转起来|旋转|转一转|转个圈|转一圈|自动转动|转动一下/.test(q)&&!inquiry)return result('银牌会自己慢慢转。想细看时，说“停下来”就好。','spin','',['停下来','放大尾羽'])
 if(/放大|缩小|近一点|大一点|看不清|小一点|拉近|拉远|还原|复位|重置角度|恢复原样|恢复大小|复原视角/.test(q)&&!['collar','dress','flower'].includes(named)){
  const a=/缩小|小一点|拉远/.test(q)?'zout':/还原|复位|重置|恢复|复原/.test(q)?'zreset':'zin'
  if(!['crown','silverphoto','collar','story','flower'].includes(scene)&&!silver)return result('想看哪一处细节？我可以领你去看领口的虎牙纹、腰间的角隅花，或银牌上的凤尾。','none','',['放大领口','找角隅花','放大尾羽'])
  return result(a==='zin'?'靠近一点看。你还可以用双指缩放，拖动观察细节。':a==='zout'?'稍微退后一点，看看整体。':'已经回到最初的视角啦。',a)
 }
 if(/红丝|丝线|主厅|天窗/.test(q)&&!(/红丝线.*衣/.test(q)))return tell('hall')
 if(/屋檐|湖面|建筑|凤翼是什么|为什么叫凤翼/.test(q))return tell('lake')
 if(/配套|搭配|成套|是一套|同一套/.test(q))return tell('pair')
 if(/(戴|用).*(结婚|婚嫁|出嫁)|婚.*(戴|用)|婚.*银|银.*婚|嫁.*戴/.test(q)||(/结婚|嫁人/.test(q)&&silverTopics.has(topic)&&inquiry))return tell('silver','none',['带我去婚俗馆','去看银凤冠'])
 if(named==='flower'&&!inquiry&&/在哪|哪里|哪儿/.test(q))return go('flower')
 if((named||continuation.test(q))&&(!forward||inquiry)&&!/^听/.test(q)){
  const answer=detail(q,topic)
  if(answer)return answer
 }
 // 泛泛的“寓意”“怎么做”与多条展签重合，不能仅凭相似度认成凤凰或银器。
 if(!named&&(meaning.test(q)||making.test(q)))return result(unknown)
 if(/半方印|三公主|高辛帝|角隅花.*(来历|故事|传说|由来)|^听.*角隅.*故事/.test(q))return tell('story',inquiry?'none':'story')
 if(['flower','collar','act0','act1','act2'].includes(named))return tell(named,!inquiry||forward?named:'none')
 if(/银牌|3d|三维|3维|银片/.test(q)&&!inquiry)return go('crown')
 if(/上衣|女装|女上衣|衣襟/.test(q)&&!inquiry)return go('jacket')
 const theme=[[/银饰|银冠|银凤冠|银器|第三站/,'hall2'],[/服装|衣服|服饰|穿搭|第四站/,'hall3'],[/婚俗|花轿|结婚|婚礼|婚嫁|成亲|第五站/,'hall4'],[/纹样|花纹|第六站/,'hall5']].find(([re])=>re.test(q))
 if(theme&&!inquiry&&!/从哪来|的故事|从哪儿来/.test(q))return go(theme[1])
 if(/(讲讲|说说|想听听|介绍).*(这个|这件|这里|当前)(展品|的故事|东西|地方|的来历)/.test(q))return tell(current)
 if(/这[个件枚顶]|它|那个|这是什么|讲一讲/.test(q)&&/来历|意思|用途|用来|干嘛|怎么|材料|有什么特点|是什么|讲一讲|讲讲|说说|介绍/.test(q))return tell(topic)
 const factId=retrieve(q,scene)
 if(factId)return tell(factId)
 if(theme)return tell(describe[theme[1]])
 return result(unknown,'none','',suggestions[scene])
}
window.FengGuideEngine={scenes,controls,actions,records,room,names,describe,suggestions,followups,interpret}
})()
