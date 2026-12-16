const rounds=[
  {
    "title": "Two dashboards disagree",
    "story": "An image update began ten minutes ago. All six Pods are Running. Requests through the ingress fail.",
    "log": "GET /catalog   503\nPods   6 Running   0 Ready\nRestarts   0",
    "ask": "Which comparison narrows the search?",
    "choices": [
      [
        "Scale to twelve replicas.",
        "The same template creates six more unready Pods. Check endpoint readiness before adding capacity."
      ],
      [
        "Restart the ingress controller.",
        "The controller reloads the same empty upstream list. Look at the Service and its endpoints."
      ],
      [
        "Match Service selectors, EndpointSlice conditions and Pod events.",
        "The Service selects all six Pods. Each endpoint reports ready=false. Events show the same probe failure.",
        1
      ]
    ]
  },
  {
    "title": "A misleading green light",
    "story": "The app responds on its normal port. A release changed its readiness route. A canary with the previous image and unchanged probe passes. The previous image is schema compatible.",
    "log": "probe GET /ready       404\nnew GET /health/ready  200\nold GET /ready         200",
    "ask": "What is the safest next move here?",
    "choices": [
      [
        "Send traffic to every unready Pod.",
        "This also admits Pods with genuine failures. The incident lead restores the previous compatible version."
      ],
      [
        "Pause the rollout and gradually restore the verified previous version.",
        "The canary serves real requests. The team restores capacity in batches while watching errors.",
        1
      ],
      [
        "Increase the probe timeout.",
        "The fast 404 is a response, not a timeout. The team restores the previous release."
      ]
    ]
  },
  {
    "title": "One replica returns",
    "story": "A single ready endpoint receives the whole workload. Some requests now succeed.",
    "log": "Ready   1/6\nGET /catalog   200\np95 latency   4.8 s (usual 180 ms)",
    "ask": "When can you declare recovery?",
    "choices": [
      [
        "Verify normal capacity, latency and external requests across replicas.",
        "All six endpoints are ready. External catalog requests succeed under normal traffic and p95 returns to 180 ms.",
        1
      ],
      [
        "As soon as one request succeeds.",
        "One success hides the overload on the only ready Pod."
      ],
      [
        "When the deployment reports six Running Pods.",
        "That was true at the start of the outage."
      ]
    ]
  }
];
const stage=document.getElementById('stage');
let historyLog=[];
function render(focus=true){
 const i=historyLog.length,done=i===3,r=rounds[i],last=historyLog[i-1];
 const verdict=last?'<p class="result">'+last[1]+'</p>':'';
 const header='<div class="bar"><b>'+(done?'Review':'INCIDENT  /  KUBERNETES')+'</b><span>'+(done?'Complete':'Decision '+(i+1)+' of 3')+'</span></div>';
 let content;
 if(done){
 const score=historyLog.filter(c=>c[2]).length;
 content='<h3>Incident debrief</h3>'+verdict+'<p>'+score+' of 3 preferred decisions. Running describes a Pod phase. This ingress used readiness to choose upstreams. A route mismatch removed every backend.</p><details><summary>Review your calls</summary>'+historyLog.map((x,j)=>'<p><strong>'+(j+1)+'. '+x[0]+'</strong><br>'+x[1]+'</p>').join('')+'</details><p>Take this to your next review. Which rollout check would catch a mismatch between the application and its probe?</p><p><a href="#walkthrough">Read the technical walkthrough</a></p><a class="btn" data-kit="kubernetes-503-debrief" href="https://1222537551465.gumroad.com/l/on-call-sre-drills">View all three team drills · $29</a><button class="outline" type="button" id="again">Try another approach</button>';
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
