/** Loop-themed diagram boards — paper field, cobalt accents, soft blossom wash. */

export function PathDsuDiagram() {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label="Sample graph with edge weights">
      <defs>
        <linearGradient id="loopWashPath" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashPath)" />

      {/* soft blossom orbs */}
      <circle cx="86" cy="48" r="52" fill="rgba(110,180,248,0.16)" />
      <circle cx="640" cy="210" r="64" fill="rgba(253,136,47,0.12)" />

      <line x1="120" y1="112" x2="260" y2="72" stroke="#9eb6d4" strokeWidth="1.75" />
      <line x1="260" y1="72" x2="400" y2="112" stroke="#0076ff" strokeWidth="2.25" />
      <line x1="400" y1="112" x2="540" y2="72" stroke="#c9c4bc" strokeWidth="1.75" />

      <Weight x={180} y={78} text="3" />
      <Weight x={320} y={78} text="5" hot />
      <Weight x={460} y={78} text="2" />

      <Node cx={120} cy={112} label="1" />
      <Node cx={260} cy={72} label="2" />
      <Node cx={400} cy={112} label="3" />
      <Node cx={540} cy={72} label="4" />

      <rect x={40} y={178} width={300} height={58} fill="rgba(255,255,255,0.72)" stroke="#e6e1d8" />
      <text x={56} y={202} style={mono} fill="#6f6a63">
        W = 2 · only edge 3–4 legal
      </text>
      <text x={56} y={222} style={{ ...mono, fontWeight: 600 }} fill="#17161a">
        1 ↛ 4 → answer 0
      </text>

      <rect x={360} y={178} width={320} height={58} fill="rgba(238,245,255,0.85)" stroke="#d9eaff" />
      <text x={376} y={202} style={mono} fill="#6f6a63">
        W = 5 · all edges on
      </text>
      <text x={376} y={222} style={{ ...mono, fontWeight: 600 }} fill="#0062d6">
        path 1–2–3 → answer 1
      </text>
    </svg>
  );
}

export function XorTrieDiagram() {
  return (
    <svg viewBox="0 0 720 278" className="h-auto w-full" role="img" aria-label="Bit trie for maximum XOR">
      <defs>
        <linearGradient id="loopWashXor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="50%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="278" fill="url(#loopWashXor)" />
      <circle cx="96" cy="220" r="58" fill="rgba(110,180,248,0.14)" />
      <circle cx="620" cy="56" r="50" fill="rgba(253,136,47,0.12)" />

      <NodeBox cx={360} cy={46} label="root" />
      <line x1="360" y1="62" x2="250" y2="100" stroke="#c9c4bc" strokeWidth="1.5" />
      <line x1="360" y1="62" x2="470" y2="100" stroke="#0076ff" strokeWidth="2" />
      <text x={288} y={90} style={{ ...mono, fontSize: 11 }} fill="#9c968e">
        0
      </text>
      <text x={418} y={90} style={{ ...mono, fontSize: 11 }} fill="#0076ff">
        1
      </text>

      <NodeBox cx={250} cy={118} label="…" />
      <NodeBox cx={470} cy={118} label="…" hot />

      <line x1="470" y1="134" x2="410" y2="172" stroke="#0076ff" strokeWidth="2" />
      <line x1="470" y1="134" x2="530" y2="172" stroke="#c9c4bc" strokeWidth="1.5" />
      <text x={416} y={162} style={{ ...mono, fontSize: 11 }} fill="#0076ff">
        opposite bit
      </text>

      <NodeBox cx={410} cy={190} label="5" hot />
      <NodeBox cx={530} cy={190} label="?" />

      <rect x={40} y={228} width={640} height={34} fill="rgba(255,255,255,0.75)" stroke="#e6e1d8" />
      <text x={56} y={250} style={mono} fill="#17161a">
        x = 3 · prefer opposite bits · return array value 5 (not the XOR score)
      </text>
    </svg>
  );
}

