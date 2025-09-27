export type ExternalMetric = { key:string; label:string; value:number; type:'currency'|'count'|'ratio'; unit?:string };

export async function fetchMetrics(userId:string):Promise<ExternalMetric[]>{
  // TODO: replace with real API. Return mocked data for now.
  return [
    {key:'appointments_spotio',label:'Appointments (Spotio)',type:'count',value:64},
    {key:'revenue_spotio',label:'Revenue (Spotio)',type:'currency',value:127500},
    {key:'close_rate_spotio',label:'Close Rate (Spotio)',type:'ratio',value:22.8}
  ];
}