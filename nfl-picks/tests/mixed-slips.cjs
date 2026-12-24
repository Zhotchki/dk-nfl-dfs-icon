const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8'),script=html.split('<script>')[1].split('</script>')[0];new vm.Script(script);
const names=['num','fraction','prob','comparePicks','kickoff','gameNotStarted','present','slipPlayerKey','slipGameKey','slipPropKey','slipRankingMode','slipPickRank','compareSlipPicks','slateTeam','slipScheduleGame','matchesSlipSlate','slipSlateLabel','slipPool','isTDUnder','isSlipTD','buildSlipCombinations','buildDiverseSlipBatch'];
const controls={slipType:{value:'all'},boardPlatform:{value:'Sleeper'},slipRanking:{value:'balanced'},slipMin:{value:'0'},slipSlate:{value:'sunday'}};
const data={picks:[],schedule:[]};
const ctx=vm.createContext({console,DATA:data,$:id=>controls[id],selectedSlipPositions:()=>['QB','RB','WR','TE'],slipPositionsLabel:()=> 'All positions',hiddenPicks:new Set(),availablePicks:()=>data.picks});
for(const name of names){const a=script.indexOf('function '+name+'(');assert(a>=0,name);let b=script.indexOf(name==='buildSlipCombinations'?'\nfunction money(':'\nfunction ',a+1);if(b<0)b=script.length;vm.runInContext(script.slice(a,b),ctx)}
function check(slips,mixed,different=false){const usage=new Map();for(const s of slips){assert.equal(new Set(s.picks.map(ctx.slipPlayerKey)).size,s.size);assert(new Set(s.picks.map(p=>p.Team)).size>=2);assert(s.picks.every(p=>!ctx.isTDUnder(p)));if(mixed)assert(s.picks.filter(ctx.isSlipTD).length<=Math.floor(s.size/2));if(different)assert.equal(new Set(s.picks.map(ctx.slipGameKey)).size,s.size);const probability=s.picks.reduce((a,p)=>a*ctx.prob(p),1);assert(Math.abs(s.probability-probability)<1e-10);for(const p of s.picks){const k=ctx.slipPropKey(p);usage.set(k,(usage.get(k)||0)+1);assert(usage.get(k)<=2)}}}
// TDs deliberately outrank every non-TD alternative, including two TD markets per player.
const synthetic=[];for(let i=0;i<24;i++)for(const [Market,Probability,Multiplier] of [['Scoring TDs',.95,8],['Pass TDs',.94,7],['Receiving Yards',.55,1.2],['Receptions',.54,1.2]])synthetic.push({Player:'Player '+i,Team:'T'+i,Opponent:'O'+i,Market,Probability,Multiplier,Platform:'Sleeper',Line:.5,'Model Side':'Higher'});
synthetic.push({...synthetic[0],Player:'Forbidden under',Market:'Scoring TDs','Model Side':'Lower',Probability:.99,Multiplier:100});
for(const mode of ['probability','balanced','value']){controls.slipRanking.value=mode;const result=ctx.buildDiverseSlipBatch(synthetic,[8],5,false);assert.equal(result.slips.length,5);check(result.slips,true)}
controls.slipRanking.value='balanced';let r=ctx.buildDiverseSlipBatch(synthetic,[4,6,8],5,true);assert.equal(r.slips.length,15);check(r.slips,true,true);console.log('dominant TD mixed sizes/exposure/game constraints passed');
controls.slipType.value='scoringTD';r=ctx.buildDiverseSlipBatch(synthetic.filter(p=>p.Market==='Scoring TDs'),[4,6,8],2,false);assert(r.slips.length);check(r.slips,false);assert(r.slips.every(s=>s.picks.every(ctx.isSlipTD)));console.log('TD-only passed');
controls.slipType.value='all';r=ctx.buildDiverseSlipBatch(synthetic.filter(ctx.isSlipTD),[8],5,false);assert.equal(r.slips.length,0);assert(r.notes[0].includes('mixed-prop'));console.log('no silent TD-only fallback passed');
r=ctx.buildDiverseSlipBatch(synthetic.filter(p=>!ctx.isSlipTD(p)),[8],5,false);assert(r.slips.length);check(r.slips,true);console.log('non-TD-only pool passed');

controls.slipType.value='nonTD';
controls.slipSlate.value='all';
data.picks=synthetic.map(p=>({...p,Position:'WR'}));
for(const mode of ['probability','balanced','value']){
 controls.slipRanking.value=mode;
 const pool=ctx.slipPool();
 assert(pool.length && pool.every(p=>!ctx.isSlipTD(p)));
 const batch=ctx.buildDiverseSlipBatch(pool,[4,6,8],1,false);
 assert.equal(batch.slips.length,3);
 check(batch.slips,true);
 assert(batch.slips.every(s=>s.picks.every(p=>!ctx.isSlipTD(p))));
}
data.picks=data.picks.filter(ctx.isSlipTD);
assert.equal(ctx.slipPool().length,0);
console.log('Non-TD only passed');
