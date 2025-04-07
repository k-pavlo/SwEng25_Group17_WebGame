attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;

uniform vec2 u_resolution;
uniform vec2 u_translation;
uniform vec2 u_rotation;

void main() {

    vec2 purePosition = a_position - u_translation;

     // Rotate the position
    vec2 rotatedPosition = vec2(
        purePosition.x * u_rotation.y + purePosition.y * u_rotation.x,
        purePosition.y * u_rotation.y - purePosition.x * u_rotation.x);
    
    // Convert rotated position (with translation) from pixel space to normalized device coordinates.
    vec2 zeroToOne = (rotatedPosition + u_translation*2.0) / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;
    // Flip the y-coordinate because WebGL's clip space has y going from -1 at bottom to +1 at top.
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);

    // Pass texture coordinates
    v_texCoord = a_texCoord;
}
