(() => {
 const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 $("year").textContent=new Date().getFullYear();
 $("menuBtn").addEventListener("click",()=> $("nav").classList.toggle("open"));
 $("nav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=> $("nav").classList.remove("open")));
 const client=window.supabase?.createClient(window.CD_SUPABASE_URL,window.CD_SUPABASE_KEY);
 if(!client)return;
 async function loadMembers(){
  const {data,error}=await client.from("membros_cd").select("id,nick,nome,id_jogo,funcao,patente").eq("ativo",true).order("nick").limit(250);
  if(error){$("memberCount").textContent="Elenco em atualização.";return}
  $("memberCount").textContent=(data?.length||0)+" integrantes ativos";
  const render=()=>{const term=$("memberSearch").value.toLowerCase(),role=$("roleFilter").value;const rows=(data||[]).filter(m=>(!term||[m.nick,m.nome].some(x=>String(x||"").toLowerCase().includes(term)))&&(!role||m.funcao===role));$("members").innerHTML=rows.length?rows.map(m=>'<article class="card"><small>INTEGRANTE OFICIAL</small><h3>'+esc(m.nick||m.nome)+'</h3><p>'+esc([m.nome&&m.nome!==m.nick?m.nome:"",m.funcao,m.patente].filter(Boolean).join(" • "))+'</p>'+(m.id_jogo?'<p>ID FF: '+esc(m.id_jogo)+'</p>':'')+'</article>').join(""):'<article class="placeholder">Nenhum integrante encontrado.</article>'};
  $("memberSearch").addEventListener("input",render);$("roleFilter").addEventListener("change",render);render();
 }
 async function loadLines(){
  const {data:lines,error}=await client.from("lines_cd").select("id,nome,descricao").eq("ativa",true).order("nome");
  if(error||!lines?.length){$("linesGrid").innerHTML='<article class="placeholder">As lines oficiais serão divulgadas em breve.</article>';return}
  let {data:links,error:linkError}=await client.from("line_membros_cd").select("line_id,membro_id,funcao,membros_cd(nick,nome,funcao)");if(linkError&&/funcao|column/i.test(linkError.message)){({data:links,error:linkError}=await client.from("line_membros_cd").select("line_id,membro_id,membros_cd(nick,nome,funcao)"));}
  const byLine={};(links||[]).forEach(x=>{(byLine[x.line_id]??=[]).push({...x.membros_cd,funcao:x.funcao||x.membros_cd?.funcao})}); 
  $("linesGrid").innerHTML=lines.map(line=>{const roster=(byLine[line.id]||[]).filter(Boolean);return '<article class="card"><h3>'+esc(line.nome)+'</h3><p>'+esc(line.descricao||"Formação oficial da CHERRY DOLLZ.")+'</p>'+(linkError?'<p>Integrantes indisponíveis no momento.</p>':roster.length?'<div class="line-roster"><b>INTEGRANTES</b>'+roster.map(m=>'<p>'+esc(m.nick||m.nome)+(m.funcao?' • '+esc(m.funcao):'')+'</p>').join("")+'</div>':'<p>Integrantes em organização.</p>')+'</article>'}).join("");
 }
 async function loadGGResults(){
  const el=$("ggResults");if(!el)return;
  const [{data:rows,error},{data:lines,error:lineError}]=await Promise.all([
   client.from("gg_resultados_cd").select("id,membro_id,line_id,nick,funcao,pontos,meta,data_resultado").order("data_resultado",{ascending:false}).limit(300),
   client.from("lines_cd").select("id,nome,metas_gg")
  ]);
  if(error||lineError){el.innerHTML='<article class="placeholder">Não foi possível carregar as pontuações das GG.</article>';console.error(error||lineError);return}
  if(!rows?.length){el.innerHTML='<article class="placeholder">As pontuações aparecerão aqui após o primeiro lançamento.</article>';return}
  const latest=rows[0].data_resultado;
  const current=rows.filter(r=>r.data_resultado===latest);
  const groups=new Map();
  current.forEach(r=>{const key=String(r.line_id);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)});
  el.innerHTML=[...groups.entries()].map(([lineId,players])=>{
   const line=(lines||[]).find(x=>String(x.id)===lineId),total=players.reduce((s,x)=>s+Number(x.pontos||0),0),goal=players.reduce((s,x)=>s+Number(x.meta||0),0),allMet=players.length>0&&players.every(x=>x.meta!==null&&Number(x.pontos)>=Number(x.meta));
   return '<article class="card"><small>GG • '+esc(latest)+'</small><h3>'+esc(line?.nome||"Line")+'</h3><p><b>'+total+' PTS</b> • META REGISTRADA: '+goal+' PTS</p><p>'+players.map(x=>esc(x.nick)+' · '+esc(x.pontos)+' pts · '+(x.meta!==null&&Number(x.pontos)>=Number(x.meta)?'META BATIDA':'META NÃO BATIDA')).join('<br>')+'</p><p><b>'+(allMet?'METAS INDIVIDUAIS BATIDAS':'RESULTADO DA LINE')+'</b></p></article>';
  }).join("");
 }
 async function loadResults(){const {data,error}=await client.from("resultados_cd").select("titulo,pontos,data_resultado,descricao").order("data_resultado",{ascending:false}).limit(30);$("results").innerHTML=error||!data?.length?'<article class="placeholder">Os resultados oficiais serão publicados aqui.</article>':data.map(x=>'<article class="card"><h3>'+esc(x.titulo||"Resultado de GG")+'</h3><p>'+esc(x.descricao||"")+'</p><p><b>'+esc(x.pontos??"")+'</b> '+(x.pontos!==null?"PTS":"")+' • '+esc(x.data_resultado||"")+'</p></article>').join("")}
 Promise.all([loadMembers(),loadLines(),loadResults(),loadGGResults()]);
})();