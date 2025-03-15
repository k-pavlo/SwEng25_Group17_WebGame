attribute vec2 a_position;
attribute vec2 a_texCoord;

uniform float u_rotation;     // Rotation angle (in radians)
uniform vec2 u_translation;   // Translation offset

varying vec2 v_texCoord;

void main() {
    // Create a rotation matrix
    float cosTheta = cos(u_rotation);
    float sinTheta = sin(u_rotation);
    vec2 rotatedPos = vec2(
        a_position.x * cosTheta - a_position.y * sinTheta,
        a_position.x * sinTheta + a_position.y * cosTheta
    );
    // Apply translation
    vec2 finalPos = rotatedPos + u_translation;
    gl_Position = vec4(finalPos, 0.0, 1.0);
    v_texCoord = a_texCoord;
}