export function StringSwapDiagram() {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label="Non-adjacent swaps on abcd">
      <defs>
        <linearGradient id="loopWashSwap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashSwap)" />
      <circle cx="70" cy="210" r="54" fill="rgba(110,180,248,0.14)" />
      <circle cx="660" cy="48" r="48" fill="rgba(253,136,47,0.12)" />

      <text x={40} y={36} style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        s = a b c d · chosen swaps cannot touch
      </text>

      {/* original */}
      <Letter x={56} y={72} ch="a" />
      <Letter x={108} y={72} ch="b" />
      <Letter x={160} y={72} ch="c" />
      <Letter x={212} y={72} ch="d" />
      <text x={270} y={92} style={mono} fill="#9c968e">
        no swap → abcd
      </text>

      {/* swap 0 */}
      <Letter x={56} y={128} ch="b" hot />
      <Letter x={108} y={128} ch="a" hot />
      <Letter x={160} y={128} ch="c" />
      <Letter x={212} y={128} ch="d" />
      <text x={270} y={148} style={mono} fill="#0062d6">
        swap i=0 → bacd
      </text>

      {/* swap 0 and 2 */}
      <Letter x={56} y={184} ch="b" hot />
      <Letter x={108} y={184} ch="a" hot />
      <Letter x={160} y={184} ch="d" hot />
      <Letter x={212} y={184} ch="c" hot />
      <text x={270} y={204} style={mono} fill="#0062d6">
        swap i=0 and i=2 → badc
      </text>

      <rect x={40} y={228} width={640} height={28} fill="rgba(255,255,255,0.75)" stroke="#e6e1d8" />
      <text x={56} y={247} style={mono} fill="#17161a">
        5 distinct · equal letters skip the swap branch · dp[i]=dp[i+1]+[≠]dp[i+2]
      </text>
    </svg>
  );
}

export function GcdPartitionDiagram() {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label="Prime components for GCD-1 partition">
      <defs>
        <linearGradient id="loopWashGcd" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="50%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashGcd)" />
      <circle cx="90" cy="40" r="48" fill="rgba(110,180,248,0.14)" />
      <circle cx="640" cy="220" r="56" fill="rgba(253,136,47,0.12)" />

      <text x={40} y={34} style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        a = [2, 3, 5] · primes stay independent
      </text>

      <PrimeChip cx={120} cy={100} label="2" />
      <PrimeChip cx={240} cy={100} label="3" />
      <PrimeChip cx={360} cy={100} label="5" />

      <text x={420} y={96} style={mono} fill="#0062d6">
        k = 3 components
      </text>
      <text x={420} y={116} style={mono} fill="#6f6a63">
        2³ − 2 = 6 ordered
      </text>

      <text x={40} y={168} style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        a = [2, 4, 6, 3] · shared primes glue into one component
      </text>

      <PrimeChip cx={120} cy={214} label="2" hot />
      <line x1="148" y1="214" x2="192" y2="214" stroke="#0076ff" strokeWidth="2" />
      <PrimeChip cx={220} cy={214} label="3" hot />
      <text x={280} y={210} style={mono} fill="#17161a">
        k = 1 → 2¹ − 2 = 0
      </text>
      <text x={280} y={230} style={mono} fill="#6f6a63">
        no valid non-empty split
      </text>
    </svg>
  );
}

export function SpecialSubseqDiagram() {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label="Assign bits to alternating packets">
      <defs>
        <linearGradient id="loopWashSpec" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashSpec)" />
      <circle cx="80" cy="210" r="50" fill="rgba(110,180,248,0.14)" />
      <circle cx="650" cy="50" r="46" fill="rgba(253,136,47,0.12)" />

      <text x={40} y={36} style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        input = 0 0 1 0 0 · special packets must alternate
      </text>

      {["0", "0", "1", "0", "0"].map((ch, i) => (
        <Letter key={i} x={48 + i * 52} y={60} ch={ch} hot={i === 2} />
      ))}

      <text x={40} y={140} style={mono} fill="#0062d6">
        packet A: 0 → (stuck on second 0) …
      </text>
      <text x={40} y={164} style={mono} fill="#0062d6">
        packet B: 0 1 0
      </text>
      <text x={40} y={188} style={mono} fill="#0062d6">
        packet C: 0
      </text>

      <rect x={40} y={220} width={640} height={30} fill="rgba(255,255,255,0.75)" stroke="#e6e1d8" />
      <text x={56} y={240} style={mono} fill="#17161a">
        answer 3 · reuse opposite end-bit · else open a new packet
      </text>
    </svg>
  );
}

