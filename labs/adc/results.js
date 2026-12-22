const tasks = [
  ['Label noise detection · F1 ↑',
   'Which labels look wrong? Simi-Feat reached 0.5721 F1 on a subset of 20,000 examples. After curation, the estimated fraction of incorrect labels fell from 22.2% to 10.7%.',
   'Table 3 · F1 ranges from 0 to 1. The positive class is an incorrect label.',
   {'CORES':.4793,'Confident Learning':.4352,'Deep k-NN':.3991,'Simi-Feat':.5721}],
  ['Learning with noisy labels · Accuracy ↑',
   'How well can a classifier learn from imperfect training labels? Positive label smoothing reached 81.94% on the full benchmark. Cross-entropy reached 74.76%.',
   'Table 4 · Full Clothing-ADC, clean test set. The paper separately reports a smaller training set.',
   {'Cross-entropy':74.76,'Backward':77.51,'Forward':78.45,'Positive LS':81.94,'Negative LS':78.65,'Peer Loss':78.58,'f-Div':77.43,'DivideMix':77,'JoCoR':78.47,'Co-teaching':80.49,'LogitClip':77.85,'TaylorCE':81.87}],
  ['Long-tailed learning · Worst-class accuracy ↑',
   'What happens to the least accurate class when the largest class has 100 times as many examples as the smallest? Balanced Softmax reached 50.60%. Plain cross-entropy reached 0%.',
   'Table 5 · Clothing-ADC CLT, imbalance ratio 100, δ → ∞. Bars show the reported means.',
   {'Cross-entropy':0,'Focal':13.44,'LDAM':15.69,'Balanced Softmax':50.60,'Logit adjustment':43.26,'Post-hoc':3.81,'Drops':32.43}]
];
const buttons = document.querySelectorAll('.tabs button');
function show(i){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  const [title,explanation,source,values]=tasks[i];
  document.getElementById('metric').textContent=title;
  document.getElementById('explain').textContent=explanation;
  document.getElementById('source').textContent=source;
  document.getElementById('chart').innerHTML=Object.entries(values).sort((a,b)=>b[1]-a[1]).map(([name,n])=>
    '<div class="bar"><span>'+name+'</span><i style="width:'+(i?n:100*n)+'%"></i><span>'+(i?n.toFixed(2)+'%':n.toFixed(4))+'</span></div>').join('');
}
buttons.forEach((button,i)=>button.onclick=()=>show(i));
show(0);
