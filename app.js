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
 const applyForm=$("applyForm"), steps=[...document.querySelectorAll(".form-step")];let currentStep=0;
 function showStep(){steps.forEach((s,i)=>s.classList.toggle("active",i===currentStep));$("stepLabel").textContent="ETAPA "+(currentStep+1)+" DE 3";$("formProgress").style.width=((currentStep+1)/3*100)+"%";$("prevStep").disabled=currentStep===0;$("nextStep").classList.toggle("hidden",currentStep===2);$("submitApply").classList.toggle("hidden",currentStep!==2)}
 function validateStep(){const fields=[...steps[currentStep].querySelectorAll("input,select,textarea")];for(const field of fields){if(!field.checkValidity()){field.reportValidity();return false}}return true}
 $("nextStep").addEventListener("click",()=>{if(validateStep()&&currentStep<2){currentStep++;showStep();$("recrutamento").scrollIntoView({behavior:"smooth",block:"start"})}});
 $("prevStep").addEventListener("click",()=>{if(currentStep>0){currentStep--;showStep()}});
 applyForm.addEventListener("submit",async e=>{e.preventDefault();if(!validateStep())return;const raw=Object.fromEntries(new FormData(applyForm).entries());const payload={nick:raw.nick.trim(),id_jogo:raw.id_jogo.trim(),idade:Number(raw.idade),contato:raw.contato.trim()||null,funcao:raw.funcao,sobre:raw.sobre.trim(),cidade:raw.cidade.trim()||null,nivel_conta:raw.nivel_conta?Number(raw.nivel_conta):null,patente:raw.patente||null,atividade:raw.atividade||null,disponibilidade:raw.disponibilidade||null,guerras:raw.guerras||null,status:"Pendente"};const msg=$("formMsg"),submit=$("submitApply");submit.disabled=true;msg.textContent="Enviando sua inscrição...";const {error}=await client.from("inscricoes_cd").insert(payload);submit.disabled=false;if(error){msg.textContent="Não foi possível enviar. Confira sua conexão e tente novamente.";console.error(error);return}msg.textContent="Inscrição enviada! A equipe da CHERRY DOLLZ vai analisar seus dados.";applyForm.reset();currentStep=0;showStep();});
 showStep();
 Promise.all([loadMembers(),loadLines(),loadResults()]);
})();