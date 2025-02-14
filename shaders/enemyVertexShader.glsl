precision mediump float;

// attribute: a per-vertex input variable (provided from the vertex buffer)
// 'a_position' holds the 2D position of the vertex 

attribute vec2 a_position;

// uniform: a global variable that remains constant for all vetices in a draw call
// 'u_translation' represents the translation (movement) of the point 

uniform vec2 u_translation;

void main() {

    // gl_PointSize defines the size of the point primitive in pixels
    gl_PointSize = 40.0; // each point will be 40 X 40 pixels on the screen

    // compute the final position of the vertex in clip space
    // the input 'a_position' is shifted by 'u_translation' before being assigned to gl_Position
    // vec4(a_position + u_translation, 0.0, 1.0):
    // if u_translation is (0.0, 0.0), the point remains at a_position
    // if u_translation is (0.5, -0.5), the point moves right by 0.5 and down by 0.5
    // - X and Y come from a_position and are translated
    // - Z is set to 0.0 (since it's a 2D point)
    // - W is set to 1.0 (to maintain proper transformations)

    gl_Position = vec4(a_position + u_translation, 0.0, 1.0);
}
