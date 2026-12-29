import type { CrystalModel } from './crystalModel';

/** Kamera görüntüsünün üstüne çizilen kristal, masadaki gölgesi ve yer halkası (WebGL, ek kütüphane yok). */
type Matrix = Float32Array;

const CRYSTAL_VERTEX = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform mat4 uViewProjection;
uniform mat4 uModel;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorld = world.xyz;
  vNormal = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNormal;
  vUv = aUv;
  gl_Position = uViewProjection * world;
}`;

const CRYSTAL_FRAGMENT = `
precision highp float;
uniform sampler2D uTexture;
uniform vec4 uColor;
uniform float uTextured;
uniform vec3 uEye;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vec4 base = uColor * mix(vec4(1.0), texture2D(uTexture, vUv), uTextured);
  vec3 toEye = normalize(uEye - vWorld);
  vec3 normal = normalize(vNormal);
  if (dot(normal, toEye) < 0.0) normal = -normal;
  vec3 light = normalize(vec3(-0.45, 1.0, 0.35));
  float diffuse = max(dot(normal, light), 0.0);
  float rim = pow(1.0 - max(dot(normal, toEye), 0.0), 4.0) * 0.4;
  float shine = pow(max(dot(normal, normalize(light + toEye)), 0.0), 60.0) * 0.7;
  float alpha = clamp(base.a + rim + shine, 0.0, 1.0);
  vec3 color = base.rgb * (0.66 + 0.34 * diffuse) * base.a + vec3(rim + shine);
  gl_FragColor = vec4(min(color, vec3(alpha)), alpha);
}`;

const GROUND_VERTEX = `
precision highp float;
attribute vec2 aCorner;
uniform mat4 uViewProjection;
uniform mat4 uModel;
varying vec2 vCorner;
void main() {
  vCorner = aCorner;
  gl_Position = uViewProjection * uModel * vec4(aCorner.x, 0.0, aCorner.y, 1.0);
}`;

const GROUND_FRAGMENT = `
precision highp float;
uniform float uRing;
varying vec2 vCorner;
void main() {
  float reach = length(vCorner);
  float shadow = 0.42 * (1.0 - smoothstep(0.3, 1.0, reach));
  float ring = smoothstep(0.76, 0.82, reach) * (1.0 - smoothstep(0.94, 1.0, reach));
  vec4 ringColor = vec4(0.25, 0.92, 0.88, 1.0) * ring;
  gl_FragColor = mix(vec4(0.0, 0.0, 0.0, shadow), ringColor, uRing);
}`;

/** Pahlı kenarlar hem koyu hem beyaz masada seçilsin diye kamerada biraz koyu ve daha az saydamdır. */
const EDGE_COLOR = [0.42, 0.64, 0.74, 0.85] as const;

export function multiply(a: ArrayLike<number>, b: ArrayLike<number>): Matrix {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      for (let k = 0; k < 4; k += 1) out[column * 4 + row] += a[k * 4 + row] * b[column * 4 + k];
    }
  }
  return out;
}

/** Konum, dikey eksende dönüş ve ölçek. */
export function placement(position: ArrayLike<number>, yaw: number, scale: number): Matrix {
  const [s, c] = [Math.sin(yaw) * scale, Math.cos(yaw) * scale];
  return new Float32Array([
    c, 0, -s, 0,
    0, scale, 0, 0,
    s, 0, c, 0,
    position[0], position[1], position[2], 1,
  ]);
}

function program(gl: WebGLRenderingContext, vertex: string, fragment: string): WebGLProgram {
  const result = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Kristal çizilemedi.');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(result, shader);
  }
  gl.linkProgram(result);
  if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(result) ?? 'Kristal çizilemedi.');
  return result;
}

export interface CrystalView {
  viewProjection: Matrix;
  eye: readonly [number, number, number];
}

export interface CrystalScene {
  drawRing: (view: CrystalView, position: ArrayLike<number>) => void;
  /** `grounded` yanlışsa kristal havadadır, gölge çizilmez. */
  drawCrystal: (view: CrystalView, position: ArrayLike<number>, yaw: number, scale: number, grounded: boolean) => void;
}

export async function createCrystalScene(
  gl: WebGLRenderingContext, model: CrystalModel, sizeMeters: number,
): Promise<CrystalScene> {
  const crystal = program(gl, CRYSTAL_VERTEX, CRYSTAL_FRAGMENT);
  const ground = program(gl, GROUND_VERTEX, GROUND_FRAGMENT);
  const buffer = (target: number, data: Float32Array<ArrayBufferLike> | Uint16Array<ArrayBufferLike>) => {
    const result = gl.createBuffer();
    gl.bindBuffer(target, result);
    gl.bufferData(target, data as BufferSource, gl.STATIC_DRAW);
    return result;
  };
  const parts = model.parts.map((part) => ({
    attributes: [
      ['aPosition', buffer(gl.ARRAY_BUFFER, part.positions), 3],
      ['aNormal', buffer(gl.ARRAY_BUFFER, part.normals), 3],
      ['aUv', buffer(gl.ARRAY_BUFFER, part.uvs), 2],
    ] as const,
    indices: buffer(gl.ELEMENT_ARRAY_BUFFER, part.indices),
    count: part.indices.length,
    color: part.textured ? part.color : EDGE_COLOR,
    textured: part.textured,
  }));
  const corners = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

  const image = await createImageBitmap(new Blob([model.texture as BlobPart], { type: 'image/png' }), {
    premultiplyAlpha: 'none', colorSpaceConversion: 'none',
  });
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  image.close();

  const attribute = (target: WebGLProgram, name: string, data: WebGLBuffer | null, size: number) => {
    const location = gl.getAttribLocation(target, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  };
  const prepare = (target: WebGLProgram, view: CrystalView, matrix: Matrix) => {
    gl.useProgram(target);
    gl.enable(gl.BLEND);
    // Renkler saydamlıkla çarpılmış yazılır; kamera görüntüsüyle de böyle birleştirilir.
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.uniformMatrix4fv(gl.getUniformLocation(target, 'uViewProjection'), false, view.viewProjection);
    gl.uniformMatrix4fv(gl.getUniformLocation(target, 'uModel'), false, matrix);
  };
  const drawGround = (view: CrystalView, position: ArrayLike<number>, radius: number, ring: number) => {
    prepare(ground, view, placement(position, 0, radius));
    gl.disable(gl.CULL_FACE);
    gl.uniform1f(gl.getUniformLocation(ground, 'uRing'), ring);
    attribute(ground, 'aCorner', corners, 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  return {
    drawRing: (view, position) => drawGround(view, position, sizeMeters * 0.9, 1),
    drawCrystal: (view, position, yaw, scale, grounded) => {
      if (grounded) drawGround(view, position, sizeMeters * scale * 0.95, 0);
      prepare(crystal, view, placement(position, yaw, scale));
      gl.uniform3fv(gl.getUniformLocation(crystal, 'uEye'), view.eye);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(gl.getUniformLocation(crystal, 'uTexture'), 0);
      gl.enable(gl.CULL_FACE);
      // Saydam cisim arkadan öne: önce uzaktaki yüzler, sonra yakındakiler.
      for (const hidden of [gl.FRONT, gl.BACK]) {
        gl.cullFace(hidden);
        for (const part of parts) {
          for (const [name, data, size] of part.attributes) attribute(crystal, name, data, size);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.indices);
          gl.uniform4fv(gl.getUniformLocation(crystal, 'uColor'), part.color);
          gl.uniform1f(gl.getUniformLocation(crystal, 'uTextured'), part.textured ? 1 : 0);
          gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_SHORT, 0);
        }
      }
    },
  };
}