export function NetworkRecoveryDiagram() {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label="BFS recovery rings from company">
      <defs>
        <linearGradient id="loopWashNet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="50%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashNet)" />
      <circle cx="100" cy="40" r="48" fill="rgba(110,180,248,0.14)" />
      <circle cx="640" cy="220" r="54" fill="rgba(253,136,47,0.12)" />

      <text x={40} y={32} style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        company = 1 · recover by hops, then by id
      </text>

      <Node cx={120} cy={120} label="1" />
      <line x1="140" y1="120" x2="220" y2="120" stroke="#0076ff" strokeWidth="2" />
      <Node cx={250} cy={120} label="2" />
      <line x1="270" y1="108" x2="340" y2="72" stroke="#c9c4bc" strokeWidth="1.75" />
      <line x1="270" y1="132" x2="340" y2="168" stroke="#c9c4bc" strokeWidth="1.75" />
      <Node cx={370} cy={70} label="3" />
      <Node cx={370} cy={170} label="4" />

      <rect x={460} y={70} width={220} height={110} fill="rgba(255,255,255,0.78)" stroke="#e6e1d8" />
      <text x={476} y={98} style={mono} fill="#6f6a63">
        dist 1 → 2
      </text>
      <text x={476} y={122} style={mono} fill="#6f6a63">
        dist 2 → 3, then 4
      </text>
      <text x={476} y={154} style={{ ...mono, fontWeight: 600 }} fill="#0062d6">
        order [2, 3, 4]
      </text>

      <rect x={40} y={220} width={640} height={30} fill="rgba(255,255,255,0.75)" stroke="#e6e1d8" />
      <text x={56} y={240} style={mono} fill="#17161a">
        exclude company · drop unreachable isolates
      </text>
    </svg>
  );
}

export function GrossValueDiagram() {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label="Four signed segments from three cuts">
      <defs>
        <linearGradient id="loopWashGross" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashGross)" />
      <circle cx="80" cy="210" r="50" fill="rgba(110,180,248,0.14)" />
      <circle cx="650" cy="50" r="48" fill="rgba(253,136,47,0.12)" />

      <text x={40} y={34} style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        arr = [-5, 3, 9, 4] · cuts i=0, j=1, k=4
      </text>

      {[
        { x: 48, w: 70, label: "+ ∅", sub: "seg(0,i)", hot: false },
        { x: 128, w: 100, label: "− (−5)", sub: "seg(i,j)", hot: true },
        { x: 238, w: 220, label: "+ (3+9+4)", sub: "seg(j,k)", hot: true },
        { x: 468, w: 90, label: "− ∅", sub: "seg(k,n)", hot: false },
      ].map((b) => (
        <g key={b.sub}>
          <rect
            x={b.x}
            y={70}
            width={b.w}
            height={72}
            fill={b.hot ? "#eef5ff" : "rgba(255,255,255,0.92)"}
            stroke={b.hot ? "#0076ff" : "#c9c4bc"}
            strokeWidth={b.hot ? 1.75 : 1.25}
          />
          <text
            x={b.x + b.w / 2}
            y={102}
            textAnchor="middle"
            style={{ ...mono, fontSize: 14, fontWeight: 600 }}
            fill="#17161a"
          >
            {b.label}
          </text>
          <text x={b.x + b.w / 2} y={124} textAnchor="middle" style={{ ...mono, fontSize: 10 }} fill="#9c968e">
            {b.sub}
          </text>
        </g>
      ))}

      {[0, 1, 4].map((c, idx) => (
        <g key={c}>
          <line
            x1={48 + (c === 0 ? 0 : c === 1 ? 80 : 390)}
            y1={70}
            x2={48 + (c === 0 ? 0 : c === 1 ? 80 : 390)}
            y2={158}
            stroke="#fd882f"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <text
            x={40 + (c === 0 ? 8 : c === 1 ? 88 : 398)}
            y={178}
            style={{ ...mono, fontSize: 11, fontWeight: 600 }}
            fill="#e26512"
          >
            cut {["i", "j", "k"][idx]}={c}
          </text>
        </g>
      ))}

      <rect x={40} y={200} width={640} height={44} fill="rgba(255,255,255,0.75)" stroke="#e6e1d8" />
      <text x={56} y={227} style={mono} fill="#17161a">
        gross = 0 − (−5) + 16 − 0 = 21 · fix j, max pref on both sides
      </text>
    </svg>
  );
}

