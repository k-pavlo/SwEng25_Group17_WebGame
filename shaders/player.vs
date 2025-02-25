attribute vec2 a_position;
uniform vec2 u_resolution;
uniform vec2 u_translation; // Translation for the player

void main() {
    // Convert from pixel space to clip space:
    vec2 zeroToOne = (a_position + u_translation) / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;
    // Flip Y to match WebGL's coordinate system
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
}
