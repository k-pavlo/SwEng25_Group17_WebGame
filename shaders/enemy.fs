precision mediump float;

uniform sampler2D u_texture;
uniform float u_flash;
varying vec2 v_texCoord;

void main() {
    vec4 texColor = texture2D(u_texture, v_texCoord);
    
    vec4 flashColor = mix(texColor, vec4(1.0, 0, 0, texColor.a), u_flash);

    gl_FragColor = flashColor;
}
