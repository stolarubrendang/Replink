export default function LeaderboardSplit({
  veterans, rookies
}:{veterans:{rank:number;name:string;org:string;revenue:number}[];
  rookies:{rank:number;name:string;org:string;revenue:number}[]}) {
  const Row = (r:any)=>(
    <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-white/5" data-testid={`leaderboard-row-${r.name.replace(/\s+/g, '-').toLowerCase()}`}>
      <span className="text-xs uppercase opacity-70 mr-3">#{r.rank}</span>
      <div className="flex-1">
        <div className="text-sm">{r.name} <span className="opacity-60">• {r.org}</span></div>
      </div>
      <div className="poster-num-lg">${(r.revenue/1000).toFixed(0)}K</div>
    </div>);
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card p-4" data-testid="veterans-leaderboard">
        <div className="poster-head-xl mb-3">Veterans</div>
        <div className="overflow-x-auto whitespace-nowrap">
          <div className="inline-grid grid-flow-col auto-cols-[minmax(260px,1fr)] gap-4">
            {veterans.map((r)=> <Row key={'v'+r.rank} {...r}/>)}
          </div>
        </div>
      </div>
      <div className="card p-4" data-testid="rookies-leaderboard">
        <div className="poster-head-xl mb-3">Rookies</div>
        <div className="overflow-x-auto whitespace-nowrap">
          <div className="inline-grid grid-flow-col auto-cols-[minmax(260px,1fr)] gap-4">
            {rookies.map((r)=> <Row key={'r'+r.rank} {...r}/>)}
          </div>
        </div>
      </div>
    </div>
  );
}