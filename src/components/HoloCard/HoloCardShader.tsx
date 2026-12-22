import { Velour, type VelourPalette } from '../Velour/Velour';

export interface HoloCardShaderProps {
  /** Two to eight colours from the base to the highlight, or a Velour palette name. Keep the base deep so white text stays at 4.5:1. */
  colors?: readonly string[] | VelourPalette;
  /** How far the pointer drags the colours, 0–2. */
  stir?: number;
  /** Colour intensity, 0 (grey) – 2. */
  saturation?: number;
  /** Film grain, 0–0.5. */
  grain?: number;
  /** Flow speed; 0 freezes it. */
  speed?: number;
  /** Direction of the gradient in degrees, as in CSS. */
  angle?: number;
}

/**
 * Figma "Shader": the Velour background behind the card content, a soft folding gradient with satin streaks.
 * The pointer stirs it and a click twists it; it pauses off screen and holds a still frame under reduced motion.
 * Without WebGL the card shows the same colours as a CSS gradient.
 */
export function HoloCardShader({
  colors = 'ember',
  stir = 0.55,
  saturation = 0.8,
  grain = 0,
  speed = 1,
  angle = 55,
}: HoloCardShaderProps) {
  return (
    <Velour
      aria-hidden
      colors={colors}
      stir={stir}
      saturation={saturation}
      grain={grain}
      speed={speed}
      angle={angle}
      intro={false}
      pointerScope="parent"
      className="pointer-events-none absolute! inset-0 -z-1 rounded-[inherit]"
    />
  );
}
