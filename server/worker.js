const media='https://saikrishna070304.github.io/e-commerce-store';
export default {
 async fetch(req,env) {
  const {pathname:path}=new URL(req.url);
  if(Object.hasOwn(driftMedia,path)){
    const bytes=Uint8Array.from(atob(driftMedia[path]),c=>c.charCodeAt(0));
    return new Response(bytes,{headers:{'Content-Type':path.endsWith('.png')?'image/png':path.endsWith('.woff2')?'font/woff2':path.endsWith('.svg')?'image/svg+xml':'image/webp','Cache-Control':'public,max-age=86400'}});
  }
  if(path.startsWith('/assets/')) return Response.redirect(media+path+'?v=6',302);
  if(path.startsWith("/api/")){
   const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"};
   if(path==="/api/catalog") headers["Access-Control-Allow-Origin"]="https://saikrishna070304.github.io";
   try{return Response.json(await api(req,env,new URL(req.url)),{headers})}
   catch(e){if(!(e instanceof ShopError)) console.error(e.message);return Response.json({error:e instanceof ShopError?e.message:"Store temporarily unavailable. Please try again."},{status:e instanceof ShopError?e.code:500,headers})}
  }
  const file=path==='/'?'/index.html':path;
  if(!Object.hasOwn(web,file)) return new Response('Missing',{status:404});
  const type=file.endsWith('.webmanifest')?'application/manifest+json':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html';
  return new Response(web[file],{headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache'}});
 }
};
