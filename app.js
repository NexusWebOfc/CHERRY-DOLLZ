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
 async function loadLines(){const {data,error}=await client.from("lines_cd").select("nome,descricao").eq("ativa",true).order("nome");$("linesGrid").innerHTML=error||!data?.length?'<article class="placeholder">As lines oficiais serão divulgadas em breve.</article>':data.map(x=>'<article class="card"><h3>'+esc(x.nome)+'</h3><p>'+esc(x.descricao||"Formação oficial da CHERRY DOLLZ.")+'</p></article>').join("")}
 async function loadResults(){const {data,error}=await client.from("resultados_cd").select("titulo,pontos,data_resultado,descricao").order("data_resultado",{ascending:false}).limit(30);$("results").innerHTML=error||!data?.length?'<article class="placeholder">Os resultados oficiais serão publicados aqui.</article>':data.map(x=>'<article class="card"><h3>'+esc(x.titulo||"Resultado de GG")+'</h3><p>'+esc(x.descricao||"")+'</p><p><b>'+esc(x.pontos??"")+'</b> '+(x.pontos!==null?"PTS":"")+' • '+esc(x.data_resultado||"")+'</p></article>').join("")}
 $("applyForm").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.currentTarget),payload=Object.fromEntries(f.entries());payload.status="Pendente";const msg=$("formMsg");msg.textContent="Enviando inscrição...";const {error}=await client.from("inscricoes_cd").insert(payload);msg.textContent=error?"Não foi possível enviar agora. Tente novamente mais tarde.":"Inscrição enviada! A equipe da CHERRY DOLLZ agradece seu interesse.";if(!error)e.currentTarget.reset()});
 Promise.all([loadMembers(),loadLines(),loadResults()]);
})();