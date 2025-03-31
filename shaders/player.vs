attribute vec2 a_position;
attribute vec2 a_texCoord;
varying vec2 v_texCoord;

uniform vec2 u_resolution;
uniform mat3 u_matrix;

void main() {

    // Multiply the position by the matrix.
    vec2 position = (u_matrix * vec3(a_position, 1)).xy;
    
    // Convert from pixel space to clip space:
    vec2 zeroToOne = position / u_resolution;
    vec2 zeroToTwo = zeroToOne * 2.0;
    vec2 clipSpace = zeroToTwo - 1.0;

    // Flip Y to match WebGL's coordinate system
    gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
    
    // Pass texture coordinates
    v_texCoord = a_texCoord;
}
