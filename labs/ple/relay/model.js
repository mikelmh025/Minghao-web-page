'use strict';
// A common course clock drives every take. Endpoints are inclusive.
const IN=30,OUT=66,N=96;
const cases=[
 {title:'两台特写，谁跟四道？',brief:'02 和 03 各跟一队，分别是四道橙队和五道绿队。两台都拍全了交棒，场记漏了机位对应表。',
 flashes:[12,22,2],feeds:[0,2,1],answers:[0,1,2],order:[[2,-1],[3,-1],[2,1],[3,1]],
 idea:'两台都看得到交棒。问 02 跟哪道，才知道该把哪台切进来。'},
 {title:'都是四道，哪台没被挡？',brief:'换一组机位记录。02 和 03 都跟四道橙队，只有一台拍全了交棒。同步闪光的帧号也变了。',
 flashes:[14,5,23],feeds:[0,1,3],answers:[0,3,4],order:[[3,1],[2,1],[2,-1],[3,-1]],
 idea:'这次跑道已经确定。问 03 有没有拍到两只手，才能排除被旗子遮住的那台。'}
];
const questions=[
 ['问 01 · 主机位','主镜头能看清整个交棒吗？'],
 ['问 02 · 场边特写','你跟的是哪条跑道？'],
 ['问 03 · 场边特写','交棒时，两只手都拍全了吗？'],
 ['不通话','只用已有信息选镜头。']
];
const messages=['一号报告，红旗挡住了交棒，切出去再切回来。','二号收到。我跟的是五道，绿衣服。','三号收到。两只手都拍到了，交接很清楚。','二号收到。我跟的是四道，橙衣服。','三号报告。交棒时前面全是红旗，看不见手。'];
function edits(c){
 return c.order.map(([camera,sign])=>{
  const offset=c.flashes[camera-1]-c.flashes[0],start=IN+sign*offset;
  const shift=start-offset-IN,feed=c.feeds[camera-1];
  return {camera,start,end:start+OUT-IN-1,offset,shift,feed,ok:shift===0&&feed===1};
 });
}
function source(edit,f){
 if(!edit||f<IN||f>=OUT)return {camera:1,frame:f,local:f,feed:0};
 return {camera:edit.camera,frame:f+edit.shift,local:edit.start+f-IN,feed:edit.feed};
}
const pad=n=>String(n).padStart(2,'0'),F=n=>'F'+pad(n),letter=n=>'ABCD'[n];
if(typeof module!=='undefined')module.exports={IN,OUT,N,cases,edits,source};
