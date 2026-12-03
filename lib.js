(function(root){
function parseCSV(text,delim){ if(!delim){const l=text.split(/\r?\n/)[0]||'';delim=[',',';','\t','|'].map(d=>[d,l.split(d).length]).sort((a,b)=>b[1]-a[1])[0][0]}
 const rows=[];let row=[],cur='',q=false;for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c=='"'){if(text[i+1]=='"'){cur+='"';i++}else q=false}else cur+=c}
  else if(c=='"')q=true;else if(c===delim){row.push(cur);cur=''}
  else if(c=='\n'||c=='\r'){if(c=='\r'&&text[i+1]=='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=c}
 if(cur!==''||row.length){row.push(cur);rows.push(row)}
 return rows.filter(r=>!(r.length===1&&r[0]===''))}
const isNum=s=>s!==''&&!isNaN(Number(s.replace(/,/g,'')))&&/^[\s+-]?[\d.,]+(e[+-]?\d+)?\s*$/i.test(s);
const isDate=s=>/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?)?$/.test(s)&&!isNaN(Date.parse(s));
const isBool=s=>/^(true|false|yes|no)$/i.test(s);
function quantile(a,p){const i=(a.length-1)*p,l=Math.floor(i),h=Math.ceil(i);return a[l]+(a[h]-a[l])*(i-l)}
function profile(text){const rows=parseCSV(text);if(!rows.length)return {rows:0,columns:[]};const head=rows[0],data=rows.slice(1);
 const cols=head.map((name,ci)=>{const raw=data.map(r=>(r[ci]??'').trim());const vals=raw.filter(x=>x!==''&&!/^(na|n\/a|null|nan|none)$/i.test(x));
  const missing=raw.length-vals.length;let type='text';
  if(vals.length){if(vals.every(isNum))type='number';else if(vals.every(isDate))type='date';else if(vals.every(isBool))type='boolean'}
  const out={name,type,count:vals.length,missing,unique:new Set(vals).size};
  if(type==='number'){const n=vals.map(x=>Number(x.replace(/,/g,''))).sort((a,b)=>a-b);const sum=n.reduce((a,b)=>a+b,0),mean=sum/n.length;
   const sd=Math.sqrt(n.reduce((a,b)=>a+(b-mean)**2,0)/(n.length>1?n.length-1:1));const q1=quantile(n,.25),q3=quantile(n,.75),iqr=q3-q1;
   Object.assign(out,{min:n[0],max:n[n.length-1],mean,median:quantile(n,.5),sd,q1,q3,outliers:n.filter(x=>x<q1-1.5*iqr||x>q3+1.5*iqr).length})}
  else{const f={};vals.forEach(x=>f[x]=(f[x]||0)+1);out.top=Object.entries(f).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1)).slice(0,5)}
  return out});
 const seen=new Set();let dup=0;data.forEach(r=>{const k=JSON.stringify(r);if(seen.has(k))dup++;else seen.add(k)});
 const ragged=data.filter(r=>r.length!==head.length).length;
 return {rows:data.length,columns:cols,duplicateRows:dup,raggedRows:ragged}}
const api={parseCSV,profile};if(typeof module!=='undefined')module.exports=api;else root.CsvLens=api;
})(this);
