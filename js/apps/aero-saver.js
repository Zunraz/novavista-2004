/* A local desktop screensaver with interchangeable WebGPU and Canvas 2D renderers. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var idleDelay = 120000, idleTimer, dialog;
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }
  function unlocked() { return NS.State.get().hardware[NS.AeroCard.partId] === 'installed'; }

  function renderSettings(host) {
    var panel = U.el('section', { class: 'cfg-section aero-saver-settings' });
    panel.appendChild(U.el('h3', { class: 'cfg-title', text: tr('Salvapantallas · Marea de fósforo', 'Screensaver · Phosphor Tide') }));
    if (!unlocked()) {
      panel.appendChild(U.el('p', { text: tr('Monta una Bruma FX para desbloquearlo.', 'Install a Bruma FX to unlock it.') }));
      host.appendChild(panel);
      return;
    }
    var settings = NS.State.get().settings;
    var idle = U.el('input', { type: 'checkbox' });
    idle.checked = settings.aeroIdle === true;
    idle.addEventListener('change', function () {
      settings.aeroIdle = idle.checked;
      NS.State.saveNow();
      scheduleIdle();
    });
    var mode = U.el('select', { class: 'xp-input', 'aria-label': tr('Motor gráfico', 'Graphics renderer') }, [
      U.el('option', { value: 'auto', text: tr('Motor automático', 'Automatic renderer') }),
      U.el('option', { value: 'canvas', text: 'Canvas 2D' })
    ]);
    mode.value = settings.aeroRenderer === 'canvas' ? 'canvas' : 'auto';
    mode.addEventListener('change', function () {
      settings.aeroRenderer = mode.value;
      NS.State.saveNow();
    });
    panel.append(
      U.el('label', {}, [idle, document.createTextNode(tr(' Activar tras 2 minutos sin actividad', ' Start after 2 minutes of inactivity'))]),
      U.el('div', { class: 'aero-saver-controls' }, [
        mode, U.el('button', { class: 'xp-btn aero-saver-preview', text: tr('Vista previa', 'Preview'), onclick: function () { open(false); } })
      ])
    );
    host.appendChild(panel);
  }

  function scheduleIdle() {
    clearTimeout(idleTimer);
    if (document.hidden || dialog || !unlocked() || !NS.State.get().settings.aeroIdle) return;
    idleTimer = setTimeout(function () {
      if (document.querySelector('dialog[open], .era-boot')) scheduleIdle();
      else open(true);
    }, idleDelay);
  }

  function init() {
    ['pointerdown', 'pointermove', 'wheel', 'keydown'].forEach(function (name) {
      document.addEventListener(name, scheduleIdle, { passive: true });
    });
    document.addEventListener('visibilitychange', scheduleIdle);
    scheduleIdle();
  }

  function canvasRenderer(canvas, mobile) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var count = mobile ? 235 : 465;
    var dots = Array.from({ length: count }, function (_, i) {
      return {
        angle: i * 2.39996323,
        spread: ((i * 73) % 491) / 491,
        color: i % 3 ? 'rgb(78,245,217)' : 'rgb(210,119,255)'
      };
    });
    return {
      name: 'Canvas 2D',
      draw: function (time, width, height) {
        ctx.clearRect(0, 0, width, height);
        var unit = Math.min(width, height);
        dots.forEach(function (dot) {
          var angle = dot.angle + time * (0.25 + 0.4 * dot.spread);
          var radius = unit * (0.10 + dot.spread * 0.40);
          var x = width / 2 + Math.cos(angle) * (0.10 + dot.spread * 0.40) * Math.min(unit * 1.64, width * 0.96);
          var y = height / 2 + Math.sin(angle) * radius * 0.56 + Math.sin(angle * 2 + time) * unit * 0.072;
          var size = Math.max(0.9, unit * 0.003) * (0.55 + dot.spread);
          ctx.fillStyle = dot.color;
          ctx.globalAlpha = 0.21 + 0.54 * dot.spread;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    };
  }

  var shader = [
    'struct Vertex { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) tint: vec3f };',
    '@group(0) @binding(0) var<uniform> data: vec4f;',
    '@vertex fn vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Vertex {',
    '  let corners = array<vec2f, 6>(vec2f(-1,-1),vec2f(1,-1),vec2f(-1,1),vec2f(-1,1),vec2f(1,-1),vec2f(1,1));',
    '  let uv = corners[v];',
    '  let spread = f32((i * 73u) % 839u) / 839.;',
    '  let theta = f32(i) * 2.39996323 + data.x * (.25 + .4 * spread);',
    '  let radius = .10 + spread * .40;',
    '  let width = min(1.64, .96 * data.y / min(data.y, data.z));',
    '  let center = vec2f(cos(theta) * radius * width, sin(theta) * radius * .56 + sin(theta * 2. + data.x) * .072);',
    '  let glow = uv * (.004 + spread * .006);',
    '  let pos = (center + glow) * (2. * min(data.y, data.z)) / data.yz;',
    '  let tint = select(vec3f(.22, .97, .80), vec3f(.78, .35, 1.), i % 3u == 0u);',
    '  return Vertex(vec4f(pos.x, -pos.y, 0., 1.), uv, tint);',
    '}',
    '@fragment fn fragment(input: Vertex) -> @location(0) vec4f {',
    '  let d = length(input.uv);',
    '  let intensity = (1. - smoothstep(.02, .38, d)) * .7 + (1. - smoothstep(.0, 1., d)) * .23;',
    '  return vec4f(input.tint * intensity, intensity);',
    '}'
  ].join('\n');

  async function gpuRenderer(canvas, mobile) {
    var gpu = navigator.gpu;
    if (!gpu) return null;
    var adapter = await gpu.requestAdapter({ powerPreference: 'low-power' });
    if (!adapter) return null;
    var device = await adapter.requestDevice();
    try {
      var context = canvas.getContext('webgpu'), format = gpu.getPreferredCanvasFormat();
      context.configure({ device: device, format: format, alphaMode: 'premultiplied' });
      var module = device.createShaderModule({ code: shader });
      var add = { srcFactor: 'one', dstFactor: 'one', operation: 'add' };
      var pipeline = await device.createRenderPipelineAsync({
        layout: 'auto',
        vertex: { module: module, entryPoint: 'vertex' },
        fragment: { module: module, entryPoint: 'fragment', targets: [{ format: format, blend: { color: add, alpha: add } }] }
      });
      var uniform = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var values = new Float32Array(4);
      var group = device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: uniform } }] });
      return {
        name: 'WebGPU',
        lost: device.lost,
        close: function () { context.unconfigure(); device.destroy(); },
        draw: function (time, width, height) {
          values.set([time, width, height]);
          device.queue.writeBuffer(uniform, 0, values);
          var encoder = device.createCommandEncoder();
          var pass = encoder.beginRenderPass({ colorAttachments: [{
            view: context.getCurrentTexture().createView(),
            clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store'
          }] });
          pass.setPipeline(pipeline);
          pass.setBindGroup(0, group);
          pass.draw(6, mobile ? 400 : 800);
          pass.end();
          device.queue.submit([encoder.finish()]);
        }
      };
    } catch (error) {
      device.destroy();
      return null;
    }
  }

  function open(automatic) {
    if (dialog || !unlocked() || document.hidden) return;
    var overlay = U.el('dialog', { class: 'aero-saver', 'aria-labelledby': 'aero-saver-name' });
    dialog = overlay;
    var canvas = U.el('canvas', { 'aria-hidden': 'true' });
    var status = U.el('span', { class: 'aero-renderer' });
    var closeButton = U.el('button', { class: 'aero-saver-close', text: tr('Salir', 'Exit'), onclick: function () { overlay.close(); } });
    overlay.append(canvas, U.el('footer', {}, [
      U.el('div', {}, [U.el('h2', { id: 'aero-saver-name', text: tr('Marea de fósforo', 'Phosphor Tide') }), status]),
      closeButton
    ]));
    document.body.appendChild(overlay);
    overlay.showModal();
    closeButton.focus();
    var motion = matchMedia('(prefers-reduced-motion: reduce)');
    var mobile = matchMedia('(pointer: coarse), (max-width: 650px)').matches;
    var renderer = canvasRenderer(canvas, mobile);
    var started = performance.now(), frame = 0, last = -Infinity;

    function invalidate() {
      if (!frame && !document.hidden && overlay.open) frame = requestAnimationFrame(paint);
    }
    function paint(now) {
      frame = 0;
      if (!renderer) return;
      var limit = mobile ? 1 : 1.35;
      var density = Math.min(window.devicePixelRatio || 1, limit, 1500 / Math.max(overlay.clientWidth, overlay.clientHeight));
      var width = Math.max(1, Math.round(overlay.clientWidth * density));
      var height = Math.max(1, Math.round(overlay.clientHeight * density));
      var resized = canvas.width !== width || canvas.height !== height;
      if (resized) {
        canvas.width = width;
        canvas.height = height;
      }
      if (resized || motion.matches || now - last >= (mobile ? 30 : 15)) {
        last = now;
        renderer.draw(motion.matches ? 0 : (now - started) / 1000, width, height);
      }
      if (!motion.matches) invalidate();
    }
    function fallback(gpuCanvas) {
      if (!overlay.open || canvas !== gpuCanvas) return;
      if (renderer && renderer.close) renderer.close();
      canvas = U.el('canvas', { 'aria-hidden': 'true' });
      gpuCanvas.replaceWith(canvas);
      renderer = canvasRenderer(canvas, mobile);
      status.textContent = renderer ? renderer.name : '';
      invalidate();
    }
    status.textContent = renderer ? renderer.name : '';
    invalidate();
    if (NS.State.get().settings.aeroRenderer !== 'canvas') {
      var gpuCanvas = U.el('canvas', { 'aria-hidden': 'true' });
      gpuRenderer(gpuCanvas, mobile).then(function (gpu) {
        if (!gpu) return;
        if (!overlay.open) { gpu.close(); return; }
        canvas.replaceWith(gpuCanvas);
        canvas = gpuCanvas;
        renderer = gpu;
        status.textContent = gpu.name;
        gpu.lost.then(function () { fallback(gpuCanvas); });
        invalidate();
      }).catch(function () { /* Keep the active Canvas 2D renderer. */ });
    }
    if (automatic) overlay.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'mouse') overlay.close();
    });
    overlay.addEventListener('keydown', function (event) {
      if (automatic && event.key !== 'Tab' && event.key !== 'Escape') overlay.close();
    });
    overlay.addEventListener('click', function (event) { if (event.target === canvas) overlay.close(); });
    document.addEventListener('visibilitychange', invalidate);
    window.addEventListener('resize', invalidate);
    motion.addEventListener('change', invalidate);
    overlay.addEventListener('close', function () {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', invalidate);
      window.removeEventListener('resize', invalidate);
      motion.removeEventListener('change', invalidate);
      if (renderer && renderer.close) renderer.close();
      overlay.remove();
      dialog = null;
      scheduleIdle();
    });
  }

  NS.AeroSaver = { init: init, renderSettings: renderSettings };
})();
