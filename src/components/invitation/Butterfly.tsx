import styles from './SealedIntro.module.css'

// Aile droite dessinée à partir du corps ; l'aile gauche est son reflet.
const FORE = 'M1 55 C8 34 34 7 74 3 C93 1 98 10 95 24 C91 41 78 50 60 55 C40 60 18 61 1 58Z'
const HIND = 'M1 58 C20 57 50 57 63 68 C74 78 70 97 57 107 C49 113 42 107 37 113 C31 118 25 109 20 97 C12 81 4 70 1 62Z'
const VEINS = ['M2 56 C24 38 52 20 82 6', 'M2 56 C30 42 62 28 93 17', 'M2 57 C32 48 64 42 88 34', 'M2 57 C28 53 52 52 74 48', 'M30 40 C40 34 46 30 50 22', 'M2 59 C22 62 46 64 65 75', 'M2 60 C20 68 44 78 66 92', 'M2 61 C16 74 34 92 50 108', 'M2 62 C10 76 20 94 30 110']
const DOTS = [[86, 8], [90, 15], [90, 24], [85, 33], [77, 41], [68, 47], [66, 82], [65, 91], [59, 100], [50, 105], [31, 108]]

function Wing({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}a`} cx="0" cy="57" r="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--wing-deep)" /><stop offset=".42" stopColor="var(--wing)" /><stop offset="1" stopColor="#fff6ec" />
        </radialGradient>
        {/* Le liseré doré s'efface vers le corps */}
        <radialGradient id={`${id}b`} cx="0" cy="58" r="104" gradientUnits="userSpaceOnUse">
          <stop offset=".3" stopColor="#c8934a" stopOpacity="0" /><stop offset=".62" stopColor="#b07a38" /><stop offset=".82" stopColor="#8a5a24" /><stop offset="1" stopColor="#d9a95c" />
        </radialGradient>
        <clipPath id={`${id}c`}><path d={FORE} /><path d={HIND} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <path d={HIND} fill={`url(#${id}a)`} stroke={`url(#${id}b)`} strokeWidth="15" />
        <path d={FORE} fill={`url(#${id}a)`} stroke={`url(#${id}b)`} strokeWidth="15" />
        <path d={VEINS.join('')} fill="none" stroke="#9a6a35" strokeWidth=".8" opacity=".75" />
        {DOTS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.7" fill="#fff4e2" />)}
      </g>
    </svg>
  )
}

/** Papillon qui bat des ailes ; `shadow` dessine seulement son ombre sur le papier. */
export default function Butterfly({ shadow = false }: { shadow?: boolean }) {
  const id = shadow ? 'ombre' : 'aile'
  return (
    <span className={`${styles.butterfly} ${shadow ? styles.shade : ''}`} aria-hidden="true">
      <span className={styles.left}><span><Wing id={`${id}g`} /></span></span>
      <span className={styles.right}><span><Wing id={`${id}d`} /></span></span>
      <svg viewBox="0 0 20 120" className={styles.body} aria-hidden="true">
        <path d="M10 42 C8 30 4 24 1 17 M10 42 C12 30 16 24 19 17" fill="none" stroke="#3b2413" strokeWidth=".9" strokeLinecap="round" />
        <ellipse cx="10" cy="44" rx="2.6" ry="3" fill="#3b2413" /><ellipse cx="10" cy="53" rx="3.3" ry="7" fill="#5a3a1e" /><ellipse cx="10" cy="74" rx="2.3" ry="16" fill="#4a2e17" />
      </svg>
    </span>
  )
}
