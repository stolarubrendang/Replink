export async function fetchAllExternal(userId:string){
  const [sr, sp, pr] = await Promise.all([
    import('./salesRabbit').then(m=>m.fetchMetrics(userId)),
    import('./spotio').then(m=>m.fetchMetrics(userId)),
    import('./pestRoutes').then(m=>m.fetchMetrics(userId)),
  ]);
  return [...sr,...sp,...pr];
}