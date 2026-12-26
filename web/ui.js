'use strict';
const $=id=>document.getElementById(id);
const sample='time_s,value\n0,20\n1,23\n2,40\n3,41\n4,25\n5,26\n6,44\n7,29\n8,21';
let capture=sample,source='Synthetic example',rows=[],stats=null,limit=30,loadToken=0;
const fmt=n=>Number(n.toPrecision(6)).toString();
function text(tag,value,parent){const e=document.createElement(tag);e.textContent=value;parent.append(e);return e;}
function plot(){
 const c=$('chart'),dpr=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;
 if(!w||!h)return;c.width=w*dpr;c.height=h*dpr;const g=c.getContext('2d');g.scale(dpr,dpr);
 if(!stats)return;
 const low=Math.min(stats.min,limit),high=Math.max(stats.max,limit),t0=rows[0][0],t1=rows.at(-1)[0];
 const l=68,r=w-14,top=20,b=h-38;
 const unit=(v,a,z)=>{if(a===z)return .5;const m=Math.max(Math.abs(a),Math.abs(z),1e-300);return (v/m-a/m)/(z/m-a/m);};
 const x=v=>l+(r-l)*unit(v,t0,t1),y=v=>b-(b-top)*unit(v,low,high);
 g.font='12px system-ui';g.fillStyle='#526b79';g.strokeStyle='#d7e1e8';
 for(let i=0;i<=4;i++){
  const f=i/4,yy=top+(b-top)*f;g.beginPath();g.moveTo(l,yy);g.lineTo(r,yy);g.stroke();
  g.fillText(fmt(high*(1-f)+low*f),2,yy+4);
 }
 g.fillText(fmt(t0)+' s',l,b+24);g.textAlign='right';g.fillText(fmt(t1)+' s',r,b+24);g.textAlign='left';
 g.strokeStyle='#c04a32';g.setLineDash([5,4]);g.beginPath();g.moveTo(l,y(limit));g.lineTo(r,y(limit));g.stroke();g.setLineDash([]);
 g.strokeStyle='#087b81';g.lineWidth=2;g.beginPath();rows.forEach(([t,v],i)=>i?g.lineTo(x(t),y(v)):g.moveTo(x(t),y(v)));g.stroke();
 if(rows.length===1){g.fillStyle='#087b81';g.beginPath();g.arc(x(t0),y(rows[0][1]),4,0,Math.PI*2);g.fill();}
 c.setAttribute('aria-label','Time series of '+stats.samples+' samples; range '+fmt(low)+' to '+fmt(high)+'; threshold '+fmt(limit));
}
function clear(){rows=[];stats=null;$('metrics').replaceChildren();$('events').replaceChildren();plot();}
function status(message,error=false){$('message').textContent=message;$('message').classList.toggle('error',error);}
function run(){
 try{
  if(capture===null)throw Error('Choose a valid capture first');
  if($('limit').value==='')throw Error('Enter a finite threshold');
  limit=$('limit').valueAsNumber;rows=Telemetry.parse(capture);stats=Telemetry.analyze(rows,limit);
  $('metrics').replaceChildren();$('events').replaceChildren();
  for(const [label,value] of [['Samples',stats.samples],['Minimum',stats.min],['Mean',stats.mean],['Maximum',stats.max],['Excursions',stats.events.length]]){
   const card=text('div','',$('metrics'));card.className='metric';text('span',label,card);text('strong',fmt(value),card);
  }
  if(!stats.events.length){const tr=text('tr','',$('events'));const td=text('td','No threshold excursions',tr);td.colSpan=4;}
  else for(const e of stats.events){const tr=text('tr','',$('events'));for(const v of [fmt(e.start),fmt(e.end),fmt(e.peak),e.open?'Open at last sample':'Closed'])text('td',v,tr);}
  plot();status(source+' · '+stats.samples+' samples analyzed');
 }catch(e){clear();status(e.message,true);}
}
$('file').addEventListener('change',async()=>{
 const file=$('file').files[0];if(!file)return;
 const token=++loadToken;capture=null;clear();$('run').disabled=true;status('Reading capture…');
 try{if(file.size>2000000)throw Error('File exceeds 2 MB limit');const value=await file.text();if(token!==loadToken)return;capture=value;source=file.name;run();}
 catch(e){if(token===loadToken)status(e.message,true);}
 finally{if(token===loadToken)$('run').disabled=false;}
});
$('sample').addEventListener('click',()=>{++loadToken;capture=sample;source='Synthetic example';$('file').value='';$('run').disabled=false;run();});
$('run').addEventListener('click',run);window.addEventListener('resize',plot);run();
