/* Kokodak 3D hero — a striped chicken bucket piled with craggy drumsticks.
   three.min.js is loaded lazily and the scene starts after the page itself,
   so the page paints fast on a phone. One-direction slow spin, drag to turn,
   gentle bob. Falls back to the hero photo if WebGL is unavailable. */
(function () {
  "use strict";
  var canvas = document.getElementById("scene3d");
  var fallback = document.getElementById("heroFallback");
  var errNote = document.getElementById("webglError");

  function fail() {
    if (canvas) canvas.hidden = true;
    if (fallback) fallback.hidden = false;
    if (errNote) errNote.hidden = false;
  }
  if (!canvas) return;

  function start() {
    if (!window.THREE) { fail(); return; }
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { fail(); return; }

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    var scene = new THREE.Scene();

    try {
      if (THREE.PMREMGenerator && THREE.RoomEnvironment) {
        var pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
      }
    } catch (e) { /* lights alone still carry the scene */ }

    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
    camera.position.set(4.4, 3.1, 5.4);
    camera.lookAt(0, 1.25, 0);

    var key = new THREE.DirectionalLight(0xfff1dd, 2.4);
    key.position.set(4, 6.5, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -4; key.shadow.camera.right = 4;
    key.shadow.camera.top = 5; key.shadow.camera.bottom = -3;
    key.shadow.bias = -0.0004;
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
    fill.position.set(-5, 3, -2);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffb59e, 0.9);
    rim.position.set(-2, 4, -5);
    scene.add(rim);
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3a2413, 0.5));

    var world = new THREE.Group();
    scene.add(world);

    /* wooden board the bucket sits on */
    var board = new THREE.Mesh(
      new THREE.CylinderGeometry(2.75, 2.85, 0.16, 56),
      new THREE.MeshStandardMaterial({ color: 0x74512c, roughness: 0.82, metalness: 0 })
    );
    board.position.y = -0.08;
    board.receiveShadow = true;
    world.add(board);

    /* soft contact shadow catcher */
    var catcher = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.ShadowMaterial({ opacity: 0.16 })
    );
    catcher.rotation.x = -Math.PI / 2;
    catcher.position.y = -0.17;
    catcher.receiveShadow = true;
    world.add(catcher);

    /* bucket: lathe profile + painted stripes */
    function bucketTexture() {
      var c = document.createElement("canvas");
      c.width = 1024; c.height = 512;
      var g = c.getContext("2d");
      g.fillStyle = "#fdf6ea";
      g.fillRect(0, 0, 1024, 512);
      g.fillStyle = "#d92323";
      for (var x = 20; x < 1024; x += 128) g.fillRect(x, 0, 52, 512);
      g.fillStyle = "#17100b";
      g.fillRect(0, 26, 1024, 92);
      g.fillStyle = "#fdf6ea";
      g.font = "700 52px Archivo, sans-serif";
      g.textBaseline = "middle";
      for (var i = 0; i < 2; i++) g.fillText("KOKODAK 꼬꼬닥", 28 + i * 512, 74);
      g.fillStyle = "#17100b";
      g.fillRect(0, 452, 1024, 60);
      var tex = new THREE.CanvasTexture(c);
      if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    }

    var profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.98, 0.0),
      new THREE.Vector2(1.06, 0.06),
      new THREE.Vector2(1.18, 0.8),
      new THREE.Vector2(1.3, 1.55),
      new THREE.Vector2(1.38, 1.78),
      new THREE.Vector2(1.46, 1.86),
      new THREE.Vector2(1.47, 1.94),
      new THREE.Vector2(1.4, 1.97)
    ];
    var bucket = new THREE.Mesh(
      new THREE.LatheGeometry(profile, 56),
      new THREE.MeshStandardMaterial({ map: bucketTexture(), roughness: 0.42, metalness: 0.02 })
    );
    bucket.castShadow = true;
    bucket.receiveShadow = true;
    world.add(bucket);

    /* paper liner peeking over the rim */
    var liner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.3, 0.3, 40, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xf3e3c2, roughness: 0.9, side: THREE.DoubleSide })
    );
    liner.position.y = 1.95;
    world.add(liner);

    /* drumsticks: craggy tapered meat + bone */
    function craggyMeat(radius, glazeColor, roughness) {
      var geo = new THREE.SphereGeometry(radius, 26, 20);
      var pos = geo.attributes.position;
      var v = new THREE.Vector3();
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        var t = (v.y / radius + 1) / 2;
        var pinch = 1 - 0.34 * Math.pow(t, 2.2);
        v.x *= pinch; v.z *= pinch;
        v.y *= 1.22;
        var n = Math.sin(v.x * 21.3 + v.y * 13.7) * Math.cos(v.z * 17.9 - v.y * 9.1)
              + 0.6 * Math.sin(v.x * 41.0 - v.z * 33.0);
        var bump = 1 + n * 0.06;
        v.x *= bump; v.z *= bump;
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        color: glazeColor, roughness: roughness, metalness: 0.0
      }));
      mesh.castShadow = true;
      return mesh;
    }

    var boneMat = new THREE.MeshStandardMaterial({ color: 0xf1e6cf, roughness: 0.55 });
    function drumstick(glaze) {
      var grp = new THREE.Group();
      var meat = craggyMeat(0.52, glaze.color, glaze.rough);
      meat.position.y = 0.1;
      grp.add(meat);
      var bone = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.62, 12), boneMat);
      bone.position.y = 0.78;
      bone.castShadow = true;
      grp.add(bone);
      var knobA = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), boneMat);
      knobA.position.set(0.09, 1.1, 0);
      var knobB = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), boneMat);
      knobB.position.set(-0.09, 1.1, 0);
      knobA.castShadow = knobB.castShadow = true;
      grp.add(knobA); grp.add(knobB);
      return grp;
    }

    var golden = { color: 0x9c5410, rough: 0.58 };
    var yangnyeom = { color: 0x9e1b12, rough: 0.28 };
    var sticks = [
      { g: golden,    a: 0.2,  tilt: 0.5,  y: 1.62 },
      { g: yangnyeom, a: 1.45, tilt: 0.62, y: 1.7 },
      { g: golden,    a: 2.7,  tilt: 0.45, y: 1.58 },
      { g: yangnyeom, a: 3.9,  tilt: 0.58, y: 1.74 },
      { g: golden,    a: 5.15, tilt: 0.5,  y: 1.6 },
      { g: golden,    a: 5.9,  tilt: 0.18, y: 1.86 }
    ];
    sticks.forEach(function (s) {
      var d = drumstick(s.g);
      var r = s.tilt < 0.3 ? 0.15 : 0.62;
      d.position.set(Math.cos(s.a) * r, s.y, Math.sin(s.a) * r);
      d.rotation.set(Math.sin(s.a) * s.tilt, 0, -Math.cos(s.a) * s.tilt);
      d.rotation.y = s.a;
      world.add(d);
    });

    var loose1 = drumstick(golden);
    loose1.position.set(2.05, 0.28, 0.9);
    loose1.rotation.set(0, 0.7, Math.PI / 2.15);
    world.add(loose1);
    var loose2 = drumstick(yangnyeom);
    loose2.position.set(-2.0, 0.28, 1.15);
    loose2.rotation.set(0, -0.5, -Math.PI / 2.2);
    world.add(loose2);

    /* drifting sesame / crumb motes */
    function dotTexture() {
      var c = document.createElement("canvas");
      c.width = c.height = 64;
      var g = c.getContext("2d");
      var grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255,225,160,1)");
      grad.addColorStop(1, "rgba(255,225,160,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    }
    var moteCount = 90;
    var moteGeo = new THREE.BufferGeometry();
    var motePos = new Float32Array(moteCount * 3);
    var moteSeed = [];
    for (var m = 0; m < moteCount; m++) {
      motePos[m * 3] = (Math.random() - 0.5) * 8;
      motePos[m * 3 + 1] = Math.random() * 5 - 0.2;
      motePos[m * 3 + 2] = (Math.random() - 0.5) * 8;
      moteSeed.push(0.2 + Math.random() * 0.7);
    }
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    var motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({
      map: dotTexture(), size: 0.14, transparent: true, opacity: 0.75,
      depthWrite: false, color: 0xffd98c
    }));
    scene.add(motes);

    function resize() {
      var w = canvas.clientWidth || canvas.parentElement.clientWidth;
      var h = canvas.clientHeight || canvas.parentElement.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var dist = camera.aspect < 0.9 ? 8.6 : camera.aspect < 1.3 ? 7.4 : 6.6;
      camera.position.set(dist * 0.62, dist * 0.44, dist * 0.76);
      camera.lookAt(0, 1.25, 0);
      camera.updateProjectionMatrix();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas.parentElement);
    window.addEventListener("resize", resize);
    resize();

    /* drag to spin; steady one-direction auto-spin */
    var spin = 0, velocity = 0, dragging = false, lastX = 0;
    var AUTO = reduced ? 0.02 : 0.16;
    canvas.addEventListener("pointerdown", function (e) {
      dragging = true; lastX = e.clientX; velocity = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      spin += dx * 0.008;
      velocity = dx * 0.008 * 60;
    });
    function endDrag() { dragging = false; }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    var visible = true;
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(canvas);
    }

    var last = performance.now();
    var slowFrames = 0, degraded = false;
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) { last = now; return; }
      try {
        var rawDt = (now - last) / 1000;
        /* adaptive quality: if frames run slow (software GL, old phone),
           step down once — smaller buffer, no shadow pass — and stay smooth */
        if (!degraded && rawDt > 0.04) {
          if (++slowFrames > 45) {
            degraded = true;
            renderer.setPixelRatio(1);
            renderer.shadowMap.enabled = false;
            key.castShadow = false;
            scene.traverse(function (o) { if (o.material) o.material.needsUpdate = true; });
            resize();
          }
        } else if (slowFrames > 0) slowFrames--;
        var dt = Math.min(rawDt, 0.05);
        last = now;
        var t = now / 1000;
        if (!dragging) {
          velocity *= 0.94;
          spin += (AUTO + velocity) * dt;
        }
        world.rotation.y = spin;
        world.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.05;
        var arr = moteGeo.attributes.position.array;
        for (var i = 0; i < moteCount; i++) {
          arr[i * 3 + 1] += moteSeed[i] * dt * 0.35;
          arr[i * 3] += Math.sin(t * 0.6 + i) * dt * 0.05;
          if (arr[i * 3 + 1] > 5) arr[i * 3 + 1] = -0.2;
        }
        moteGeo.attributes.position.needsUpdate = true;
        renderer.render(scene, camera);
      } catch (e) { /* keep the loop alive; a bad frame is not a blank page */ }
    }
    requestAnimationFrame(frame);
  }

  /* lazy: fetch three.js after first paint, start the scene once the page
     has loaded so nothing competes with the initial render */
  var threeScript = document.createElement("script");
  threeScript.src = "assets/three.min.js";
  threeScript.async = true;
  threeScript.onload = function () {
    if (document.readyState === "complete") setTimeout(start, 30);
    else window.addEventListener("load", function () { setTimeout(start, 30); });
  };
  threeScript.onerror = fail;
  document.head.appendChild(threeScript);
})();
