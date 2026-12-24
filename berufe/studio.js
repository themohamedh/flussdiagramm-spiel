// Orthographic stage. One shared mesh, one instance per articulated volume.
// Frames contain the three local axes and origin, all in world coordinates.
export const origin = [1,0,0, 0,1,0, 0,0,1, 0,0,0];
export function joint(p, x, y, z, pitch = 0, yaw = 0, roll = 0) {
  const c = Math.cos, s = Math.sin;
  const a = c(yaw), b = s(yaw), d = c(pitch), e = s(pitch), f = c(roll), g = s(roll);
  const local = [
    a*f+b*e*g, d*g, -b*f+a*e*g,
    -a*g+b*e*f, d*f, b*g+a*e*f,
    b*d, -e, a*d, x,y,z
  ];
  for (let i = 0; i < 12; i += 3) {
    const u = local[i], v = local[i+1], w = local[i+2];
    for (let k = 0; k < 3; k++) {
      local[i+k] = p[k]*u + p[3+k]*v + p[6+k]*w + (i === 9 ? p[9+k] : 0);
    }
  }
  return local;
}

const vertex = `#version 300 es
layout(location=0) in vec3 sphere;
layout(location=1) in mat3 frame;
layout(location=4) in vec3 center;
layout(location=5) in vec4 paint;
layout(location=6) in vec2 shape;
uniform vec2 scale;
out vec3 normal;
out vec4 material;
out vec2 uv;
void main(){
  // Stretch the equator into a straight sided section for cuffs and soles.
  vec3 p = sphere;
  p.y = mix(p.y, sign(p.y), shape.x);
  p.y += shape.y * p.x * p.x;
  vec3 world = frame * p + center;
  gl_Position = vec4(vec2(world.x,world.y - .115*world.z) * scale - vec2(1.,.945), -world.z*.125, 1.);
  vec3 n = sphere;
  n.y /= 1. - shape.x;
  n.x -= n.y * 2. * shape.y * p.x;
  normal = frame * (n / vec3(dot(frame[0],frame[0]),dot(frame[1],frame[1]),dot(frame[2],frame[2])));
  material = paint;
  uv = sphere.xz;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec4 material;
in vec2 uv;
out vec4 pixel;
void main(){
  if(material.a < 0.){
    float falloff = max(0., 1. - dot(uv,uv));
    pixel = vec4(material.rgb, -material.a * falloff * falloff);
    return;
  }
  vec3 n = normalize(normal);
  vec3 eye = normalize(vec3(0.,.115,1.));
  vec3 key = normalize(vec3(-.55,.8,.68));
  float soft = smoothstep(-.65,1.,dot(n,key));
  float edge = pow(1.-clamp(dot(n,eye),0.,1.),3.);
  vec3 fill = mix(vec3(.55,.48,.54),vec3(.69,.75,.88),.5+.5*n.y);
  vec3 light = fill + soft*vec3(.48,.39,.30);
  float spec = pow(max(0.,dot(n,normalize(key+eye))),24.);
  float rim = max(0.,dot(n,normalize(vec3(.75,.6,-.15))));
  vec3 reflected = vec3(.38,.57,.72)*edge*rim + vec3(.12,.07,.05)*edge;
  pixel = vec4(material.rgb*light + reflected + spec*material.a, 1.);
}`;

export function studio(canvas) {
  const gl = canvas.getContext("webgl2", { antialias:true, powerPreference:"low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const scale = gl.getUniformLocation(program, "scale");
  const vertices = [], indices = [];
  function sphere(slices, rows) {
    const start = vertices.length / 3;
    const offset = indices.length;
    for (let i = 0; i <= rows; i++) {
      const lat = (i / rows - .5) * Math.PI;
      for (let j = 0; j <= slices; j++) {
        const lon = j * 2*Math.PI / slices;
        vertices.push(Math.cos(lat)*Math.sin(lon), Math.sin(lat), Math.cos(lat)*Math.cos(lon));
        if (i && j) {
          const a = start + i*(slices+1)+j, b = a-slices-1;
          indices.push(b-1,b,a, a,a-1,b-1);
        }
      }
    }
    return { count:indices.length-offset, bytes:offset*2 };
  }
  const fine = sphere(20,12), compact = sphere(12,8);
  function buffer(target, data, usage) {
    gl.bindBuffer(target, gl.createBuffer());
    gl.bufferData(target, data, usage);
  }
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  buffer(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const stride = 18, instances = new Float32Array(512 * stride);
  buffer(gl.ARRAY_BUFFER, instances.byteLength, gl.DYNAMIC_DRAW);
  [3,3,3,3,4,2].forEach((size,i) => {
    gl.enableVertexAttribArray(i+1);
    gl.vertexAttribPointer(i+1, size, gl.FLOAT, false, stride*4, [0,3,6,9,12,16][i]*4);
    gl.vertexAttribDivisor(i+1, 1);
  });
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let count = 0;
  function volume(p, x,y,z, w,h,d, rgb, gloss = .065, straight = 0, bend = 0) {
    const i = count++ * stride;
    for (let k = 0; k < 3; k++) {
      instances[i+k] = p[k]*w;
      instances[i+3+k] = p[3+k]*h;
      instances[i+6+k] = p[6+k]*d;
      instances[i+9+k] = p[9+k]+p[k]*x+p[3+k]*y+p[6+k]*z;
    }
    instances[i+12] = (rgb >> 16)/255;
    instances[i+13] = (rgb >> 8 & 255)/255;
    instances[i+14] = (rgb & 255)/255;
    instances[i+15] = gloss;
    instances[i+16] = straight;
    instances[i+17] = bend;
  }
  return function paint(width, height, compose, economical) {
    count = 0;
    compose(volume);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(scale, 2/width, 2/height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, instances, 0, count*stride);
    const mesh = economical ? compact : fine;
    gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, mesh.bytes, count);
  };
}
