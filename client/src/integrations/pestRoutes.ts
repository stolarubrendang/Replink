export type ExternalMetric = { key:string; label:string; value:number; type:'currency'|'count'|'ratio'; unit?:string };

export async function fetchMetrics(userId:string):Promise<ExternalMetric[]>{
  // TODO: replace with real API. Return mocked data for now.
  return [
    {key:'services_pest',label:'Services Completed (PestRoutes)',type:'count',value:89},
    {key:'recurring_pest',label:'Recurring Revenue (PestRoutes)',type:'currency',value:45200},
    {key:'retention_pest',label:'Customer Retention (PestRoutes)',type:'ratio',value:94.2}
  ];
}