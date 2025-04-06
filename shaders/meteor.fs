precision mediump float;

uniform sampler2D u_texture;
uniform float u_alpha;
varying vec2 v_texCoord;

void main() {
    vec4 texColor = texture2D(u_texture, v_texCoord);
    //gl_FragColor = texture2D(u_texture, v_texCoord);
    gl_FragColor = vec4(texColor.rgb, texColor.a * u_alpha);
}