function AmazonBoard({
  title,
  lines,
  aria,
}: {
  title: string;
  lines: string[];
  aria: string;
}) {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label={aria}>
      <defs>
        <linearGradient id="loopWashAmazon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashAmazon)" />
      <circle cx="70" cy="210" r="48" fill="rgba(110,180,248,0.14)" />
      <circle cx="660" cy="48" r="46" fill="rgba(253,136,47,0.12)" />
      <text x={40} y={40} style={{ ...mono, fontSize: 13, fontWeight: 600 }} fill="#17161a">
        {title}
      </text>
      {lines.map((line, i) => (
        <text key={line} x={40} y={88 + i * 36} style={{ ...mono, fontSize: 14 }} fill="#3d3a36">
          {line}
        </text>
      ))}
    </svg>
  );
}

export function AmazonMemoryDiagram() {
  return (
    <AmazonBoard
      aria="Sort chapters descending to maximize sum of prefix sums"
      title="Amazon_OA.pdf · memory = [3, 4, 5]"
      lines={[
        "all 6 orders listed in PDF — best [5,4,3]",
        "prefixes [5, 9, 12] → score 26",
        "PDF typo: writes 3+7+12=21 (true 22)",
      ]}
    />
  );
}

export function AmazonParcelsDiagram() {
  return (
    <AmazonBoard
      aria="Binary search the minimized maximum parcel load"
      title="Amazon_OA.pdf · parcels=[7,5,1,9,1] · extra=25"
      lines={[
        "extras [3,4,9,1,8] → totals [10,9,10,10,9]",
        "minimax load = 10",
        "binary-search smallest feasible M",
      ]}
    />
  );
}

export function AmazonBoxesDiagram() {
  return (
    <AmazonBoard
      aria="Balance piles to floor and ceil of average"
      title="Amazon_OA.pdf · boxes=[5,5,8,7] → [6,6,7,6]"
      lines={[
        "sum 25 · n=4 → heights 6 and 7 · d=1",
        "two moves from tall piles",
        "ops = excess above assigned targets",
      ]}
    />
  );
}

export function AmazonWinnersDiagram() {
  return (
    <AmazonBoard
      aria="Three-round booster duel needing two wins"
      title="Amazon_OA.pdf · X=[9,5,11] vs Y=[7,12,3]"
      lines={[
        "X vs [3,7,12] with [11,9,5] → 2 wins",
        "exists rearrangements on both sides",
        "count players who beat every opponent",
      ]}
    />
  );
}

export function AmazonPowerDiagram() {
  return (
    <AmazonBoard
      aria="Sum adjacent drops to make array non-decreasing"
      title="Amazon_OA.pdf · power=[3,4,1,6,2]"
      lines={[
        "+3 on [2..4] → [3,4,4,9,5]",
        "+4 on [4..4] → [3,4,4,9,9]",
        "sum of x = 3+4 = 7",
      ]}
    />
  );
}

