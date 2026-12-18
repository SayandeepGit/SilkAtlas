const $=s=>document.querySelector(s),id=s=>$('#'+s),modal=$('dialog'),num=n=>n.toLocaleString('en-US'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const paths={db:'M3 5a9 3 0 1 0 18 0a9 3 0 1 0-18 0v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0',leaf:'M4 20L16 8M6 18Q-1 5 21 3Q21 22 6 18Z',search:'M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6',download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',filter:'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M12 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',moth:'M12 11Q0-3 2 10Q3 14 7 14Q1 22 8 21L12 16L16 21Q23 22 17 14Q21 14 22 10Q24-3 12 11V18M9 3L12 8L15 3',spider:'M8 14a4 6 0 1 0 8 0a4 6 0 1 0-8 0M10 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M9 11L5 8L4 3M15 11L19 8L20 3M8 13L3 11L1 7M16 13L21 11L23 7M8 15L3 16L1 19M16 15L21 16L23 19M9 18L6 19L5 23M15 18L18 19L19 23'}
const icon=k=>'<svg aria-hidden=true viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
function draw(){
 const c=$('canvas'),g=c.getContext('2d');c.width=2000;c.height=800;g.scale(2,2);g.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++)for(let i=0;i<160;i++){
 let t=i/160;g.beginPath()
 for(let x=0;x<=1000;x+=3){
 let y=[240+115*Math.sin(x*.008-2+t*1.9)+78*Math.sin(x*.005+t*3)+75*t-100,280+100*Math.sin(x*.009-1.8+t*.9)+120*Math.cos(x*.004+2*t)+35*t-70,190+125*Math.sin(x*.007+t*2)+80*Math.cos(x*.005+t)+90*t][j]
 g.lineTo(x,y+Math.sin(i*89)*2.5+Math.cos(i*43+x*.018)*1.3)}
 g.lineWidth=i%13===0?1.15:.55;g.strokeStyle='rgba('+['124,237,218','42,182,194','123,201,226'][j]+','+(i%13===0?.34:.055+.16*Math.pow(Math.sin(t*12),4))+')';g.stroke()
 }}
draw()
let data=[],refs=[],hits=[],page=0,sort='',dir=1,selected=new Set(),size=15
const letters='GAVLIMFWPSTCYNQDEKRH',fields=['dataset','protein_code','origin','family','domain','min','max','motif','aa','pct'],val=k=>id(k).value.trim(),rid=r=>r.accession||'Entry '+r.entry
for(const a of letters)id('aa').add(new Option(a))
async function load(){
const res=await fetch('catalog.bin');if(!res.ok)throw Error()
;[data,refs]=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
for(const k of ['protein_code','family','domain'])for(const a of [...new Set(data.map(r=>r[k]).filter(Boolean))].sort())id(k).add(new Option(a))
for(const r of data)r.index=[r.species,r.protein_code,r.protein_name,r.family,rid(r),r.taxon_id,r.domain,r.dataset].join(' ').toLowerCase()
apply()
}
function apply(){
let v=Object.fromEntries(fields.map(k=>[k,val(k)])),q=val('q').toLowerCase(),m=v.motif.toUpperCase(),terms=q.split(/\s+/)
hits=data.filter(r=>(!q||terms.every(t=>r.index.includes(t))||r.sequence.includes(q.toUpperCase()))&&['dataset','protein_code','family','domain'].every(k=>!v[k]||v[k]===r[k])&&r.origin.startsWith(v.origin)&&r.length>=+v.min&&(!v.max||r.length<=+v.max)&&r.sequence.includes(m)&&(!v.pct||percent(r.sequence,v.aa)>=+v.pct))
if(sort)hits.sort((a,b)=>dir*(sort==='length'?a.length-b.length:a[sort].localeCompare(b[sort])))
page=0;id('reset').hidden=!q&&!fields.some(k=>k!=='aa'&&v[k])&&!sort
id('total').textContent=num(hits.length)+(hits.length===1?' result':' results')
id('export').disabled=!hits.length&&!selected.size
render()
}
function resetAll(){for(const k of [...fields,'q'])id(k).value=k==='aa'?'G':'';sort='';id('more').hidden=true;sortLabels();apply()}
const current=()=>hits.slice(page*size,(page+1)*size)
function render(){
id('list').innerHTML=current().map(r=>`<tr onclick="detail(${r.id})"><td onclick="event.stopPropagation()"><input type=checkbox aria-label="Select ${esc(rid(r))}" onchange="toggle(${r.id},this.checked)" ${selected.has(r.id)?'checked':''}></td><td><button class="code flat">${esc(r.protein_code)}</button><small>${esc(rid(r))}</small></td><td><i>${esc(r.species)}</i></td><td class=wide><span class="tag ${r.entry?'':'moth'}">${icon(r.entry?'spider':'moth')} ${r.dataset}</span></td><td class=num>${num(r.length)}</td><td class="wide sub">${r.origin.split(' ')[0]}</td><td class="wide sub">${r.domain?.includes('CTD')?'C-terminal':r.domain?.includes('NTD')?'N-terminal':'—'}</td><td class=end>›</td></tr>`).join('')
id('empty').hidden=!!hits.length;id('empty').innerHTML='No matching records. <button class="flat link" onclick="resetAll()">Clear filters</button>'
id('range').textContent=hits.length?num(page*size+1)+'–'+num(page*size+current().length)+' of '+num(hits.length):''
id('prev').disabled=!page;id('next').disabled=(page+1)*size>=hits.length;id('page').textContent=hits.length?(page+1)+' / '+Math.ceil(hits.length/size):''
id('badge').textContent=selected.size;id('compare').hidden=!selected.size;id('compare').textContent='Compare ('+selected.size+')'
id('all').checked=!!hits.length&&current().every(r=>selected.has(r.id));id('all').indeterminate=!id('all').checked&&current().some(r=>selected.has(r.id))
id('export').disabled=!hits.length&&!selected.size
}
function toggle(i,b){b?selected.add(i):selected.delete(i);render()}
id('all').onchange=e=>{for(let r of current())e.target.checked?selected.add(r.id):selected.delete(r.id);render()}
for(let k of ['prev','next'])id(k).onclick=()=>{page+=k==='prev'?-1:1;render();$('main').scrollIntoView()}
function sortLabels(){document.querySelectorAll('[data-sort]').forEach(b=>b.textContent=b.textContent.slice(0,-1)+(sort===b.dataset.sort?dir===1?'↑':'↓':'⇅'))}
document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{dir=sort===b.dataset.sort?-dir:1;sort=b.dataset.sort;sortLabels();apply()})
id('advanced').onclick=()=>id('more').hidden=!id('more').hidden
for(let k of fields)id(k).oninput=apply
id('search').onsubmit=e=>{e.preventDefault();apply();$('main').scrollIntoView({behavior:'smooth'})}
id('q').oninput=apply
document.querySelectorAll('.examples button').forEach(b=>b.onclick=()=>{resetAll();id('q').value=b.textContent;apply()})
function show(title,html){id('title').textContent=title;id('out').innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const percent=(s,a)=>100*(s.split(a).length-1)/s.length
const metrics=obj=>'<div class=metrics>'+Object.entries(obj).map(([k,v])=>'<div><small>'+k+'</small><strong>'+esc(v||'—')+'</strong></div>').join('')+'</div>'
function stats(s,m='GAGAGS'){
let runs=s.match(/A+/g)||[],n=0
for(let i=0;m&&i<=s.length-m.length;i++)if(s.startsWith(m,i))n++
return {'Length (aa)':num(s.length),'Glycine':percent(s,'G').toFixed(2)+'%','Alanine':percent(s,'A').toFixed(2)+'%','Proline':percent(s,'P').toFixed(2)+'%','Longest Ala run':String(Math.max(0,...runs.map(a=>a.length))),[m+' hits']:String(n)}
}
function chart(s){let a=[...letters].map(k=>[k,percent(s,k)]).sort((a,b)=>b[1]-a[1]);return '<h3>Amino acid composition</h3><div class=bars>'+a.map(([k,p])=>`<div class=bar title="${s.split(k).length-1} residues">${k}<span><b style="width:${100*p/a[0][1]}%"></b></span><em>${p.toFixed(1)}%</em></div>`).join('')+'</div><small>Bars scaled to the most frequent residue.</small>'}
function detail(i){
let r=data[i];show(r.protein_code+' · '+rid(r),`<p><b>${esc(r.protein_name)}</b> · <i>${esc(r.species)}</i></p>
<div class=row><button class=primary onclick="download([data[${i}]],true)">Download FASTA</button><button onclick="toggle(${i},!selected.has(${i}));detail(${i})">${selected.has(i)?'Remove from comparison':'Add to comparison'}</button><button onclick="analyze(${i})">Analyze sequence</button></div>
<p>${esc([r.dataset,r.family,r.taxon_id?'Specimen/Taxon ID '+r.taxon_id:'',r.domain].filter(Boolean).join(' · '))}</p><p class=muted>${esc(r.origin)}</p>${metrics(stats(r.sequence))}${chart(r.sequence)}
<h3>Protein sequence</h3><pre>${r.sequence}</pre><button onclick="copySeq(this,${i})">Copy sequence</button><h3>Citation</h3><p>${esc(refs[r.citation]||'No citation supplied')}</p>`)
}
async function copySeq(b,i){try{await navigator.clipboard.writeText(data[i].sequence);b.textContent='Copied'}catch{let range=document.createRange();range.selectNodeContents($('pre'));getSelection().removeAllRanges();getSelection().addRange(range);b.textContent='Selected · press Ctrl/Cmd+C'}}
function analyze(i){show('Sequence analysis',`<p>Paste one protein sequence in plain text or FASTA format. Analysis runs in this browser.</p><textarea aria-label="Protein sequence" id=seq placeholder="Paste a sequence using the 20 standard one-letter amino acid codes">${data[i]?.sequence||''}</textarea><div class=row><label>Motif (overlapping matches)<input id=pattern value=GAGAGS maxlength=30></label><button class=primary onclick="run()">Analyze</button><button onclick="analyze(0)">Use FibH example</button></div><div id=result></div>`);if(i!=null)run()}
function run(){let s=val('seq').replace(/^>[^\n]*\n?/,'').replace(/\s/g,'').toUpperCase(),m=val('pattern').toUpperCase();if(![s,m].every(a=>a&&/^[ACDEFGHIKLMNPQRSTVWY]+$/.test(a))||s.length>100000){id('result').textContent='Enter one sequence (1–100,000 residues) and a motif using standard amino acid codes.';return}id('result').innerHTML='<h3>Sequence properties</h3>'+metrics(stats(s,m))+chart(s)}
function compare(){
let rows=[...selected].map(i=>data[i]);show('Compare records',!rows.length?'<p>Select records using the checkboxes in the database, then open Compare to view their properties side by side.</p><button class=primary onclick="modal.close()">Browse records</button>':`<div class=row><button onclick="download([...selected].map(i=>data[i]),true)">FASTA</button><button onclick="download([...selected].map(i=>data[i]),false)">CSV</button><button onclick="selected.clear();render();modal.close()">Clear selection</button></div><p>${rows.length} selected · GAGAGS counts include overlapping matches.</p><div class=frame><table><tr><th>Property</th>${rows.map(r=>'<th>'+esc(r.protein_code)+' · '+esc(rid(r))+' <button onclick="toggle('+r.id+',false);compare()" aria-label="Remove">×</button></th>').join('')}</tr>${Object.keys({Species:'',Domain:'',...stats('A')}).map(k=>'<tr><td>'+k+'</td>'+rows.map(r=>'<td>'+esc(({Species:r.species,Domain:r.domain,...stats(r.sequence)})[k]||'—')+'</td>').join('')+'</tr>').join('')}</table></div>`)}
function exportMenu(){show('Download records',[['Matching records',hits.length,'hits'],['Selected records',selected.size,'[...selected].map(i=>data[i])']].map(([k,n,a])=>n?`<h3>${k} (${num(n)})</h3><div class=row><button class=primary onclick="download(${a},true)">FASTA</button><button onclick="download(${a},false)">CSV with metadata</button></div>`:'').join(''))}
function download(rows,fasta){
let cols=['dataset','protein_code','protein_name','species','family','accession','entry','taxon_id','domain','length','origin','sequence','citation']
let body=fasta?rows.map(r=>'>'+r.dataset+'_'+(r.entry||r.accession)+' '+r.protein_code+' '+r.species+' '+(r.domain||'')+'\n'+r.sequence.match(/.{1,80}/g).join('\n')).join('\n')+'\n':cols.join(',')+'\r\n'+rows.map(r=>cols.map(k=>'"'+String((k==='citation'?refs[r.citation]:r[k])??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:fasta?'text/plain':'text/csv'}));a.download='SilkAtlas_'+rows.length+(fasta?'.fasta':'.csv');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function about(){show('About SilkAtlas','<p>SilkAtlas combines 119 silkmoth and 11,155 spider protein records from the supplied FibH and spidroin catalogues. The 1,118 distinct species labels include provisional identifications. A record can represent a fragment or terminal domain.</p><h3>Searching</h3><p>Search terms match parts of names, codes, accessions and identifiers. A contiguous sequence also matches as a motif. For sequence-only searches, use More filters. Percentages are calculated from the recorded sequence.</p><h3>Provenance</h3><p>The catalogue is a snapshot parsed with silk_lookup.py. Origin labels and references come from the source files. Open a record to see its citation. Verify source terms before redistribution.</p><p>'+esc(refs[data.at(-1)?.citation]||'')+'</p>')}
load().catch(()=>id('empty').innerHTML='Unable to load catalogue. <button onclick="location.reload()">Retry</button>')
