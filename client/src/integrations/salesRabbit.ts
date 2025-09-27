export type ExternalMetric = { key:string; label:string; value:number; type:'currency'|'count'|'ratio'; unit?:string };

export async function fetchMetrics(userId:string):Promise<ExternalMetric[]>{
  // TODO: replace with real API. Return mocked data for now.
  return [
    {key:'installs_sr',label:'Installs (SalesRabbit)',type:'count',value:28},
    {key:'leads_sr',label:'Leads Generated (SalesRabbit)',type:'count',value:156},
    {key:'conversion_sr',label:'Conversion Rate (SalesRabbit)',type:'ratio',value:18.5}
  ];
}