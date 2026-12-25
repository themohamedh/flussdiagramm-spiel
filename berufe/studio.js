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

// Orthographic ray casting. Each instance bounds one oriented 3D solid.
// Resolve the front intersection and depth per fragment rather than drawing
// hundreds of subpixel triangles for every joint, seam and eye highlight.
const vertex = `#version 300 es
layout(location=0) in vec2 corner;
layout(location=1) in mat3 frame;
layout(location=4) in vec3 center;
layout(location=5) in vec4 paint;
layout(location=6) in vec2 shape;
uniform vec2 scale;
uniform vec2 pixelSize;
out vec3 local;
flat out mat3 axes;
flat out vec3 ray;
flat out vec4 material;
flat out vec3 form;

float extent(vec3 row) {
  if (shape.x < 0.) return abs(row.x) + abs(row.y);
  return length(row * vec3(1.,1.-shape.x,1.)) + abs(row.y)*(shape.x+abs(shape.y));
}
void main() {
  vec3 rowX = transpose(frame)[0];
  vec3 rowY = transpose(frame)[1] - .115 * transpose(frame)[2];
  vec2 offset = corner * (vec2(extent(rowX),extent(rowY)) + pixelSize);
  vec2 projected = vec2(center.x, center.y - .115*center.z) + offset;
  gl_Position = vec4(projected * scale - vec2(1.,.945),0.,1.);
  // The frame axes are orthogonal. Their reciprocal basis transforms
  // both the view ray into model space and normals back to world space.
  axes = mat3(frame[0]/dot(frame[0],frame[0]),
              frame[1]/dot(frame[1],frame[1]),
              frame[2]/dot(frame[2],frame[2]));
  local = transpose(axes)*vec3(offset,0.);
  ray = transpose(axes)*vec3(0.,.115,1.);
  material = paint;
  form = vec3(shape,center.z);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 local;
flat in mat3 axes;
flat in vec3 ray;
flat in vec4 material;
flat in vec3 form;
uniform sampler2D signs;
out vec4 pixel;

void main(){
  vec3 p = local, v = ray;
  float straight = form.x;
  float bend = form.y;
  // Printed planes share the solid batch, depth buffer and projection.
  if (straight < 0.) {
    float hit = -p.z/v.z;
    vec2 uv = (p.xy+hit*v.xy)*vec2(.5,-.5)+.5;
    pixel = texture(signs,vec2(uv.x,(uv.y+bend)*.5));
    if (any(greaterThan(abs(uv-.5),vec2(.5))) || pixel.a<.01) discard;
    gl_FragDepth = .5-(form.z+hit)*.0625;
    return;
  }
  // For a cuff or sole, find the cylindrical section or its rounded cap.
  // The eyebrows and smile follow a parabolic centre line.
  if(straight>0.) {
    float a = max(dot(v.xz,v.xz),.0000001);
    float t = -dot(p.xz,v.xz)/a;
    vec2 nearest = p.xz+t*v.xz;
    float front = t + sqrt(max(0.,(1.-dot(nearest,nearest))/a));
    float y = p.y+front*v.y;
    if(abs(y)<=straight) {
      p.y = 0.;
      v.y = 0.;
    } else {
      p.y = (p.y-sign(y)*straight)/(1.-straight);
      v.y /= 1.-straight;
    }
  } else if (bend!=0.) {
    float x = clamp(p.x-v.x*dot(p,v)/dot(v,v),-1.,1.);
    p.y -= bend*x*x;
  }
  float a = dot(v,v);
  float t = -dot(p,v)/a;
  vec3 closest = p + t*v;
  float disc = 1.-dot(closest,closest);
  float alpha = smoothstep(-.5,.5,disc/clamp(fwidth(disc),.001,1.35));
  if(alpha<=0.) discard;
  float hit = t + sqrt(max(0.,disc)/a);
  vec3 surface = p + hit*v;
  gl_FragDepth = .5-(form.z+hit)*.0625;
  if(material.a<0.) {
    float falloff = max(0.,1.-dot(surface.xz,surface.xz));
    pixel = vec4(material.rgb,-material.a*falloff*falloff);
    return;
  }
  surface.y /= 1.-straight;
  surface.x -= surface.y * 2. * bend * surface.x;
  vec3 n = normalize(axes*surface);
  vec3 eye = normalize(vec3(0.,.115,1.));
  vec3 key = normalize(vec3(-.55,.8,.68));
  float soft = smoothstep(-.65,1.,dot(n,key));
  float edge = pow(1.-clamp(dot(n,eye),0.,1.),3.);
  vec3 fill = mix(vec3(.55,.48,.54),vec3(.69,.75,.88),.5+.5*n.y);
  vec3 light = fill + soft*vec3(.48,.39,.30);
  float spec = pow(max(0.,dot(n,normalize(key+eye))),24.);
  float rim = max(0.,dot(n,normalize(vec3(.75,.6,-.15))));
  vec3 reflected = vec3(.38,.57,.72)*edge*rim + vec3(.12,.07,.05)*edge;
  pixel = vec4(material.rgb*light + reflected + spec*material.a, alpha);
}`;

// Two print designs in one small, locally typeset texture. Nothing is
// rasterized again on a step, card change or resize.
function placards(gl) {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 256;
  const ctx = sheet.getContext("2d");
  const rect = (ctx.roundRect || ctx.rect).bind(ctx);
  function panel(y, base, face, border) {
    ctx.fillStyle = base;
    ctx.beginPath();
    rect(2,y+2,252,124,13);
    ctx.fill();
    ctx.fillStyle = face;
    ctx.strokeStyle = border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    rect(6,y+4,244,114,10);
    ctx.fill();
    ctx.stroke();
  }
  function line(text, y, height, color) {
    ctx.font = "900 80px Arial, sans-serif";
    const metrics = ctx.measureText(text);
    ctx.save();
    ctx.translate(19,y);
    ctx.scale(218/metrics.width,height/ctx.measureText("H").actualBoundingBoxAscent);
    ctx.fillStyle = color;
    ctx.fillText(text,0,0);
    ctx.restore();
  }
  panel(0,"#741334","#c61439","#ffdfae");
  line("STREIK",92,61,"#fffdf3");
  panel(128,"#995027","#fff5cb","#ed9520");
  line("FAIRE",178,37,"#1a2944");
  line("LÖHNE",234,38,"#1a2944");
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
}

export function studio(canvas) {
  const gl = canvas.getContext("webgl2", { antialias:false, powerPreference:"low-power" });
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
  placards(gl);
  const scale = gl.getUniformLocation(program, "scale");
  const pixelSize = gl.getUniformLocation(program, "pixelSize");
  const vertices = [-1,-1, 1,-1, 1,1, -1,1];
  const indices = [0,1,2, 0,2,3];
  function buffer(target, data, usage) {
    gl.bindBuffer(target, gl.createBuffer());
    gl.bufferData(target, data, usage);
  }
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  buffer(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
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
  return function paint(width, height, compose) {
    count = 0;
    compose(volume);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(scale, 2/width, 2/height);
    gl.uniform2f(pixelSize,width/canvas.width,height/canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, instances, 0, count*stride);
    gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, count);
  };
}
