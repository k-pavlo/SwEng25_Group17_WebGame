attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;

uniform vec2 u_resolution;
uniform vec2 u_translation; // Translation for the player
uniform float u_rotation; // Rotation angle in radians

void main() {
    // Rotate position around origin
    float cosA = cos(u_rotation);
    float sinA = sin(u_rotation);
    
    vec2 rotatedPosition = vec2(
        a_position.x * cosA - a_position.y * sinA,
        a_position.x * sinA + a_position.y * cosA
    );

    // Apply translation
    vec2 position = rotatedPosition + u_translation;

    // Convert from pixel space to clip space
    vec2 zeroToOne = position / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;

    // Flip Y to match WebGL's coordinate system
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
    
    // Pass texture coordinates
    v_texCoord = a_texCoord;
}
