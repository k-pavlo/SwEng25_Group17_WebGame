precision mediump float;

uniform sampler2D u_texture;
varying vec2 v_texCoord;
uniform float u_offsetY;

void main() {
    vec2 scrolledCoord = vec2(v_texCoord.x, mod(v_texCoord.y + u_offsetY, 1.0));
  gl_FragColor = texture2D(u_texture, scrolledCoord);
   //gl_FragColor = texture2D(u_texture, v_texCoord);
}