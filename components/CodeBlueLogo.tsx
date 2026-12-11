/**
 * CODE ♡ BLUE wordmark: solid "CODE", an ECG heart joining the two words,
 * outlined "BLUE". Set in the page font (Space Grotesk); sizes in em, so it
 * scales with the font-size of wherever it is placed. Styles: .logo in globals.css.
 */
export default function CodeBlueLogo() {
  return (
    <span className="logo">
      <span className="logo__solid">CODE</span>
      {/* Keeps the accessible name "CODE BLUE" (the heart is decorative). */}
      <span className="sr-only"> </span>
      <svg className="logo__heart" viewBox="0 0 140 100" aria-hidden="true" focusable="false">
        <path d="M70 90C58 81 26 62 26 38 26 23 37 13 50 13c9 0 16 5 20 13 4-8 11-13 20-13 13 0 24 10 24 25 0 24-32 43-44 52z" />
        <polyline points="0,50 46,50 52,43 58,56 66,28 74,70 80,50 140,50" />
      </svg>
      <span className="logo__outline">BLUE</span>
    </span>
  );
}
