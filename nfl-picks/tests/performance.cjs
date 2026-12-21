const fs=require('fs'),vm=require('vm'),assert=require('assert'),src=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0];
new vm.Script(src);
const store={},view={},t=Date.now(),p={Player:'Example',Team:'KC',Opponent:'NE',Position:'TE',Market:'Receptions',Probability:.6,Line:3.5,'Model Side':'Higher','Player ID':'A'};
const ctx=vm.createContext({DATA:{season:2026,week:15,selectedPlatform:'Sleeper',projections:[p],backtest:{weeks:[{period:'2026 W15',groups:[],counts:{4:2,6:1,8:0},offers:12,graded:0}],status:{at:t,eligible:12,board:'ok'}}},GENERATED_SLIPS:[{picks:[p],ranking:'balanced',probability:.6}],localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},slipScheduleGame:()=>({KickoffUTC:new Date(t+3600000).toISOString()}),slateTeam:x=>x,num:Number,prob:p=>p.Probability,$:id=>id==='slipStake'?{value:5}:view,esc:String,money:String,slipRankingLabel:String,present:v=>v!=null,percent:v=>v*100+'%',assert});
vm.runInContext(src.slice(src.indexOf('const JOURNAL='),src.indexOf('function render()'))+`
saveGenerated();saveGenerated();assert.equal(savedTests.length,1);
saveQuote({...GENERATED_SLIPS[0],quote:3});assert.equal(savedTests[0].quote,3);
renderPerformance();assert($('performanceList').innerHTML.includes('4 legs: 2/20'));
savedTests[0].legs[0].grade='HIT';assert(journalHTML().includes('200%'));
savedTests[0].legs[0].grade='PUSH';assert(journalHTML().includes('no settled pregame quotes'));
`,ctx); console.log('PASS: local slip deduplication, pregame quote, performance display, win ROI and push exclusion');
