/**
 * The bouncy spring of Accordion and everything that opens like it (stiffness 450, damping 30, about 4% overshoot),
 * as a CSS easing for 400 ms. Panel height, gaps and corner radii share it, so they stay in sync and React Aria can
 * still wait for the transition before it hides a collapsed panel.
 *
 * Written out, so these components don't load the animation library for one line. spring.test.ts holds the formula.
 */
export const SPRING =
  'linear(0.000,0.073,0.237,0.429,0.610,0.762,0.877,0.956,1.006,1.032,1.042,1.042,1.037,1.029,1.020,1.013,1.007,1.003,1.001,0.999,0.998)';
