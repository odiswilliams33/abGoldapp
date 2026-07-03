const CACHE_NAME = "gold-calc-v5";
const ASSETS = ["./", "./index.html", "./manifest.json"];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(names){
      return Promise.all(
        names.filter(function(n){ return n !== CACHE_NAME; })
             .map(function(n){ return caches.delete(n); })
      );
    }).then(function(){ return self.clients.claim(); })
  );
});

// Network-first: always try to get the latest version when online (so updates show up
// immediately), and only fall back to the cached copy when there's no connection.
self.addEventListener("fetch", function(event){
  event.respondWith(
    fetch(event.request).then(function(resp){
      var respClone = resp.clone();
      caches.open(CACHE_NAME).then(function(cache){
        cache.put(event.request, respClone);
      });
      return resp;
    }).catch(function(){
      return caches.match(event.request).then(function(cached){
        return cached || caches.match("./index.html");
      });
    })
  );
});
