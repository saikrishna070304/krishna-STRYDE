import { arcMesh } from './geometry.js?v=10';
import { renderModel } from './model.js?v=10';

const vertex = `
attribute vec3 point, normal;
attribute float fabric;
uniform vec2 turn;
uniform float scale;
varying vec3 norm, world;
varying float layer;
vec3 rotate(vec3 p) {
 vec2 c=cos(turn),s=sin(turn);
 float z=c.x*p.z-s.x*p.x;
 return vec3(c.x*p.x+s.x*p.z, p.y*c.y-z*s.y, p.y*s.y+z*c.y);
}
void main(){
 vec3 p=rotate(point-vec3(0.,52.,0.));
 float perspective=1.-p.z/850.;
 gl_Position=vec4(p.x*scale/182.,p.y*scale/109.2,-p.z/340.,perspective);
 norm=rotate(normal);
 world=point;
 layer=fabric;
}`;
const fragment = `
precision highp float;
varying vec3 norm,world;
varying float layer;
uniform vec3 upper,sole,laces,accent;
void main(){
 vec3 n=normalize(norm);
 if(n.z<0.)n=-n;
 vec3 base=upper;
 if(layer>.5)base=sole;
 if(layer>1.5)base=laces;
 if(layer>2.5)base=accent;
 if(layer>3.5)base=vec3(.12,.13,.14);
 if(layer>4.5)base=vec3(.24,.24,.26);
 if(layer>5.5)base=upper*.79;
 float knit=sin(world.x*2.9+world.y*2.)*cos((world.y+world.z)*3.4);
 if(layer<.5)base*=.96+.12*knit;
 if(layer>1.5&&layer<2.5)base*=.96+.1*knit;
 float light=.64+.39*dot(n,normalize(vec3(-.36,.82,.68)))+.13*max(n.y,0.);
 float spec=pow(max(dot(n,normalize(vec3(-.3,.38,1.))),0.),22.);
 float rim=pow(1.-abs(n.z),3.);
 gl_FragColor=vec4(base*light+vec3(.115*spec+.10*rim),1.);
}`;

function renderer(gl, kind, edition) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const mesh = arcMesh(kind, edition);
  for (const [target, data] of [
    [gl.ARRAY_BUFFER, mesh.vertices],
    [gl.ELEMENT_ARRAY_BUFFER, mesh.indices],
  ]) {
    gl.bindBuffer(target, gl.createBuffer());
    gl.bufferData(target, data, gl.STATIC_DRAW);
  }
  for (const [key, count, offset] of [
    ['point', 3, 0],
    ['normal', 3, 12],
    ['fabric', 1, 24],
  ]) {
    const idx = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(idx);
    gl.vertexAttribPointer(idx, count, gl.FLOAT, false, 28, offset);
  }
  const loc = (k) => gl.getUniformLocation(program, k);
  return (colours, angle, pitch, zoom) => {
    for (const [key, hex] of Object.entries(colours))
      gl.uniform3fv(
        loc(key),
        hex
          .slice(1)
          .match(/../g)
          .map((c) => parseInt(c, 16) / 255),
      );
    gl.uniform2f(loc('turn'), (angle * Math.PI) / 180, (pitch * Math.PI) / 180);
    gl.uniform1f(
      loc('scale'),
      zoom /
        (1 + 0.53 * Math.abs(Math.sin((angle * Math.PI) / 180) * Math.sin((pitch * Math.PI) / 180))),
    );
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
  };
}

// One context per viewer. A colour edit changes four uniforms and keeps the mesh.
export function mountViewer(stage, controls, { kind = 'arc', edition = 0, name = 'Arc trainer' } = {}) {
  stage.innerHTML =
    '<canvas tabindex="0" width="1100" height="660" aria-label="Arc trainer. Drag or use the arrow keys to turn."></canvas>';
  let canvas = stage.firstElementChild,
    draw,
    paint,
    drag;
  const [yaw, tilt, scale] = controls.querySelectorAll('input');
  try {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: true });
    if (gl) draw = renderer(gl, kind, edition);
  } catch {
    const fallback = canvas.cloneNode();
    canvas.replaceWith(fallback);
    canvas = fallback;
  }
  canvas.setAttribute('aria-label', name + '. Drag or use arrow keys to turn.');
  stage.dataset.renderer = draw ? 'webgl' : 'canvas';
  tilt.parentElement.hidden = !draw;
  scale.parentElement.hidden = !draw;
  const update = () => {
    if (draw) draw(paint, +yaw.value, +tilt.value, scale.value / 100);
    else renderModel(canvas, paint, +yaw.value, kind);
  };
  function move(dx, dy) {
    yaw.value = ((((+yaw.value + dx + 180) % 360) + 360) % 360) - 180;
    tilt.value = +tilt.value + dy;
    update();
  }
  controls.oninput = update;
  controls.querySelector('button').onclick = () => {
    yaw.value = yaw.defaultValue;
    tilt.value = 17;
    scale.value = 100;
    update();
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    move((e.clientX - drag[0]) * 0.8, (e.clientY - drag[1]) * 0.55);
    drag = [e.clientX, e.clientY];
  };
  canvas.onlostpointercapture = () => {
    drag = null;
  };
  canvas.onkeydown = (e) => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    move(
      e.key === 'ArrowLeft' ? -10 : e.key === 'ArrowRight' ? 10 : 0,
      e.key === 'ArrowUp' ? 8 : e.key === 'ArrowDown' ? -8 : 0,
    );
  };
  return (values) => {
    paint = values;
    update();
  };
}
