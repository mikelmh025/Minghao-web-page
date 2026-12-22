// Separate the observable movement from the athlete's own account.
const corners={
 bar:[
 ['“你也觉得我那一下是在偷动作？”','上一场有人在评论区说他故意借力。队友正围着等你开口。',[
 ['“我看到的是鞋尖过了杠。你是不是故意的，录像说不了。”','“嗯。这个你能不能也跟他们说一遍？”','要不要当着队友解释？谁来开口？'],
 ['“我们去旁边聊。刚才那句话最让你难受的是哪儿？”','“他们已经在传了。现在走，不就更像是心虚吗？”','如果他想留下，你愿意帮他澄清什么？'],
 ['“我陪你把那四帧看完，接下来怎么说你决定。”','“视频我看过很多次了。我是想知道你信不信我。”','不替他猜动机，怎么回答这句“你信我吗”？']]],
 ['“我知道没算。能不能先别复盘？”','他刚完成第一场比赛。队里约好赛后趁热复盘，车还有十分钟就走。',[
 ['“好，今天先不看。录像我留着。”','“你会不会觉得我输不起？”','暂缓复盘和放弃要求，怎么让他听出区别？'],
 ['“你想我在这儿陪着，还是去帮你收东西？”','“坐会儿吧。你还记得我第一次翻上去那天吗？”','他现在想聊的，跟那次失误有什么关系？'],
 ['“那你来定时间，我跟队里说一声。”','“明天吧。别跟他们说是我不想看。”','怎么安排明天的复盘，同时保留他的隐私？']]]
 ],
 snatch:[
 ['“我明明站起来了。你也觉得我没举起来吗？”','下一把马上要报重量。赛前你们约好由他自己决定是否加重。',[
 ['“站起来了，我看见了。灯亮的那一刻你在想什么？”','“我怕你觉得我今天白练了。”','报重量的时间快到了。你会留哪一句到赛后再说？'],
 ['“站稳和伸肘是两件事。要不要跟我看一遍慢放？”','“我知道为什么判了。可我现在闭眼全是那一下。”','你还会继续放录像吗？'],
 ['“先把下一把定了。按之前说的，你来选，我去报。”','“我本来想加的。现在说不加，会不会显得我怂？”','怎样听出他真正想选什么？']]],
 ['“别安慰我。你就告诉我，问题在哪一帧？”','他习惯赛场上只听一句明确的反馈，上回你说得太多，他一直记着。',[
 ['“第 62 帧，到底了。你看，胳膊还没伸完。”','“好，够了。手机先收起来吧。”','他已经说够了，你还需要补一句吗？'],
 ['“你想自己拖进度条，还是我帮你停在那儿？”','“你帮我停一下。别让旁边的人也看见。”','怎样把回放交还给他？'],
 ['“我只说我看见的。你到最低点以后，肘还在伸。”','“跟我感觉的一样。你赛后能发我两段对比吗？”','当下和赛后，他分别需要什么？']]]
 ]}
function corner(id,other,first=0){
 const panel=document.querySelector('#result')
 let persona=first,pick=-1
 function paint(){
 history.replaceState(null,'','#'+id+'-talk'+(persona?'-2':''))
 const [line,context,options]=corners[id][persona]
 panel.innerHTML='<small>场边　/　没有标准答案</small><h2>'+line+'</h2><p>'+context+'</p><div id="talk" class="actions"></div><p id="reply"></p><div class="actions"><button id="swap">同一段录像，换个选手</button><button id="return">重新判这次动作</button><button id="other" class="primary">'+other+'</button></div>'
 const list=panel.querySelector('#talk')
 options.forEach(([words,response,question],i)=>{
 let b=document.createElement('button');b.textContent=words
 b.onclick=()=>{
 pick=i;Array.from(list.children).forEach((x,k)=>x.setAttribute('aria-pressed',i===k))
 document.querySelector('#reply').innerHTML='<small>选手</small><br>'+response+'<br><br>'+question+'<textarea rows="2" aria-label="你的下一句" placeholder="写下你接下来会说的话（仅留在本页）"></textarea>'
 };list.append(b)
 })
 panel.querySelector('#swap').onclick=()=>{persona=1-persona;pick=-1;paint()}
 panel.querySelector('#return').onclick=()=>{reset(id);window.scrollTo(0,0)};panel.querySelector('#other').onclick=()=>{reset(id==='bar'?'snatch':'bar');window.scrollTo(0,0)}
 }
 paint();document.querySelector('aside').scrollIntoView({block:'nearest'})
}
