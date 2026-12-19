/* Globe: Globe.gl, local textures, Singapore hub arcs, clustering, controls.
   Falls back gracefully when WebGL or the library is unavailable. */
(function () {
  "use strict";
  var globe = null, data = null, mode = "individual", autoRotate = true, focusedId = null;

  function el(id) { return document.getElementById(id); }
  function isWebGL() {
    try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); }
    catch (e) { return false; }
  }

  function countryCentroids() {
    var map = {}, out = [];
    data.institutions.forEach(function (i) {
      if (!map[i.country]) map[i.country] = { country: i.country, flag: i.flag, lat: 0, lng: 0, n: 0, type: "cluster" };
      map[i.country].lat += i.lat; map[i.country].lng += i.lng; map[i.country].n++;
    });
    Object.keys(map).forEach(function (k) { var c = map[k]; c.lat /= c.n; c.lng /= c.n; out.push(c); });
    return out;
  }

  function pointsForMode() {
    if (mode === "cluster") return countryCentroids();
    return data.institutions.map(function (i) { return Object.assign({}, i); });
  }

  function applyPoints() {
    if (!globe) return;
    var pts = pointsForMode();
    globe.pointsData(pts)
      .pointLat(function (d) { return d.lat; })
      .pointLng(function (d) { return d.lng; })
      .pointAltitude(0.012)
      .pointRadius(0.55)
      .pointColor(function (d) { return d.type === "library" ? "#8ecae6" : "#c9a24a"; });
    globe.htmlElementsData(pts)
      .htmlLat(function (d) { return d.lat; })
      .htmlLng(function (d) { return d.lng; })
      .htmlAltitude(0.015)
      .htmlElement(function (d) {
        var wrap = document.createElement("div");
        wrap.className = "glabel-wrap";
        var label = document.createElement("span");
        label.className = "glabel-text";
        label.textContent = d.type === "cluster" ? d.flag + " " + d.country + " · " + d.n : d.flag + " " + (d.short || d.name);
        var div = document.createElement("div");
        div.className = "gmarker" + (d.type === "library" ? " library" : (d.type === "government" ? " government" : (d.type === "community" ? " community" : ""))) + (focusedId === d.id ? " active" : "");
        div.textContent = d.type === "cluster" ? "🎓" : (d.type === "library" ? "📚" : (d.type === "government" ? "🏛️" : (d.type === "community" ? "🤝" : "🎓")));
        div.title = d.type === "cluster" ? d.flag + " " + d.country + " · " + d.n + " institutions" : d.flag + " " + d.name;
        div.setAttribute("role", "button");
        div.setAttribute("tabindex", "0");
        div.setAttribute("aria-label", div.title);
        var go = function () {
          if (d.type === "cluster") { focusCountry(d.country); return; }
          if (window.selectInstitution) window.selectInstitution(d.id, false);
          focusPoint(d.lat, d.lng);
        };
        div.addEventListener("click", go);
        div.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
        div.addEventListener("mouseenter", function (e) { showTip(d, e); });
        div.addEventListener("mouseleave", hideTip);
        wrap.appendChild(div); wrap.appendChild(label);
        return wrap;
      });
  }

  function showTip(d, e) {
    var tip = el("globe-tip"); if (!tip) return;
    var label = d.type === "cluster"
      ? "<b>" + d.flag + " " + d.country + "</b><br>" + d.n + " institutions · click to zoom in"
      : "<b>" + d.flag + " " + d.name + "</b><br>" + d.city + ", " + d.country + " · " + d.continent;
    tip.innerHTML = label; tip.style.display = "block";
    var card = el("globe-card").getBoundingClientRect();
    var x = (e.clientX - card.left) + 14, y = (e.clientY - card.top) + 14;
    tip.style.left = Math.min(x, card.width - 270) + "px"; tip.style.top = Math.min(y, card.height - 70) + "px";
  }
  function hideTip() { var tip = el("globe-tip"); if (tip) tip.style.display = "none"; }

  function focusPoint(lat, lng) {
    if (!globe) return;
    globe.pointOfView({ lat: lat, lng: lng, altitude: 1.55 }, 1200);
  }
  function focusCountry(country) {
    var items = data.institutions.filter(function (i) { return i.country === country; });
    if (!items.length) return;
    var lat = items.reduce(function (s, i) { return s + i.lat; }, 0) / items.length;
    var lng = items.reduce(function (s, i) { return s + i.lng; }, 0) / items.length;
    focusPoint(lat, lng);
  }

  function checkClusterMode() {
    if (!globe) return;
    var alt = 2.5;
    try { alt = globe.pointOfView().altitude || alt; } catch (e) {}
    var next = alt > 2.05 ? "cluster" : "individual";
    if (next !== mode) { mode = next; applyPoints(); }
  }

  function init(d) {
    data = d;
    var card = el("globe-card");
    if (!window.Globe || !isWebGL()) {
      var fb = el("globe-fallback"); if (fb) fb.style.display = "grid";
      var hint = el("globe-hint"); if (hint) hint.textContent = "Interactive globe needs WebGL. The directory on the right lists every institution.";
      return;
    }
    var hub = data.hub;
    function fitSize() {
      var c = el("globe-card");
      if (c && globe) globe.width(c.clientWidth).height(Math.max(560, c.clientHeight));
    }
    globe = Globe()(el("globe"))
      .globeImageUrl("assets/textures/earth-blue-marble.jpg")
      .bumpImageUrl("assets/textures/earth-topology.png")
      .backgroundImageUrl("assets/textures/night-sky.png")
      .showAtmosphere(true)
      .atmosphereColor("#5b8cff")
      .atmosphereAltitude(0.22)
      .width(card.clientWidth).height(Math.max(560, card.clientHeight))
      .arcsData(data.institutions.map(function (i) {
        return { startLat: hub.lat, startLng: hub.lng, endLat: i.lat, endLng: i.lng };
      }))
      .arcColor(function () { return ["rgba(201,162,74,0.95)", "rgba(233,217,166,0.55)"]; })
      .arcAltitude(function (d) {
        var dist = Math.abs(d.endLng - hub.lng);
        return 0.12 + Math.min(dist, 180) / 180 * 0.45;
      })
      .arcStroke(0.7)
      .arcDashLength(0.55).arcDashGap(0.25).arcDashAnimateTime(3200)
      .ringsData([{ lat: hub.lat, lng: hub.lng }].concat(data.institutions.map(function (i) { return { lat: i.lat, lng: i.lng }; })))
      .ringColor(function () { return "rgba(201,162,74,0.9)"; })
      .ringMaxRadius(2.2).ringPropagationSpeed(1.4).ringRepeatPeriod(1800)
      .onPointClick(function (p) {
        if (p.type === "cluster") { focusCountry(p.country); return; }
        if (window.selectInstitution) window.selectInstitution(p.id, false);
        focusPoint(p.lat, p.lng);
      });
    globe.pointOfView({ lat: 20, lng: 108, altitude: 2.7 }, 0);
    globe.controls().autoRotate = true;
    globe.controls().autoRotateSpeed = 0.55;
    globe.controls().enableDamping = true;
    globe.controls().minDistance = 180;
    globe.controls().maxDistance = 620;
    applyPoints();
    setInterval(checkClusterMode, 600);
    window.addEventListener("resize", function () { fitSize(); });
    setTimeout(fitSize, 600);
    // Controls
    var pauseBtn = el("globe-pause");
    if (pauseBtn) pauseBtn.addEventListener("click", function () {
      autoRotate = !autoRotate;
      globe.controls().autoRotate = autoRotate;
      pauseBtn.textContent = autoRotate ? "⏸ Pause rotation" : "▶ Resume rotation";
      pauseBtn.setAttribute("aria-pressed", String(!autoRotate));
    });
    var resetBtn = el("globe-reset");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      globe.pointOfView({ lat: 20, lng: 108, altitude: 2.7 }, 1200);
    });
    var fsBtn = el("globe-fullscreen");
    if (fsBtn) fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (card.requestFullscreen) card.requestFullscreen();
    });
    var cardEl = el("globe-card");
    if (cardEl) cardEl.addEventListener("keydown", function (e) {
      var pov = globe.pointOfView(); var step = e.shiftKey ? 25 : 10;
      if (e.key === "ArrowLeft") { globe.pointOfView({ lat: pov.lat, lng: pov.lng - step, altitude: pov.altitude }, 300); e.preventDefault(); }
      else if (e.key === "ArrowRight") { globe.pointOfView({ lat: pov.lat, lng: pov.lng + step, altitude: pov.altitude }, 300); e.preventDefault(); }
      else if (e.key === "ArrowUp") { globe.pointOfView({ lat: Math.min(85, pov.lat + step), lng: pov.lng, altitude: pov.altitude }, 300); e.preventDefault(); }
      else if (e.key === "ArrowDown") { globe.pointOfView({ lat: Math.max(-85, pov.lat - step), lng: pov.lng, altitude: pov.altitude }, 300); e.preventDefault(); }
      else if (e.key === "+" || e.key === "=") { globe.pointOfView({ lat: pov.lat, lng: pov.lng, altitude: Math.max(1.1, pov.altitude - 0.3) }, 300); e.preventDefault(); }
      else if (e.key === "-" || e.key === "_") { globe.pointOfView({ lat: pov.lat, lng: pov.lng, altitude: Math.min(3.2, pov.altitude + 0.3) }, 300); e.preventDefault(); }
    });
    document.addEventListener("fullscreenchange", function () {
      setTimeout(function () { var c = el("globe-card"); if (globe) globe.width(c.clientWidth).height(c.clientHeight || 560); }, 150);
    });
  }

  window.GlobeApp = {
    init: init,
    focus: function (inst, flyTo) {
      focusedId = inst.id;
      if (globe) { applyPoints(); if (flyTo !== false) focusPoint(inst.lat, inst.lng); }
    }
  };
})();
