attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;

uniform vec2 u_resolution;
uniform vec2 u_translation;
uniform vec2 u_rotation; // Rotation angle 

void main() {

    // Rotate the position
    vec2 rotatedPosition = vec2(
        a_position.x * u_rotation.y + a_position.y * u_rotation.x,
        a_position.y * u_rotation.y - a_position.x * u_rotation.x);
    
    // Convert from pixel space to clip space:
    vec2 zeroToOne = (rotatedPosition + u_translation) / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;

    // Flip Y to match WebGL's coordinate system
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
    
    // Pass texture coordinates
    v_texCoord = a_texCoord;
}
