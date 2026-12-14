import createModule from '../engine/libredwg-web.mjs';
self.onmessage=async ({data:{bytes}})=>{
 try {
  const url=new URL('../engine/libredwg-web.wasm',import.meta.url);
  const response=await fetch(url); if(!response.ok)throw Error('Motor WASM não encontrado: '+response.status);
  const mod=await createModule({wasmBinary:new Uint8Array(await response.arrayBuffer()),locateFile:()=>url.href,print:s=>postMessage({log:s}),printErr:s=>postMessage({log:s})});
  if(!mod.FS||typeof mod.dwg_write_dxf!=='function')throw Error('Motor sem função de conversão.');
  let result;try{mod.FS.writeFile('/input.dwg',new Uint8Array(bytes));const err=mod.dwg_write_dxf('/input.dwg','/output.dxf');if(err!==0)throw Error('LibreDWG retornou código '+err+'; conversão não validada.');result=new Uint8Array(mod.FS.readFile('/output.dxf'));}finally{for(const f of ['/input.dwg','/output.dxf'])try{mod.FS.unlink(f)}catch{}}
  postMessage({ok:true,bytes:result.buffer},[result.buffer]);
 }catch(e){postMessage({error:e.message||String(e)})}
};
