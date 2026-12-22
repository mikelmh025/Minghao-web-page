const $=s=>document.querySelector(s),box=$('#choices'),rail=$('#rail')
function put(parent,tag,text,fn,cl=''){const n=document.createElement(tag);n.textContent=text;n.className=cl;if(fn)n.onclick=fn;parent.append(n);return n}
let step=0,i=0,j=0,entry,notes={},idx=0
function start(){
 idx=location.pathname.includes('/care/')?entries.findIndex(a=>a[0]==='care'):Math.max(0,entries.findIndex(a=>a[0]===location.hash.slice(1)));entry=entries[idx];step=0
 const [id,role,title,sub,art]=entry
 document.title=role+' · '+title.replace('<br>','')
 $('#home').href='../#'+id;$('.tag').textContent=role
 $('h1').textContent=title.replace('<br>','');$('.sub').textContent=sub
 picture($('#art'),art,'../');$('#art').setAttribute('aria-label',role+'工作情境（合成照片）')
 const next=entries[(idx+1)%entries.length];$('#next').href=next[0]==='care'?'../care/':'../stories/#'+next[0];$('#next').textContent=next[1]+' →'
 show();window.scrollTo(0,0)
}
function show(){
 const [id,role,title,sub,art,first,ask,options,second,ideas,final]=entry
 const [choice,story,q]=options[i],[decision,answer]=ideas[j],key=id+'-'+i+'-'+j
 box.replaceChildren();rail.replaceChildren()
 $('#phase').textContent=['01　先听谁说','02　再走一步','03　留一句话','回看'][step]
 if(idx>=6&&step===0)$('#phase').textContent='01　先怎么回应'
 $('#who').textContent=[role+'　/　现场',choice,decision,'你听到的两句话'][step]
 $('blockquote').textContent=[first,story,answer,story+' '+answer][step]
 $('h2').textContent=[ask,second,final,'换个选择，再读一次'][step]
 if(idx===4&&step===0)$('#phase').textContent='01　安排发言'
 if(step<2){
 if(step)put(box,'p',q,null,'note')
 ;(step?ideas:options).forEach(([s],n)=>{const b=put(box,'button','',()=>{if(step===0){i=n;j=0}else j=n;step++;show()});put(b,'b','ABC'[n]);put(b,'span',s)})
 }else if(step===2){
 const t=put(box,'textarea','');t.rows=3;t.placeholder=idx<4?'我会先弄清楚……':'写下自己的想法，也可以直接跳过。';t.setAttribute('aria-label',final);t.value=notes[key]||'';t.oninput=()=>notes[key]=t.value
 put(box,'button','听听其他人的说法',()=>{step=3;show()},'primary')
 }else{
 if(notes[key])put(box,'p',notes[key],null,'note')
 options.forEach(([x,y],n)=>{let d=put(box,'details','');put(d,'summary',(i===n?'你选了　':'')+x);put(d,'p',y);d.open=i!==n})
 put(rail,'button','换个开头',()=>{step=0;show()})
 }
 if(step>0)put(rail,'button','← 上一步',()=>{step--;show()})
 if(step===0&&matchMedia('(max-width:860px)').matches)window.scrollTo(0,0)
 if(step>0&&matchMedia('(max-width:860px)').matches)document.querySelector('.response').scrollIntoView({block:'start'})
}
window.onhashchange=start;start()
