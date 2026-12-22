'use strict';
// Fictional catalogue records. Reference decisions are stored separately from the four rules.
const pending='待考';
const rules=[
 ['照抄盒盖','直接录入胶片盒盖上最大的一组年份。'],
 ['按片号排序','只看同片号的纸档，取最早出现的年份。'],
 ['认准单据','抄《首映单》上的年份，没有这张单就填待考。'],
 ['片号和单据都要对','抄同片号的《首映单》，找不到就填待考。']
];
function reel(id,name,year,tint,art,docs,gold,note){
 return {id,name,year,tint,art,gold,note,docs:docs.map(([kind,date,desc,ref=id])=>({kind,date,desc,ref}))};
}
const old=[
 reel('C-018','落潮以后',1986,'#b14b31',0,[['首映单',1958,'原版首次公映 · 华光剧场'],['复映通知',1986,'暑期重映 · 拷贝另印']],1958,'1986 是重映年。片号 C-018 的首映单把首次公映记在 1958 年。'),
 reel('C-024','雪线列车',1964,'#275c67',1,[['保管卡',1978,'片库转存 · 乙柜'],['首映单',1964,'原版首次公映 · 北站剧院']],1964,'盒盖和首映单同年。原规则在这卷上碰巧可靠。'),
 reel('C-031','杉林长夜',2001,'#506739',2,[['首映单',1971,'原版首次公映 · 林场礼堂'],['修复单',2001,'声轨修复 · 更换片盒']],1971,'换盒盖时写上了修复年。1971 的首映单保留了原版记录。')
];
const fresh=[
 reel('H-102','港口来信',1985,'#98522f',0,[['复映通知',1985,'纪念重映 · 另印三卷'],['首映单',1962,'原版首次公映 · 海员俱乐部']],1962,'1985 是重映。H-102 的首映单确认原版首次公映于 1962 年。'),
 reel('H-117','渡口无声',1957,'#265b61',3,[['首映单',1967,'原版首次公映 · 江南影院','H-171'],['发行年报',1957,'原版首次公映 · 五月十六日']],1957,'首映单属于 H-171。H-117 的年报明写原版首次公映，1957 可以录入。'),
 reel('H-126','南方快车',1965,'#953e39',1,[['开机单',1962,'首日摄影 · 南站月台'],['首映单',1965,'原版首次公映 · 新城剧院']],1965,'1962 刚开始拍摄，1965 才是首映。同片号里最早的日期仍可能太早。'),
 reel('H-149','雾里山房',1987,'#5a634b',2,[['首映单',1974,'原版首次公映 · 河西影院','H-194'],['修复单',1987,'负片清洁 · 更换片头']],pending,'首映单片号 H-194 不符。本卷只有修复记录，无法确认首次公映年。'),
 reel('H-155','灯塔守夜人',1980,'#935328',3,[['开机单',1970,'外景开机 · 东岛'],['首映单',1972,'本馆首次放映 · 非全国首映']],pending,'“本馆首次放映”只说明影院的排期。即使片号一致，也无法确认原版首次公映。'),
 reel('H-168','春山旧路',1998,'#425942',2,[['首映单',1961,'原版首次公映 · 山城剧场'],['摄影日志',1959,'外景拍摄 · 第七场']],1961,'摄影日志早于公映，盒盖又晚于公映。1961 的同号首映单直接确认了原版年份。')
];
function applyRule(r,k){
 const same=r.docs.filter(d=>d.ref===r.id);
 if(k===0)return r.year;
 if(k===1)return same.length?Math.min(...same.map(d=>d.date)):pending;
 const doc=(k===2?r.docs:same).find(d=>d.kind==='首映单');
 return doc?doc.date:pending;
}
const score=(rs,fn)=>rs.filter((r,i)=>fn(r,i)===r.gold).length;
const results=(rs,k)=>score(rs,r=>applyRule(r,k));
const options=r=>[...new Set([r.year,...r.docs.map(d=>d.date)])].sort((a,b)=>a-b).concat(pending);
if(typeof module!=='undefined')module.exports={old,fresh,rules,applyRule,options,results};
