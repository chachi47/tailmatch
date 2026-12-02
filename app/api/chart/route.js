// Price history (pool) and holder info (token) for the card detail view. Field names: verify against your plan's docs.
const BASE=process.env.COINGECKO_BASE||'https://pro-api.coingecko.com/api/v3';
const KEY=process.env.COINGECKO_API_KEY||process.env.COINGECKO_KEY||process.env.CG_API_KEY||process.env.COINGECKO_API||'';
export const dynamic='force-dynamic';
const ok=s=>/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
const f=async p=>{const r=await fetch(BASE+p,{headers:{'x-cg-pro-api-key':KEY},next:{revalidate:120}});if(!r.ok)throw new Error(p+' '+r.status);return r.json()};
export async function GET(req){
 const q=new URL(req.url).searchParams,pool=q.get('pool')||'',mint=q.get('mint')||'',out={};
 if(ok(pool))try{const r=await f(`/onchain/networks/solana/pools/${pool}/ohlcv/hour?aggregate=1&limit=48`);out.c=(r.data?.attributes?.ohlcv_list||[]).map(x=>[x[0],+x[4]]).sort((a,b)=>a[0]-b[0])}catch(e){out.cErr=e.message}
 if(ok(mint))try{const a=(await f(`/onchain/networks/solana/tokens/${mint}/info`)).data?.attributes||{};out.info={holders:a.holders?.count,top10:a.holders?.distribution_percentage?.top_10,gt:a.gt_score,honeypot:a.is_honeypot}}catch(e){out.iErr=e.message}
 return Response.json(out,{headers:{'Cache-Control':'s-maxage=120'}});
}
