const MOCK_TASKS = [

{ id:'101', client:'محمد الشناوي', location:'المعادي - شارع 9', status:'completed', price:'450 ج.م' },
{ id:'102', client:'ليلى أحمد', location:'التجمع الخامس', status:'active', price:'---' },
{ id:'103', client:'مجمع ريفيرا', location:'الشيخ زايد', status:'pending', price:'---' },
{ id:'104', client:'كافيه هاب', location:'وسط البلد', status:'completed', price:'300 ج.م' }

];

let myChart=null;

function init(){
// Demo KPI values (static mock data, not real metrics)
[['stat-customers','12'],['stat-techs','5'],['stat-requests','24'],['stat-revenue','2']].forEach(([id,v])=>{const e=document.getElementById(id);if(e)e.textContent=v;});
renderCharts();
renderTasks(MOCK_TASKS);
handleTheme();
setupNotifications();
}

function renderCharts(){

const ctx=document.getElementById('mainDashboardChart');
if(!ctx)return;

if(myChart)myChart.destroy();

myChart=new Chart(ctx.getContext('2d'),{

type:'line',

data:{
labels:['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس'],
datasets:[{
data:[4,7,5,8,6,9],
borderColor:'#2563eb',
backgroundColor:'rgba(37,99,235,0.1)',
fill:true,
tension:0.4
}]
},

options:{responsive:true,maintainAspectRatio:false}

});

}

function renderTasks(tasks){

const container=document.getElementById('tasks-container');
if(!container)return;

container.innerHTML=tasks.map(task=>`

<tr class="hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-all">

<td class="p-5 text-primary-600">#${task.id}</td>

<td class="p-5">${task.client}</td>

<td class="p-5 text-gray-400 text-xs">${task.location}</td>

<td class="p-5">${task.price}</td>

<td class="p-5">

<span class="px-3 py-1 rounded-lg text-[9px] font-black ${

task.status==='completed'?'bg-emerald-50 text-emerald-600':

task.status==='active'?'bg-blue-50 text-blue-600':

'bg-amber-50 text-amber-600'

}">

${task.status==='completed'?'مكتمل':task.status==='active'?'قيد التنفيذ':'انتظار'}

</span>

</td>

</tr>

`).join('');

}

function handleTheme(){

const toggleBtn=document.getElementById('theme-toggle');
const icon=document.getElementById('theme-icon');

const updateIcon=()=>{
const isDark=document.documentElement.classList.contains('dark');
if(icon)icon.innerText=isDark?'☀️':'🌙';
localStorage.setItem('theme',isDark?'dark':'light');
};

if(toggleBtn){
toggleBtn.onclick=()=>{
document.documentElement.classList.toggle('dark');
updateIcon();
renderCharts();
};
}

updateIcon();

}

function setupNotifications(){

const btn=document.getElementById('notif-btn');
const panel=document.getElementById('notif-panel');
const close=document.getElementById('close-notif');

if(btn&&panel){

btn.onclick=(e)=>{
e.stopPropagation();
panel.classList.toggle('-translate-x-[150%]');
panel.classList.toggle('translate-x-0');
};

document.body.onclick=()=>panel.classList.add('-translate-x-[150%]');

panel.onclick=(e)=>e.stopPropagation();

}

if(close&&panel){
close.onclick=()=>panel.classList.add('-translate-x-[150%]');
}

}

window.onload=init;