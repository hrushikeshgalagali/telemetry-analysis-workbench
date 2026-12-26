/* Browser-local numeric CSV subset; no network or storage. */
(function(root){
  'use strict';
  const number=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
  const numeric=(s)=>{s=s.trim(); if(!number.test(s)||!Number.isFinite(Number(s))) throw Error('Expected a finite number');return Number(s);};
  function parse(text){
    if(text.length>2000000) throw Error('CSV exceeds 2 MB limit');
    const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim());
    if(lines.shift()?.trim()!=='time_s,value') throw Error('Header must be time_s,value');
    if(!lines.length||lines.length>50000) throw Error('Expected 1 to 50,000 samples');
    return lines.map((line,i)=>{
      const f=line.split(',');if(f.length!==2) throw Error('Expected exactly two columns at sample '+(i+1));
      const t=numeric(f[0]),v=numeric(f[1]);return [t,v];
    }).map((pair,i,rows)=>{if(i&&pair[0]<=rows[i-1][0]) throw Error('Timestamps must increase strictly');return pair;});
  }
  function analyze(rows,limit){
    if(!Number.isFinite(limit)||!rows.length) throw Error('Finite threshold and samples required');
    let min=Infinity,max=-Infinity,mean=0,start=null,peak=0;const events=[];
    for(const [i,[t,v]] of rows.entries()){
      min=Math.min(min,v);max=Math.max(max,v);mean=mean*(i/(i+1))+v/(i+1);
      if(v>limit){if(start===null){start=t;peak=v;}else peak=Math.max(peak,v);}
      else if(start!==null){events.push({start,end:t,peak,open:false});start=null;}
    }
    if(start!==null) events.push({start,end:rows.at(-1)[0],peak,open:true});
    return {samples:rows.length,min,max,mean,events};
  }
  const api={parse,analyze};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Telemetry=api;
})(globalThis);
