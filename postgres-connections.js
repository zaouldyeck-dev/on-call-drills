const rounds=[
  {
    "title": "The database is quiet",
    "story": "The API reports connection errors. An existing monitoring connection still works.",
    "log": "CPU   19%\nremaining connection slots are reserved\nAPI replicas   8 → 16",
    "ask": "What evidence would you collect?",
    "choices": [
      [
        "Group sessions by application and state, then compare pool budgets.",
        "Most sessions belong to the API. Each replica keeps its own pool, including during rollout.",
        1
      ],
      [
        "Increase the CPU limit.",
        "CPU stays low and new sessions are still refused. The team checks session counts."
      ],
      [
        "Add API replicas.",
        "New pools compete for the same limited slots. The rollout is paused."
      ]
    ]
  },
  {
    "title": "A multiplication problem",
    "story": "Operations budgets 160 connections for this API after reserves and other workloads. Eight old and eight new replicas each allow 15 connections. Old replicas are safe to drain.",
    "log": "API sessions   158 idle + 2 active\n16 pools × 15 = 240 possible",
    "ask": "What lowers demand predictably?",
    "choices": [
      [
        "Restart the database immediately.",
        "All clients reconnect together. The same pool configuration recreates the pressure."
      ],
      [
        "Raise each pool limit to 30.",
        "That doubles the theoretical demand. The team freezes the rollout."
      ],
      [
        "Stop the surge and drain old pools gradually while checking capacity.",
        "Old processes stop taking work, finish requests and close pools. Eight remaining pools can request at most 120 connections.",
        1
      ]
    ]
  },
  {
    "title": "Slots are available",
    "story": "New database sessions succeed. Some users still see timeouts from retries queued at the API.",
    "log": "API sessions   112 / 160\nlogin p95   6 s (usual 250 ms)",
    "ask": "Which signal closes the incident?",
    "choices": [
      [
        "An idle database session exists.",
        "An idle session can still occupy a slot. It says little about login latency."
      ],
      [
        "Test new logins and track pool waits, errors and headroom through a traffic peak.",
        "Login latency and errors return to baseline. Pool waits fall and connection headroom holds under load.",
        1
      ],
      [
        "CPU remains below 30%.",
        "CPU was low during the outage too."
      ]
    ]
  }
];
const stage=document.getElementById('stage');
let historyLog=[];
function render(focus=true){
 const i=historyLog.length,done=i===3,r=rounds[i],last=historyLog[i-1];
 const verdict=last?'<p class="result">'+last[1]+'</p>':'';
 const header='<div class="bar"><b>'+(done?'Review':'INCIDENT  /  POSTGRESQL')+'</b><span>'+(done?'Complete':'Decision '+(i+1)+' of 3')+'</span></div>';
 let content;
 if(done){
 const score=historyLog.filter(c=>c[2]).length;
 content='<h3>Incident debrief</h3>'+verdict+'<p>'+score+' of 3 preferred decisions. Pool limits apply per process. Count every pool that can overlap during deployment and leave room for maintenance and other clients.</p><details><summary>Review your calls</summary>'+historyLog.map((x,j)=>'<p><strong>'+(j+1)+'. '+x[0]+'</strong><br>'+x[1]+'</p>').join('')+'</details><p>Take this to your next review. How many simultaneous processes can your database budget support during a rollout?</p><p><a href="#walkthrough">Read the technical walkthrough</a></p><a class="btn" data-kit="postgres-connections-debrief" href="https://1222537551465.gumroad.com/l/on-call-sre-drills">View all three team drills · $29</a><button class="outline" type="button" id="again">Try another approach</button>';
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
