/* burning fire (WebGL) and sloshing blood (2d canvas) */
(() => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fireCanvas = document.querySelector("[data-fire]");
  const bloodCanvas = document.querySelector("[data-blood]");

  function size(canvas) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    return ratio;
  }

  function makeFire(canvas) {
    size(canvas);
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return () => {};

    const shader = (type, code) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER,
      "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }"));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      uniform vec2 res;
      uniform float time;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
                   mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.05; a *= 0.5; }
        return v;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / res;
        vec2 p = vec2(uv.x * res.x / res.y * 3.2, uv.y * 1.5);
        float warp = fbm(p * 1.4 - vec2(0.0, time * 2.6));
        float n = fbm(p * 1.3 + vec2(warp * 0.9, -time * 2.0));
        float heat = clamp((n - 0.5) * 2.4 + 0.92 - uv.y * 1.12, 0.0, 1.0);

        vec3 col = vec3(0.09, 0.02, 0.01);
        col = mix(col, vec3(0.65, 0.07, 0.0), smoothstep(0.12, 0.4, heat));
        col = mix(col, vec3(1.0, 0.42, 0.0), smoothstep(0.4, 0.68, heat));
        col = mix(col, vec3(1.0, 0.82, 0.18), smoothstep(0.68, 0.9, heat));
        col = mix(col, vec3(1.0, 0.97, 0.75), smoothstep(0.9, 1.0, heat));
        gl_FragColor = vec4(col, 1.0);
      }
    `));
    gl.linkProgram(program);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const res = gl.getUniformLocation(program, "res");
    const time = gl.getUniformLocation(program, "time");
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(res, canvas.width, canvas.height);

    return (t) => {
      gl.uniform1f(time, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  function makeBlood(canvas) {
    const ratio = size(canvas);
    const ctx = canvas.getContext("2d");
    const w = canvas.width / ratio;
    const h = canvas.height / ratio;
    ctx.scale(ratio, ratio);

    const cells = Array.from({ length: 9 }, (_, i) => ({
      x: (i / 9) * w,
      y: h * (0.5 + Math.random() * 0.42),
      r: 1.2 + Math.random() * 2.4,
      speed: 8 + Math.random() * 16
    }));

    function wave(t, level, height, length, speed, top, bottom) {
      const fill = ctx.createLinearGradient(0, level - height, 0, h);
      fill.addColorStop(0, top);
      fill.addColorStop(1, bottom);
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 2; x += 2) {
        const y = level
          + Math.sin(x / length + t * speed) * height
          + Math.sin(x / (length * 0.47) - t * speed * 1.4) * height * 0.45;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.fillStyle = fill;
      ctx.fill();
    }

    return (t) => {
      ctx.fillStyle = "#24040a";
      ctx.fillRect(0, 0, w, h);
      /* the level rises and falls like a heartbeat */
      const beat = Math.pow(Math.max(0, Math.sin(t * 5.2)), 6) * 3;
      wave(t, h * 0.34 - beat, 3.4, 15, 2.4, "#8d0a17", "#4a0209");
      wave(t, h * 0.46 - beat, 3, 11, -3.1, "#e0182a", "#7a0410");

      cells.forEach((c) => {
        const x = (c.x + t * c.speed) % (w + 10) - 5;
        const y = c.y + Math.sin(t * 2 + c.x) * 2;
        ctx.beginPath();
        ctx.ellipse(x, y, c.r * 1.3, c.r, 0.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 110, 110, 0.55)";
        ctx.fill();
      });

      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.beginPath();
      ctx.ellipse(w * 0.35, 5, w * 0.22, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    };
  }

  const paint = [makeFire(fireCanvas), makeBlood(bloodCanvas)];
  const frame = (now) => {
    paint.forEach((draw) => draw(now / 1000));
    if (!calm) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
