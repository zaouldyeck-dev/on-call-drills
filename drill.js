const rounds=[
{title:'The first alert',story:'Reports stopped at 02:14 UTC. The service can read old files but fails when creating new ones. The path is on a local ext4 volume.',log:'open /reports/tmp/921: ENOSPC\n/reports   100G   62G used   38G free',ask:'What do you check first?',choices:[
['Restart the report workers.', 'The same write fails after restart. You lost a minute while the queue grew. The on-call engineer checks inode usage.'],
['Check free inodes on /reports.', 'Good call. File creation needs a free inode as well as space for contents. You checked the exact mount that failed.',1],
['Look for a spike in CPU usage.', 'CPU usage is down because the workers are idle. A teammate checks the filesystem’s inode counts.']]},
{title:'Millions of tiny files',story:'The exporter now creates a checkpoint for every row. Completed jobs can regenerate their checkpoints. Active jobs still need theirs.',log:'$ df -i /reports\nInodes     IUsed    IFree    IUse%\n5000000    5000000      0     100%',ask:'Which response limits the damage?',choices:[
['Pause the exporter and test cleanup on verified completed jobs.', 'You check retention rules and remove a small, approved batch. Free inodes rise. No active jobs lose state.',1],
['Clear every checkpoint, including active jobs.', 'Three in-flight reports lose their resume state. The team stops the purge and identifies which jobs need reconciliation.'],
['Delete one large archived export.', 'Removing one file frees at most one inode here. The next checkpoint consumes it. Operations pauses the exporter and clears a verified batch.']]},
{title:'The alert clears',story:'A pilot worker has resumed with per-job checkpoints. Free inodes are rising, but support still has an open ticket. The oldest request is 26 minutes late.',log:'IFree              12,400\nworker health         200\noldest report age     26m',ask:'What would justify calling this recovered?',choices:[
['Wait for two green health checks.', 'The check only tests the process. A corrupt output file could still pass.'],
['Confirm the pending queue reached zero.', 'A queue can empty when work is picked up. A failed download could still leave a customer waiting.'],
['Create and download a report, check old jobs and watch inode use.', 'A synthetic report opens correctly, delayed jobs finish and inode headroom holds under normal load.',1]]}
];
const stage=document.getElementById('stage');
let historyLog=[];
function render(focus=true){
 const i=historyLog.length,done=i===3,r=rounds[i],last=historyLog[i-1];
 const verdict=last?'<p class="result">'+last[1]+'</p>':'';
 const header='<div class="bar"><b>'+(done?'Review':'INCIDENT  /  LINUX')+'</b><span>'+(done?'Complete':'Decision '+(i+1)+' of 3')+'</span></div>';
 let content;
 if(done){
 const score=historyLog.filter(c=>c[2]).length;
 content='<h3>Incident debrief</h3>'+verdict+'<p>'+score+' of 3 preferred decisions. In this incident the filesystem ran out of inodes. Pausing the writer buys time. A bounded cleanup and a successful customer download give you evidence of recovery.</p><details><summary>Review your calls</summary>'+historyLog.map((x,j)=>'<p><strong>'+(j+1)+'. '+x[0]+'</strong><br>'+x[1]+'</p>').join('')+'</details><p>Take this to your next review. Who owns temporary files, and what test proves cleanup keeps up?</p><p><a href="inodes.html">Read the Linux walkthrough</a> · <a href="free-drill.pdf">Get the free PDF</a></p><a class="btn" data-kit="debrief" href="https://1222537551465.gumroad.com/l/on-call-sre-drills">View all three team drills · $29</a><button class="outline" type="button" id="again">Try another approach</button>';
 }else{
 content='<h3>'+r.title+'</h3>'+verdict+'<p>'+r.story+'</p><pre>'+r.log+'</pre><strong>'+r.ask+'</strong>'+r.choices.map((c,j)=>'<button type="button" class="opt" data-i="'+j+'"><b>'+'ABC'[j]+'</b>'+c[0]+'</button>').join('');
 }
 stage.innerHTML=header+'<div class="panel">'+content+'</div>';
 if(focus){stage.focus({preventScroll:true});stage.scrollIntoView({block:'start'})}
}
stage.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.id==='again')historyLog=[];else historyLog.push(rounds[historyLog.length].choices[+b.dataset.i]);render()
});
render(false);
