// The same compact briefing is available even when a reader opens a deep link.
;(()=>{
 const host=document.querySelector('[data-brief]')
 const jobs={
 coach:['按回放标出动作和时间。','核对判罚，再听选手想知道什么。'],
 care:['显示平常通话的时间。','听听她今天为什么没有拨号。'],
 massage:['显示礼券时长和剩余时间。','先听客人本人怎么说，再决定要不要继续。'],
 listen:['列出投递记录和明天的面试。','弄清楚她此刻想练习，还是想有人听她说完。'],
 photo:['找出闭眼和没拍清的脸。','只有领队知道谁该在场。决定要不要花时间问。'],
 relay:['用闪光帧对齐三台相机。','问摄影师画面里有什么，再选切入点。'],
 history:['把录音和信封上的文字对读。','确认谁被漏掉了，哪些话可以写进展签。'],
 archive:['提取片号和年份，批量套用规则。','挑一条经得起换馆的规则，再用两次机会纠错。'],
 bus:['统计实际刷卡的人次。','把赶不上车的人也纳入调查。'],
 shop:['统计午高峰漏接了几单。','分清老板当时是没法接，还是不想接。'],
 labor:['比较开始居家照护前后的开销。','想想谁接下了照护的时间成本。'],
 market:['比较摊位、租金和客流。','去现场找出谁在什么时候用不上这个市场。'],
 civic:['整理发言名单，计算剩余时间。','决定谁先发言，谁的意见还得另找机会听。'],
 pet:['挑出清晰的照片。','听听父子俩各自想留住哪个瞬间。'],
 lighting:['逐帧标记疑似反光。','挪动灯架，兼顾补光效果和全程不穿帮。'],
 candy:['估算裹糖比例和黏连数量。','调整手法，看看怎样裹满又能一颗颗分开。']
 }
 function show(){
 const id=host.dataset.brief||location.hash.slice(1)||'bus'
 const [a,b]=jobs[id]||jobs.bus
 host.replaceChildren()
 for(const [tag,text] of [['AI 辅助 · 模拟',a],['你来判断',b]]){
 const row=document.createElement('div'),label=document.createElement('b')
 label.textContent=tag;row.append(label,text);host.append(row)
 }
 }
 show();window.addEventListener('hashchange',show)
})()
