/* MontaPC viewer for the baked meshes exported by Blender. */
import { NS } from '../core/ns.js';
import { Util as U } from '../core/utils.js';
import { I18n } from '../core/i18n.js';
import { AeroAssets, MontaAssets } from '../core/media.js';

var partId = 'aero-gpu';
function tr(es, en) { return I18n.get() === 'en' ? en : es; }

function assetFor(part) {
  return part.id === partId ? AeroAssets : MontaAssets[part.id];
}

function photo(part) {
  return U.el('img', { class: 'aero-card-photo', src: assetFor(part).image, alt: part.name, loading: 'lazy' });
}

function previewButton(part) {
  return U.el('button', {
    class: 'xp-btn aero-examine', text: tr('Examinar en 3D', 'View in 3D'),
    'aria-label': tr('Examinar en 3D: ', 'View in 3D: ') + part.name,
    onclick: function () { open(part); }
  });
}

function makeShader(gl, type, source) {
  var shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
  return shader;
}

/* Los modelos se descargan al abrir el visor (en el build sin conexión son URL data:). */
var models = {};
function modelBytes(asset) {
  if (!models[asset.glb]) {
    models[asset.glb] = fetch(asset.glb).then(function (response) {
      if (!response.ok) throw Error('HTTP ' + response.status);
      return response.arrayBuffer();
    }).then(function (buffer) { return new Uint8Array(buffer); });
    models[asset.glb].catch(function () { delete models[asset.glb]; });
  }
  return models[asset.glb];
}

function renderer(canvas, bytes) {
  var gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  try {
    var program = gl.createProgram();
    gl.attachShader(program, makeShader(gl, gl.VERTEX_SHADER, [
      'attribute vec3 position, normal;',
      'uniform vec2 angles;',
      'uniform vec2 scale;',
      'varying float light;',
      'vec3 turn(vec3 p) {',
      '  p = vec3(p.x, -p.z, p.y);',
      '  float cy=cos(angles.x), sy=sin(angles.x), cx=cos(angles.y), sx=sin(angles.y);',
      '  p = vec3(p.x*cy+p.z*sy,p.y,p.z*cy-p.x*sy);',
      '  return vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);',
      '}',
      'void main() {',
      '  vec3 p = turn(position);',
      '  gl_Position = vec4(p.xy * scale, -p.z * .16, 1.0);',
      '  light = .52 + .48 * max(0.0, dot(normalize(turn(normal)), normalize(vec3(-.36,.63,1.0))));',
      '}'
    ].join('\n')));
    gl.attachShader(program, makeShader(gl, gl.FRAGMENT_SHADER, [
      'precision mediump float;',
      'uniform vec3 color;',
      'varying float light;',
      'void main() { gl_FragColor = vec4(color * light, 1.0); }'
    ].join('\n')));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    var position = gl.getAttribLocation(program, 'position');
    var normal = gl.getAttribLocation(program, 'normal');
    var angles = gl.getUniformLocation(program, 'angles');
    var scale = gl.getUniformLocation(program, 'scale');
    var color = gl.getUniformLocation(program, 'color');
    gl.enableVertexAttribArray(position);
    gl.enableVertexAttribArray(normal);

    var jsonSize = new DataView(bytes.buffer).getUint32(12, true);
    var model = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonSize)));
    var binaryStart = 28 + jsonSize;
    function buffer(accessorId, target) {
      var accessor = model.accessors[accessorId], view = model.bufferViews[accessor.bufferView];
      var handle = gl.createBuffer(), offset = binaryStart + view.byteOffset;
      gl.bindBuffer(target, handle);
      gl.bufferData(target, bytes.subarray(offset, offset + view.byteLength), gl.STATIC_DRAW);
      return { handle: handle, count: accessor.count, type: accessor.componentType, stride: view.byteStride || 0, offset: accessor.byteOffset || 0 };
    }
    var groups = model.meshes[0].primitives.map(function (primitive) {
      var material = model.materials[primitive.material].pbrMetallicRoughness;
      return {
        vertices: buffer(primitive.attributes.POSITION, gl.ARRAY_BUFFER),
        normals: buffer(primitive.attributes.NORMAL, gl.ARRAY_BUFFER),
        indices: buffer(primitive.indices, gl.ELEMENT_ARRAY_BUFFER),
        color: (material.baseColorFactor || [1, 1, 1]).slice(0, 3).map(function (value) { return Math.pow(value, 1 / 2.2); })
      };
    });
    function attribute(location, data) {
      gl.bindBuffer(gl.ARRAY_BUFFER, data.handle);
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, data.stride, data.offset);
    }
    return {
      draw: function (yaw, pitch) {
        var ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(canvas.clientWidth * ratio);
        canvas.height = Math.round(canvas.clientHeight * ratio);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform2f(angles, yaw, pitch);
        var unit = Math.min(canvas.width / 7.25, canvas.height / 4.1);
        gl.uniform2f(scale, 2 * unit / canvas.width, 2 * unit / canvas.height);
        groups.forEach(function (group) {
          attribute(position, group.vertices);
          attribute(normal, group.normals);
          gl.uniform3fv(color, group.color);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, group.indices.handle);
          gl.drawElements(gl.TRIANGLES, group.indices.count, group.indices.type, group.indices.offset);
        });
      },
      close: function () { gl.getExtension('WEBGL_lose_context')?.loseContext(); }
    };
  } catch (error) {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
}

