/* Pure scoring and puzzle rules, shared by browser game and Node tests. */
(function(root,factory){const core=factory();if(typeof module==='object'&&module.exports)module.exports=core;else root.FluxCore=core})(globalThis,()=>{
 const words={en:['CLOUD','TEAM','FLASH','DASH','POWER','LIGHT','GAME','COMET','SPEED','STORM','JUMP','PIXEL','SCORE','STAR','ORBIT','RALLY','BOOST','NOVA','ROBOT','LASER'],ar:['نجمة','سماء','فريق','نور','برق','موجة','لعب','طيف','قمر','مدار','نجم','سباق','صاروخ','نقاط','ضوء','رياح','فوز','كوكب','قمة','طاقة']};
 const target=[4,3,8,6,16];
 const normalize=(g,score)=>Math.max(0,Math.min(100,Math.round(100*score/target[g])));
 const reflect=(p,n,axis)=>axis==='v'?n*Math.floor(p/n)+n-1-p%n:(n-1-Math.floor(p/n))*n+p%n;
 function circuit(random=Math.random){const tiles=Array.from({length:9},()=>random()<.5?0:1);for(let row=0;row<3;row++)if(tiles.slice(row*3,row*3+3).every(Boolean))tiles[row*3+Math.floor(random()*3)]=0;return tiles}
 const rows=tiles=>[0,1,2].map(r=>tiles.slice(r*3,r*3+3).every(Boolean));
 const lettersStats=(score,press,words,seconds)=>({cpm:seconds>0?+(score*60/seconds).toFixed(1):0,accuracy:press>0?+(100*score/press).toFixed(1):0,words});
 const chooseWord=(locale,prior='',random=Math.random)=>{const pool=words[locale].filter(w=>w!==prior);return pool[Math.floor(random()*pool.length)]};
 function seededRandom(seed){let h=2166136261;for(const c of String(seed)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return ()=>{h=(h+0x6D2B79F5)|0;let x=Math.imul(h^h>>>15,1|h);x=x+Math.imul(x^x>>>7,61|x)^x;return ((x^x>>>14)>>>0)/4294967296}}
 const utcDay=(date=new Date())=>date.toISOString().slice(0,10);
 const dailySeed=(date,mode,locale)=>'flux-v4:'+utcDay(date)+':'+mode+':'+locale;
 function profile(points){const values=points.map(x=>Math.max(0,Math.min(100,Number(x)||0)));let strongest=0,practice=0;values.forEach((x,i)=>{if(x>values[strongest])strongest=i;if(x<values[practice])practice=i});return {values,strongest,practice,total:values.reduce((a,b)=>a+b,0)}}
 return {words,target,normalize,reflect,circuit,rows,lettersStats,chooseWord,seededRandom,utcDay,dailySeed,profile};
});
