// Curated live deck: new + trending Solana pools from CoinGecko onchain data, filtered, cached ~60s.
// Verify endpoint paths and base URL against your plan's docs before launch.
const BASE=process.env.COINGECKO_BASE||'https://pro-api.coingecko.com/api/v3';
const G=[['#ff3d81','#ff9a5a'],['#b9a2ff','#6b4bd6'],['#ffb347','#ff5e62'],['#ff8fb8','#c2185b'],['#ff6f91','#845ec2']];
const F={minLiq:3000,minVol:500,minAgeH:0.5,maxAgeH:168,minTx:20,size:40};
export const dynamic='force-dynamic';
const KEY=process.env.COINGECKO_API_KEY||process.env.COINGECKO_KEY||process.env.CG_API_KEY||process.env.COINGECKO_API||'';
const get=async p=>{const r=await fetch(BASE+p,{headers:{'x-cg-pro-api-key':KEY},next:{revalidate:60}});if(!r.ok)throw new Error(p+' '+r.status);return (await r.json()).data||[]};
const fmt=x=>Number(x).toFixed(10).replace(/0+$/,'').replace(/\.$/,'');
export async function GET(){
 if(!KEY)return Response.json({tokens:[],error:'No key found. In Vercel add COINGECKO_API_KEY under Settings > Environment Variables, then redeploy.'},{status:500});
 try{
  const L=await Promise.all([1,2,3].flatMap(i=>['new_pools','trending_pools'].map(k=>get(`/onchain/networks/solana/${k}?page=${i}`).catch(e=>{if(i===1)throw e;return[]}))));const nw=[...L[0],...L[2],...L[4]],tr=[...L[1],...L[3],...L[5]];
  const mix=[];for(let i=0;i<Math.max(nw.length,tr.length);i++){if(tr[i])mix.push(tr[i]);if(nw[i])mix.push(nw[i])}
  const seen=new Set(),out=[];
  for(const d of mix){
   const a=d.attributes,id=d.relationships?.base_token?.data?.id||'';
   const s=(a.name||'').split(' / ')[0].trim().toUpperCase().slice(0,10);
   const liq=+a.reserve_in_usd,vol=+(a.volume_usd?.h24),age=(Date.now()-Date.parse(a.pool_created_at))/36e5;
   const tx=a.transactions?.h24||{},n=(tx.buys||0)+(tx.sells||0);
   if(!s||seen.has(s)||!(liq>=F.minLiq)||!(vol>=F.minVol)||!(age>=F.minAgeH&&age<=F.maxAgeH)||n<F.minTx)continue;
   seen.add(s);
   out.push({s,n:s,m:id.replace('solana_',''),pool:a.address,p:fmt(a.base_token_price_usd),ch:Math.round(+a.price_change_percentage?.h24||0),liq:Math.round(liq/1000),age:Math.max(1,Math.round(age)),buy:(tx.buys||0)/n,vol:Math.round(vol),fdv:Math.round(+a.fdv_usd||0),buys:tx.buys||0,sells:tx.sells||0,h:0,g:G[out.length%G.length]});
   if(out.length>=F.size)break;
  }
  return Response.json({tokens:out,seen:mix.length,at:Date.now()},{headers:{'Cache-Control':'s-maxage=60, stale-while-revalidate=120'}});
 }catch(e){return Response.json({tokens:[],error:String(e.message)},{status:502})}
}
