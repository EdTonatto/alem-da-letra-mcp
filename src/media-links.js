// Strict canonicalization of an explicitly supplied reference; no network lookups.
export function canonicalYoutube(value){
 if(typeof value!=="string"||value.length>2048)return null;
 try{
  const u=new URL(value.trim());if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
  let id="";
  if(u.hostname==="youtu.be")id=u.pathname.replace(/^\/+|\/+$/g,"");
  else if(["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com"].includes(u.hostname)){
   if(u.pathname==="/watch"){const values=u.searchParams.getAll("v");if(values.length===1)id=values[0]}
   else if(u.pathname.startsWith("/shorts/"))id=u.pathname.slice(8).replace(/^\/+|\/+$/g,"");
  }
  return /^[a-zA-Z0-9_-]{11}$/.test(id)?"https://www.youtube.com/watch?v="+id:null;
 }catch{return null}
}