export function AmazonRewardsDiagram() {
  return (
    <AmazonBoard
      aria="Buy items; each purchase taxes remaining by 1"
      title="Amazon_OA.pdf · points=[5,2,2,3,1]"
      lines={[
        "buy idx 2 → 2; remain [4,1,0,2,0]",
        "buy idx 3 → 2; then idx 0 → 3",
        "total 2+2+3 = 7",
      ]}
    />
  );
}

export function AmazonLagDiagram() {
  return (
    <AmazonBoard
      aria="Sort centers and destinations then pair"
      title="Amazon_OA.pdf · center=[1,2,2] · dest=[5,2,4]"
      lines={[
        "pair 1→2, 2→4, 2→5",
        "|1−2|+|2−4|+|2−5| = 1+2+3 = 6",
        "function getMinDistance",
      ]}
    />
  );
}

export function AmazonMexDiagram() {
  return (
    <AmazonBoard
      aria="Possible MEX after capped increments"
      title="[0,2,2] · n=3 · +1 only if value < 2"
      lines={[
        "no ops → MEX 1 · grow 0→1 → MEX 0",
        "2 is frozen — cannot reach MEX 2+",
        "answer [0,1] · watch gaps when n−1 is present",
      ]}
    />
  );
}

export function ExtremumSubarrayDiagram() {
  return (
    <AmazonBoard
      aria="Count subarrays with exact min and max"
      title="a = [1, 3, 2, 4, 3] · max=4 · min=2"
      lines={[
        "1 is a wall (< min) → segment [3,2,4,3]",
        "good subarrays: [3,2,4], [2,4], [3,2,4,3], [2,4,3]",
        "answer 4",
      ]}
    />
  );
}

export function KnapsackMitmDiagram() {
  return (
    <AmazonBoard
      aria="Meet in the middle knapsack"
      title="cost [2,3,1] · profit [4,5,2] · budget 4"
      lines={[
        "items 1+2 → cost 4, profit 7 (best)",
        "items 0+2 → cost 3, profit 6",
        "n≤36 → split halves, Pareto the right",
      ]}
    />
  );
}

export function LayerBreachDiagram() {
  return (
    <AmazonBoard
      aria="Layer breach energy simulation"
      title="layers [5,8,1] · energies [4,2,1] · k=10"
      lines={[
        "start 0: 10→5 (≥4 ✓) then stuck on 8 → 1",
        "start 1: 10→2 (≥2 ✓) →1 (≥1 ✓) → 2",
        "start 2: 10→9 (≥1 ✓) → 1 · answer [1,2,1]",
      ]}
    />
  );
}

export function GoogleBinaryRootDiagram() {
  return (
    <AmazonBoard
      aria="Pick a binary-tree root in a deg-≤3 tree"
      title="star: center 1 — leaves 0,2,3"
      lines={[
        "deg(1)=3 → three children if rooted there ✗",
        "deg(leaf)=1 → valid binary root ✓",
        "answer = smallest leaf index 0",
      ]}
    />
  );
}

export function GoogleBwRootDiagram() {
  return (
    <AmazonBoard
      aria="Alternating black/white levels"
      title="colors W-B-W-W on the same star"
      lines={[
        "proper 2-coloring ⇒ alternating levels from any root",
        "still need deg(root) ≤ 2",
        "monochrome edge ⇒ return -1",
      ]}
    />
  );
}

export function GoogleRbwRootDiagram() {
  return (
    <AmazonBoard
      aria="Forward R-B-W level cycle"
      title="allowed: RBW · BWR · WRB  ·  banned: BRW mirror"
      lines={[
        "root color fixes phase on cycle R→B→W",
        "BFS: color[v] == cycle[(phase + dist) % 3]",
        "siblings at the same depth must agree",
      ]}
    />
  );
}

