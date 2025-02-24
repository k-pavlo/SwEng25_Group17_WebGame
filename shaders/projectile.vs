attribute vec2 a_position;
uniform vec2 u_resolution;
uniform vec2 u_translation;

void main() {
    // Convert the position (with translation) from pixel space to normalized device coordinates.
    vec2 zeroToOne = (a_position + u_translation) / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;
    // Flip the y-coordinate because WebGL's clip space has y going from -1 at bottom to +1 at top.
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
}
