// The Astro output stores chunks as .bin so hosts won't decode them twice.
export async function packed(path){
 const response=await fetch(path+'.bin')
 if(!response.ok)throw Error(path)
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).json()
}
