export const meetingEnabled = true;
export const repositoryLink = '<a href="https://github.com/QuadraturDKreis/toolkit-digital-estrategia-publica" target="_blank" rel="noopener noreferrer">Ver repositório no GitHub</a>';
export const groups = ['Direção estratégica','Implementação','Governança e riscos'];
export const cards = [
 ['Propósito e visão','Defina por que adotar IA e que futuro a organização quer construir.','Compass'],
 ['Futuros','Explore cenários desejáveis e identifique sinais de mudança.','Telescope'],
 ['OKRs estratégicos','Conecte objetivos a resultados-chave que possam ser medidos.','Target'],
 ['Projeto estratégico','Transforme os OKRs em projetos com entregas e responsáveis.','FolderKanban'],
 ['Modelo de execução','Escolha como organizar equipes e capacidades para executar a estratégia.','Network'],
 ['Ciclo de vida','Estruture o percurso das soluções de IA, da admissão ao encerramento.','Workflow'],
 ['Governança','Defina quem decide, quem acompanha e quando revisar a estratégia.','Landmark'],
 ['Matriz de riscos','Estabeleça critérios e mapeie os riscos associados à inteligência artificial.','Grid2X2'],
 ['Gerenciamento de riscos','Avalie cada evento e planeje ações de prevenção e mitigação.','ShieldCheck']
];
export function esc(v=''){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export const icon=(name,size=20)=>'<svg class="icon" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><use href="/ui/icons.svg#'+name+'"></use></svg>';
export const pad=n=>String(n).padStart(2,'0');
export const stageHref=(stageId,tab='sobre',recordId='',fieldKey='',rowId='')=>'#etapa/'+[stageId,tab,recordId,fieldKey,rowId].map(x=>encodeURIComponent(x||'')).join('/').replace(/\/+$/,'');
export const statusLabel={empty:'A iniciar',partial:'Em andamento',completed:'Concluído'};
export const issueHref=i=>stageHref(i.stageId,'preencher',i.recordId,i.fieldKey,i.rowId);
export async function copyText(value){
 try {await navigator.clipboard.writeText(value);return true;}catch{
 const field=document.createElement('textarea');field.value=value;field.style.cssText='position:fixed;left:-10000px;top:0';document.body.append(field);field.select();const copied=document.execCommand('copy');field.remove();return copied;
 }
}
