type Metric = { key:string; label:string; type:'currency'|'count'|'ratio'; value:number; unit?:string };

export default function ProfileMetrics({metrics}:{metrics:Metric[]}) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map(m=>(
        <div key={m.key} className="card p-5" data-testid={`metric-${m.key}`}>
          <div className="poster-num-lg nowrap">
            {m.type==='currency' ? `$${m.value.toLocaleString()}` :
             m.type==='ratio' ? `${m.value.toFixed(1)}%` : m.value.toLocaleString()}
            {m.unit ? ` ${m.unit}` : ''}
          </div>
          <div className="uppercase text-xs opacity-80 mt-1">{m.label}</div>
        </div>
      ))}
    </div>
  );
}