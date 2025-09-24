self.addEventListener("install", e =>{
    e.waitUntil(
      caches.open("ToDo-cache").then(catche =>{
        return catche.addAll([
          "/",
          "/static/style.css",
          "/static/script.js",
          "/static/icons/list_13769824.png"
        ])
      })
    )
  })
self.addEventListener("fetch ", (e) =>{
    e.respondwith (
      caches.match(e.request).then(response => response || fetch(e.request))
    )
  })