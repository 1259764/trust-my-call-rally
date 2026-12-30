const name='tmc-104-'+self.registration.scope
const root=self.registration.scope
const page=new URL('index.html',root).href
const image=new URL('stages-103.png',root).href
async function valid(r,key){
 if(!r.ok||r.redirected)return false
 if(key===image)return r.headers.get('content-type')?.includes('image/png')
 return (await r.clone().text()).includes('id="simSource"')
}
async function refresh(key){
 const r=await fetch(key,{cache:'no-cache'})
 if(!await valid(r,key))throw Error('Unavailable')
 const store=await caches.open(name)
 await store.put(key,r.clone())
 return r
}
self.addEventListener('install',event=>event.waitUntil(Promise.all([refresh(page),refresh(image)]).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET')return
 const u=new URL(request.url);u.search='';u.hash=''
 if(![root,page,image].includes(u.href))return
 const key=u.href===image?image:page
 const update=refresh(key)
 event.waitUntil(update.then(()=>{},()=>{}))
 event.respondWith((async()=>{
  let cached=await (await caches.open(name)).match(key)
  if(!cached)return update.catch(()=>fetch(request))
  if(key===image)return cached
  return Promise.race([update.catch(()=>cached),new Promise(resolve=>setTimeout(()=>resolve(cached),1800))])
 })())
})