export function HighLoadWindowDiagram() {
  return (
    <svg viewBox="0 0 720 268" className="h-auto w-full" role="img" aria-label="Sliding window high load ends">
      <defs>
        <linearGradient id="loopWashLoad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="268" fill="url(#loopWashLoad)" />
      <circle cx="70" cy="200" r="48" fill="rgba(110,180,248,0.14)" />
      <circle cx="660" cy="48" r="46" fill="rgba(253,136,47,0.12)" />

      <text x={40} y={34} style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        loads = [8, 14, 5, 17] · W = 2 · threshold = 10
      </text>

      {[8, 14, 5, 17].map((v, i) => (
        <g key={i}>
          <rect
            x={56 + i * 90}
            y={70}
            width={72}
            height={56}
            fill={i === 1 || i === 3 ? "#eef5ff" : "rgba(255,255,255,0.92)"}
            stroke={i === 1 || i === 3 ? "#0076ff" : "#c9c4bc"}
            strokeWidth={i === 1 || i === 3 ? 1.75 : 1.25}
          />
          <text
            x={92 + i * 90}
            y={104}
            textAnchor="middle"
            style={{ ...mono, fontSize: 16, fontWeight: 600 }}
            fill="#17161a"
          >
            {v}
          </text>
          <text x={92 + i * 90} y={148} textAnchor="middle" style={{ ...mono, fontSize: 11 }} fill="#9c968e">
            i={i}
          </text>
        </g>
      ))}

      <text x={40} y={184} style={mono} fill="#0062d6">
        [0,1] avg 11 → emit 1 · [1,2] avg 9.5 skip · [2,3] avg 11 → emit 3
      </text>

      <rect x={40} y={214} width={640} height={36} fill="rgba(255,255,255,0.75)" stroke="#e6e1d8" />
      <text x={56} y={237} style={mono} fill="#17161a">
        answer [1, 3] · compare sum &gt; threshold × W (strict)
      </text>
    </svg>
  );
}

export function MsDollarSepDiagram() {
  return (
    <svg viewBox="0 0 720 220" className="h-auto w-full" role="img" aria-label="Dollar separators on aabcba">
      <defs>
        <linearGradient id="loopWashDollar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="220" fill="url(#loopWashDollar)" />
      <circle cx="80" cy="40" r="48" fill="rgba(110,180,248,0.14)" />
      <circle cx="640" cy="180" r="56" fill="rgba(253,136,47,0.1)" />

      {[
        { ch: "a", x: 80 },
        { ch: "a", x: 140 },
        { ch: "b", x: 200 },
        { ch: "c", x: 260 },
        { ch: "b", x: 320 },
        { ch: "a", x: 380 },
      ].map((cell) => (
        <Letter key={`${cell.ch}-${cell.x}`} x={cell.x} y={56} ch={cell.ch} />
      ))}

      <text x={118} y={48} textAnchor="middle" style={{ ...mono, fontSize: 14, fontWeight: 700 }} fill="#0076ff">
        $
      </text>
      <text x={238} y={48} textAnchor="middle" style={{ ...mono, fontSize: 14, fontWeight: 700 }} fill="#0076ff">
        $
      </text>
      <text x={118} y={130} textAnchor="middle" style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        after 1
      </text>
      <text x={238} y={130} textAnchor="middle" style={{ ...mono, fontSize: 11 }} fill="#6f6a63">
        after 3
      </text>

      <rect x={40} y={156} width={640} height={40} fill="rgba(255,255,255,0.78)" stroke="#e6e1d8" />
      <text x={56} y={181} style={mono} fill="#17161a">
        a$ab$cba · two cuts · every repeated letter is split → answer 2
      </text>
    </svg>
  );
}

export function MsSameSumDiagram() {
  return (
    <svg viewBox="0 0 720 220" className="h-auto w-full" role="img" aria-label="Same-sum end moves">
      <defs>
        <linearGradient id="loopWashMoves" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3f7fd" />
          <stop offset="55%" stopColor="#fbfcfe" />
          <stop offset="100%" stopColor="#fff6ef" />
        </linearGradient>
      </defs>
      <rect width="720" height="220" fill="url(#loopWashMoves)" />
      <circle cx="680" cy="36" r="44" fill="rgba(110,180,248,0.14)" />

      {[3, 1, 5, 3, 3, 4, 2].map((v, i) => (
        <g key={i}>
          <rect
            x={56 + i * 56}
            y={52}
            width={48}
            height={48}
            fill={i >= 5 ? "#eef5ff" : "rgba(255,255,255,0.92)"}
            stroke={i >= 5 ? "#0076ff" : "#c9c4bc"}
            strokeWidth={i >= 5 ? 1.75 : 1.25}
          />
          <text
            x={80 + i * 56}
            y={82}
            textAnchor="middle"
            style={{ ...mono, fontSize: 16, fontWeight: 600 }}
            fill="#17161a"
          >
            {v}
          </text>
        </g>
      ))}

      <text x={56} y={140} style={mono} fill="#0062d6">
        move 1 · last two 4+2 = 6
      </text>
      <text x={56} y={162} style={mono} fill="#6f6a63">
        then first+last 3+3 = 6 · then first two 1+5 = 6 → 3 moves
      </text>
      <rect x={40} y={176} width={640} height={28} fill="rgba(255,255,255,0.75)" stroke="#e6e1d8" />
      <text x={56} y={195} style={mono} fill="#17161a">
        lock sum on first move · only end-pairs that match
      </text>
    </svg>
  );
}

function Letter({ x, y, ch, hot }: { x: number; y: number; ch: string; hot?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={40}
        height={40}
        fill={hot ? "#eef5ff" : "rgba(255,255,255,0.92)"}
        stroke={hot ? "#0076ff" : "#c9c4bc"}
        strokeWidth={hot ? 1.75 : 1.25}
      />
      <text
        x={x + 20}
        y={y + 26}
        textAnchor="middle"
        style={{ ...mono, fontSize: 16, fontWeight: 600 }}
        fill="#17161a"
      >
        {ch}
      </text>
    </g>
  );
}

function PrimeChip({ cx, cy, label, hot }: { cx: number; cy: number; label: string; hot?: boolean }) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={22}
        fill={hot ? "#eef5ff" : "rgba(255,255,255,0.92)"}
        stroke={hot ? "#0076ff" : "#17161a"}
        strokeWidth={hot ? 1.75 : 1.5}
      />
      <text x={cx} y={cy + 5} textAnchor="middle" style={{ ...mono, fontSize: 14, fontWeight: 600 }} fill="#17161a">
        {label}
      </text>
    </g>
  );
}