function open(part) {
  var dialog = U.el('dialog', { class: 'aero-card-dialog', 'aria-labelledby': 'aero-card-heading' });
  var stage = U.el('div', { class: 'aero-card-stage' });
  var image = photo(part);
  var canvas = U.el('canvas', { tabindex: '0', 'aria-label': tr('Componente 3D. Usa las flechas para girarlo.', '3D component. Use the arrow keys to rotate it.') });
  var help = U.el('p', { text: tr('Arrastra el componente o usa las flechas para girarlo.', 'Drag the component or use the arrow keys to rotate it.') });
  var closeButton = U.el('button', { class: 'xp-btn', text: tr('Cerrar', 'Close'), onclick: function () { dialog.close(); } });
  stage.append(image, canvas);
  dialog.append(U.el('h2', { id: 'aero-card-heading', text: part.name }), stage, help, closeButton);
  document.body.appendChild(dialog);
  dialog.showModal();
  closeButton.focus();
  var view = null, closed = false, frame = 0, yaw = -0.29, pitch = -0.53, pointer;
  function fallback() {
    image.hidden = false;
    canvas.hidden = true;
    help.textContent = tr('Vista de catálogo de MontaPC', 'MontaPC catalogue view');
  }
  // Mientras llega el modelo se ve la foto del catálogo.
  canvas.hidden = true;
  modelBytes(assetFor(part)).then(function (bytes) {
    if (closed) return;
    view = renderer(canvas, bytes);
    if (!view) { fallback(); return; }
    image.hidden = true;
    canvas.hidden = false;
    draw();
  }).catch(function () { if (!closed) fallback(); });
  function draw() {
    if (!view || canvas.hidden || frame) return;
    frame = requestAnimationFrame(function () { frame = 0; view.draw(yaw, pitch); });
  }
  draw();
  window.addEventListener('resize', draw);
  canvas.addEventListener('webglcontextlost', fallback);
  canvas.addEventListener('pointerdown', function (event) {
    if (pointer || event.button !== 0) return;
    pointer = event;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', function (event) {
    if (!pointer || event.pointerId !== pointer.pointerId) return;
    yaw += (event.clientX - pointer.clientX) * 0.012;
    pitch += (event.clientY - pointer.clientY) * 0.012;
    pointer = event;
    draw();
  });
  canvas.addEventListener('lostpointercapture', function () { pointer = null; });
  canvas.addEventListener('keydown', function (event) {
    var step = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, -0.18], ArrowDown: [0, 0.18] }[event.key];
    if (!step) return;
    event.preventDefault();
    yaw += step[0];
    pitch += step[1];
    draw();
  });
  dialog.addEventListener('close', function () {
    closed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', draw);
    if (view) view.close();
    dialog.remove();
  });
}

NS.AeroCard = { partId: partId, photo: photo, previewButton: previewButton };

export const AeroCard = NS.AeroCard;