const mono = {
  fontSize: 12,
  fontFamily: "var(--font-loop-mono, ui-monospace), SFMono-Regular, Menlo, monospace",
} as const;

function Node({ cx, cy, label }: { cx: number; cy: number; label: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={20} fill="rgba(255,255,255,0.92)" stroke="#17161a" strokeWidth="1.5" />
      <text x={cx} y={cy + 4} textAnchor="middle" style={{ ...mono, fontSize: 13, fontWeight: 600 }} fill="#17161a">
        {label}
      </text>
    </g>
  );
}

function Weight({ x, y, text, hot }: { x: number; y: number; text: string; hot?: boolean }) {
  return (
    <g>
      <rect
        x={x - 11}
        y={y - 10}
        width={22}
        height={18}
        fill={hot ? "#eef5ff" : "rgba(255,255,255,0.9)"}
        stroke={hot ? "#0076ff" : "#e6e1d8"}
      />
      <text x={x} y={y + 3} textAnchor="middle" style={{ ...mono, fontSize: 11 }} fill="#17161a">
        {text}
      </text>
    </g>
  );
}

function NodeBox({
  cx,
  cy,
  label,
  hot,
}: {
  cx: number;
  cy: number;
  label: string;
  hot?: boolean;
}) {
  return (
    <g>
      <rect
        x={cx - 26}
        y={cy - 14}
        width={52}
        height={28}
        fill={hot ? "#eef5ff" : "rgba(255,255,255,0.92)"}
        stroke={hot ? "#0076ff" : "#c9c4bc"}
        strokeWidth={hot ? 1.75 : 1.25}
      />
      <text x={cx} y={cy + 4} textAnchor="middle" style={{ ...mono, fontSize: 12 }} fill="#17161a">
        {label}
      </text>
    </g>
  );
}
