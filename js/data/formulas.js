/* ============================================================
   data/formulas.js — the formula sheet and its flash cards.

   Built from the mentor's formula booklet (Mining Gyan), rewritten as
   flash cards: one idea per card, symbols explained in `note`, and a
   memory hook in `tip` where one helps. Cards marked src: 'added' are
   not in the booklet; they cover topics it skips (or a formula GATE
   has asked that it leaves out). Rock mechanics is left out because
   geomechanics is not tracked.

   One entry per topic, keyed by the topic's exact name in seed.js.
     q     what the card asks
     a     the answer, as HTML (<sup>, <sub>, <i>)
     note  optional: symbols, units, conditions
     tip   optional: a way to remember it
     src   'added' for cards that are not from the booklet
   A topic with no cards has no flash-card gate; its Formula column is
   ticked by hand like any other.

   Where the booklet has a slip, the card says so in its note:
   line-source noise (−8, not −11), Taylor's rule (life, not
   production), sin x/x as x → ∞ (0, not 1).
   ============================================================ */
window.OS = window.OS || {};

OS.FORMULA_MOCK = false;

OS.FORMULAS = {
  "GA — Quantitative and analytical reasoning": [
    { q: "Simple interest and compound amount", a: "SI = PRT/100 &nbsp;·&nbsp; A = P(1 + r/100)<sup>n</sup>", src: "added" },
    { q: "Work: A alone takes a days, B alone b days — together?", a: "T = ab / (a + b)", src: "added" },
    { q: "Permutations and combinations of r from n", a: "<sup>n</sup>P<sub>r</sub> = n!/(n−r)! &nbsp;·&nbsp; <sup>n</sup>C<sub>r</sub> = n!/(r!(n−r)!)", src: "added" }
  ],
  "Linear algebra — determinants, rank, inverse, linear systems, eigenvalues": [
    { q: "Inverse through the adjoint", a: "A<sup>−1</sup> = adj A / |A| · A · adj A = |A| I · (adj A)<sup>−1</sup> = A / |A|" },
    { q: "Determinant rules", a: "Swap two rows: sign flips · one row × k: |A| × k · whole n×n matrix × k: k<sup>n</sup>|A|" },
    { q: "Rank facts", a: "rank(kA) = rank(A) = rank(AA<sup>T</sup>) · rank(A<sub>m×n</sub>) ≤ min(m, n) · rank(AB) ≤ min(rank A, rank B) · |A| ≠ 0 ⇔ rank n" },
    { q: "AX = b: when is there a solution?", a: "ρ(A|b) ≠ ρ(A): none · ρ(A|b) = ρ(A) = n: unique · ρ(A|b) = ρ(A) &lt; n: infinitely many", tip: "Ranks differ → no way through." },
    { q: "AX = 0", a: "ρ(A) = n: only the zero solution · ρ(A) &lt; n: infinitely many · nullity = n − r" },
    { q: "Orthogonal and symmetric parts", a: "Orthogonal: AA<sup>T</sup> = I, so A<sup>T</sup> = A<sup>−1</sup> · any A = ½(A + A<sup>T</sup>) + ½(A − A<sup>T</sup>) (symmetric + skew)" },
    { q: "Rank and linear independence", a: "rank = n: the n vectors are independent · rank &lt; n: dependent" },
    { q: "Sum and product of the eigenvalues of A", a: "Σλ = trace(A) &nbsp;·&nbsp; Πλ = det(A)", src: "added" },
    { q: "Inverse of a 2×2 matrix [a b; c d]", a: "A<sup>−1</sup> = (1/(ad − bc)) · [d −b; −c a]", src: "added" },
    { q: "Cayley–Hamilton theorem", a: "Every square matrix satisfies its own characteristic equation: if |A − λI| = 0 gives p(λ), then p(A) = 0", src: "added" }
  ],
  "Calculus — limits, L’Hospital, partial derivatives, mean value, maxima/minima, Taylor, series": [
    { q: "Standard limits as x → 0", a: "sin x/x → 1 · tan x/x → 1 · ln(1+x)/x → 1 · (e<sup>x</sup> − 1)/x → 1 · (1 + x)<sup>1/x</sup> → e · (1 + ax)<sup>1/x</sup> → e<sup>a</sup> · x<sup>x</sup> → 1", note: "The booklet also lists sin x/x → 1 as x → ∞; that one is 0." },
    { q: "Limits as x → ∞ and x → a", a: "(1 + 1/x)<sup>x</sup> → e · (1 + a/x)<sup>x</sup> → e<sup>a</sup> · x<sup>1/x</sup> → 1 · (x<sup>n</sup> − a<sup>n</sup>)/(x − a) → n a<sup>n−1</sup> as x → a" },
    { q: "Maximum, minimum or inflection at x = a", a: "f′(a) = 0 and f″(a) &lt; 0: maximum · f′(a) = 0 and f″(a) &gt; 0: minimum · f″(a) = 0 and f‴(a) ≠ 0: inflection", tip: "Frown (−) at the top, smile (+) at the bottom." },
    { q: "Rolle's and the mean value theorems", a: "Rolle: f(a) = f(b) ⇒ f′(c) = 0 · Lagrange: f′(c) = [f(b) − f(a)]/(b − a) · Cauchy: f′(c)/g′(c) = [f(b) − f(a)]/[g(b) − g(a)]", note: "f continuous on [a, b], differentiable on (a, b), c inside." },
    { q: "Taylor series", a: "f(x + h) = f(x) + h f′(x) + h<sup>2</sup> f″(x)/2! + …" },
    { q: "L'Hôpital's rule", a: "For 0/0 or ∞/∞: lim f/g = lim f′/g′", src: "added" }
  ],
  "Vector calculus — gradient, divergence, curl": [
    { q: "Gradient, divergence, curl", a: "∇φ = φ<sub>x</sub>i + φ<sub>y</sub>j + φ<sub>z</sub>k · ∇·F = ∂F<sub>1</sub>/∂x + ∂F<sub>2</sub>/∂y + ∂F<sub>3</sub>/∂z · ∇×F = det[i j k; ∂x ∂y ∂z; F<sub>1</sub> F<sub>2</sub> F<sub>3</sub>]", tip: "Grad of a scalar is a vector; div of a vector is a scalar; curl of a vector is a vector." },
    { q: "What div and curl tell you", a: "div &gt; 0 source, &lt; 0 sink, = 0 solenoidal · curl = 0: irrotational (conservative)" },
    { q: "Identities that are always zero", a: "curl(grad f) = 0 · div(curl F) = 0", note: "div(grad f) = ∇<sup>2</sup>f; curl(curl F) = grad(div F) − ∇<sup>2</sup>F." },
    { q: "Unit normal and angle between surfaces", a: "N̂ = ∇f / |∇f| · cos θ = ∇f·∇g / (|∇f| |∇g|)" },
    { q: "Directional derivative", a: "D<sub>a</sub>f = ∇f · a / |a|", tip: "Gradient dotted with the unit direction." }
  ],
  "Differential equations — first order, higher order, Cauchy and Euler": [
    { q: "Integrating factor of dy/dx + P(x)y = Q(x)", a: "IF = e<sup>∫P dx</sup>; y·IF = ∫Q·IF dx + C", src: "added" },
    { q: "Order and degree of an ODE", a: "Order = highest derivative; degree = power of that derivative once the equation is free of radicals in derivatives", src: "added" },
    { q: "Cauchy–Euler equation x<sup>2</sup>y″ + axy′ + by = 0", a: "Put x = e<sup>z</sup> (or y = x<sup>m</sup>): m(m−1) + am + b = 0", src: "added" }
  ],
  "Probability — joint, conditional, Bayes and the four distributions": [
    { q: "Mean and variance of a random variable", a: "μ = E(X) = Σ x p(x) (or ∫ x f(x) dx) · Var(X) = E(X<sup>2</sup>) − [E(X)]<sup>2</sup>", note: "E(c) = c, E(aX) = aE(X).", tip: "\"Mean of the square minus square of the mean\"." },
    { q: "Binomial distribution", a: "P(x) = <sup>n</sup>C<sub>x</sub> p<sup>x</sup> q<sup>n−x</sup> · mean np · variance npq", tip: "Variance is always smaller than the mean (q &lt; 1)." },
    { q: "Poisson distribution", a: "P(x) = e<sup>−λ</sup> λ<sup>x</sup> / x! · mean = variance = λ", tip: "Poisson: one number, λ, does everything." },
    { q: "Normal distribution", a: "z = (x − μ)/σ · ±1σ: 68.27% · ±2σ: 95.45% · ±3σ: 99.73%", note: "Symmetric: mean = median = mode, P(Z &lt; 0) = ½.", tip: "68 – 95 – 99.7." },
    { q: "Exponential distribution", a: "f(x) = λe<sup>−λx</sup> · mean 1/λ · variance 1/λ<sup>2</sup>" },
    { q: "Bayes' theorem", a: "P(A<sub>i</sub>|B) = P(B|A<sub>i</sub>)P(A<sub>i</sub>) / Σ P(B|A<sub>j</sub>)P(A<sub>j</sub>)", src: "added" }
  ],
  "Statistics — descriptive, Pearson correlation, linear regression": [
    { q: "Median of n ordered items", a: "n odd: the ((n + 1)/2)th item · n even: average of the (n/2)th and (n/2 + 1)th items" },
    { q: "Mean, median and mode (empirical rule)", a: "Mode = 3 Median − 2 Mean" },
    { q: "Geometric and harmonic means", a: "GM = (x<sub>1</sub>x<sub>2</sub>…x<sub>n</sub>)<sup>1/n</sup> · 1/HM = (1/n) Σ 1/x<sub>i</sub>", tip: "AM ≥ GM ≥ HM." },
    { q: "Quartiles and quartile deviation", a: "Q<sub>1</sub> = ((n+1)/4)th item, Q<sub>3</sub> = (3(n+1)/4)th item · QD = (Q<sub>3</sub> − Q<sub>1</sub>)/2 · coefficient = (Q<sub>3</sub> − Q<sub>1</sub>)/(Q<sub>3</sub> + Q<sub>1</sub>)", note: "IQR = Q<sub>3</sub> − Q<sub>1</sub>." },
    { q: "Mean deviation, variance and CV", a: "MD = Σ|x − x̄| / n · σ<sup>2</sup> = Σ(x − x̄)<sup>2</sup> / (n − 1) · CV = σ/x̄ × 100", note: "Variance of 1…n is (n<sup>2</sup> − 1)/12. Mean of 1…n is (n + 1)/2." },
    { q: "Mean of grouped data by assumed mean", a: "x̄ = a + Σ f d / Σ f", note: "a = assumed mean, d = x − a." },
    { q: "Coefficient of determination from residuals", a: "r<sup>2</sup> = 1 − SS<sub>res</sub> / SS<sub>tot</sub>", src: "added" },
    { q: "Least-squares slope", a: "b = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)<sup>2</sup>; a = ȳ − b x̄", src: "added" }
  ],
  "Numerical methods — linear equations, interpolation, trapezoidal/Simpson, ODE steps": [
    { q: "Trapezoidal rule", a: "(h/2)[(y<sub>0</sub> + y<sub>n</sub>) + 2(y<sub>1</sub> + … + y<sub>n−1</sub>)]" },
    { q: "Simpson's ⅓ rule (n even)", a: "(h/3)[(y<sub>0</sub> + y<sub>n</sub>) + 4(odd y) + 2(even y)]", tip: "1-4-2-4-…-4-1." },
    { q: "Simpson's ⅜ rule (n a multiple of 3)", a: "(3h/8)[(y<sub>0</sub> + y<sub>n</sub>) + 3(y<sub>1</sub> + y<sub>2</sub> + y<sub>4</sub> + y<sub>5</sub> + …) + 2(y<sub>3</sub> + y<sub>6</sub> + …)]", note: "h = (b − a)/n.", tip: "1-3-3-2-3-3-…-1: every third ordinate gets 2." },
    { q: "Newton–Raphson iteration", a: "x<sub>n+1</sub> = x<sub>n</sub> − f(x<sub>n</sub>)/f′(x<sub>n</sub>)", src: "added" },
    { q: "Euler's method for y′ = f(x, y)", a: "y<sub>n+1</sub> = y<sub>n</sub> + h f(x<sub>n</sub>, y<sub>n</sub>)", src: "added" }
  ],
  "Fourier series": [
    { q: "Constant term of the Fourier series on (−π, π)", a: "a<sub>0</sub>/2 with a<sub>0</sub> = (1/π)∫ f(x) dx", src: "added" },
    { q: "Even and odd functions", a: "Even → cosine terms only; odd → sine terms only", src: "added" }
  ],
  "Minerals and rocks — classification, Mohs, metamorphism": [
    { q: "What each rock becomes when metamorphosed", a: "Limestone → marble · Sandstone / quartz → quartzite · Shale / mudstone → slate → phyllite → schist · Granite → gneiss · Gabbro → schist", tip: "\"Lime-Marble, Sand-Quartz, Shale-Slate, Granite-Gneiss\"." },
    { q: "Mohs scale, 1 to 10", a: "Talc, Gypsum, Calcite, Fluorite, Apatite, Orthoclase, Quartz, Topaz, Corundum, Diamond", src: "added" }
  ],
  "Explosives — types, strength, oxygen balance, initiation": [
    { q: "Oxygen balance of C<sub>a</sub>H<sub>b</sub>N<sub>c</sub>O<sub>d</sub>", a: "OB = d − 2a − b/2 (moles of O per mole) · as a %: OB × 16 / molecular weight × 100", tip: "Carbon takes 2 O each (CO<sub>2</sub>), hydrogen takes ½ each (H<sub>2</sub>O); whatever is left over is the balance." },
    { q: "Detonation pressure", a: "P = 0.25 ρ v<sup>2</sup>", note: "v = velocity of detonation. VOD is measured by the D'Autriche method." },
    { q: "Three parts of an explosive", a: "Oxidiser (NH<sub>4</sub>NO<sub>3</sub>, NaNO<sub>3</sub>) · fuel (fuel oil, carbon, Al) · sensitiser (nitroglycerine, or Al / MAN)" },
    { q: "Gunpowder recipe", a: "KNO<sub>3</sub> 75% · charcoal 15% · sulphur 10%", tip: "\"75 – 15 – 10\". Low explosives heave; high explosives shatter." },
    { q: "Slurry (water gel) ingredients", a: "Oxidiser AN/SN · cross-linker dichromate · gelling agent starch · fuel-sensitiser TNT, Al, sugar", note: "Specific gravity above 1. Emulsions: AN droplets in oil, sensitised by tiny air bubbles." },
    { q: "Inside a detonator", a: "Primary charge ASA (lead Azide, lead Styphnate, Aluminium) · base charge PETN", tip: "ASA starts it, PETN finishes it. Underground explosives must fire from a No. 6 detonator." },
    { q: "Diamond drill hole sizes", a: "NX &gt; BX &gt; AX &gt; EX", tip: "\"Never Buy Another Expensive\" — biggest first." },
    { q: "Relative bulk strength (vs ANFO)", a: "RBS = RWS × ρ<sub>exp</sub> / ρ<sub>ANFO</sub>", note: "RWS = Q<sub>exp</sub> / Q<sub>ANFO</sub> (heat of explosion per kg)", src: "added" },
    { q: "D'Autriche VOD test", a: "VOD<sub>exp</sub> = VOD<sub>fuse</sub> × L / (2a)", note: "L = length of explosive column between the fuse ends, a = offset of the mark from the fuse centre", src: "added" }
  ],
  "Blast design — pattern, powder factor, charge per delay": [
    { q: "Powder factor and specific charge", a: "Powder factor = rock broken / explosive used (m<sup>3</sup>/kg) · specific charge = explosive / rock (kg/m<sup>3</sup>)", tip: "They are reciprocals — check which way a question uses the word." },
    { q: "When does a charge act as a spherical charge?", a: "When L / D ≤ 6 (charge length up to six diameters)", note: "VCR stopes use this." },
    { q: "Firing order in a heading", a: "Cut holes → easers → trimmers", note: "Cut opens a free face, easers enlarge, trimmers shape the profile." },
    { q: "Volume broken per hole in bench blasting", a: "V = B × S × H", src: "added" },
    { q: "Rock broken per round in a heading", a: "V = A × hole depth × pull factor; loose volume × swell factor", src: "added" }
  ],
  "Ground vibration — scaled distance, PPV": [
    { q: "Square-root scaled distance", a: "SD = D / √Q<sub>max</sub>", note: "D = distance (m), Q<sub>max</sub> = maximum charge per delay (kg)", src: "added" },
    { q: "Predictor equation", a: "PPV = K (D/√Q)<sup>−β</sup>", src: "added" }
  ],
  "Underground drivages and development": [
    { q: "Advance per month", a: "Pull per round × rounds per shift × shifts per day × working days", src: "added" }
  ],
  "Levelling and RL — curvature, refraction, reciprocal": [
    { q: "Check on a level book", a: "ΣBS − ΣFS = last RL − first RL", tip: "Back sights add height, fore sights take it away." },
    { q: "Curvature correction", a: "C<sub>c</sub> = −0.0785 d<sup>2</sup> m", note: "d in km. Always subtract." },
    { q: "Refraction correction", a: "C<sub>r</sub> = +⅐ C<sub>c</sub> = +0.0112 d<sup>2</sup> m", tip: "Refraction undoes one-seventh of curvature." },
    { q: "Combined curvature and refraction", a: "C = −0.0673 d<sup>2</sup> m", tip: "0.0785 × 6/7 = 0.0673 — \"six-sevenths of curvature\"." },
    { q: "Distance to the visible horizon", a: "d = 3.855 √h km", note: "h in m. Two observers see each other up to 3.855(√h<sub>1</sub> + √h<sub>2</sub>)." },
    { q: "Reciprocal levelling: true difference of level", a: "H = [(h<sub>a</sub> − h<sub>b</sub>) + (h′<sub>a</sub> − h′<sub>b</sub>)] / 2", tip: "Average the two set-ups; curvature, refraction and collimation all cancel." },
    { q: "Collimation error from a reciprocal pair", a: "e = h<sub>b</sub> − (h<sub>a</sub> + H); inclination = tan<sup>−1</sup>(e/d)" },
    { q: "Sensitivity of a bubble tube", a: "α = l / R (one division length / radius of the tube)", note: "Angle the line of sight turns for one division of bubble movement." }
  ],
  "Theodolite and traversing — bearings, latitudes, closure": [
    { q: "Least count of a vernier", a: "LC = s / n", note: "s = smallest main-scale division, n = vernier divisions. Direct: (n−1) main = n vernier; retrograde: (n+1) main = n vernier." },
    { q: "True bearing from magnetic", a: "True = Magnetic ± declination (+ east, − west)" },
    { q: "Interior angle at a station", a: "Interior angle = back bearing of the previous line − fore bearing of the next line" },
    { q: "Latitude and departure of a line", a: "Lat = L cos θ · Dep = L sin θ", tip: "\"Lat\" goes with cos — north–south is the axis you measure θ from." },
    { q: "Closing error of a traverse", a: "e = √(e<sub>L</sub><sup>2</sup> + e<sub>D</sub><sup>2</sup>), direction θ = tan<sup>−1</sup>(e<sub>D</sub>/e<sub>L</sub>)" },
    { q: "Bowditch rule: correction to one side", a: "C<sub>L</sub> = ΣL × (l / Σl) · C<sub>D</sub> = ΣD × (l / Σl)", tip: "Share the misclosure in proportion to each side's length." }
  ],
  "Tacheometry": [
    { q: "Tacheometer distance, line of sight horizontal", a: "D = KS + C", note: "K = f/i (multiplying, usually 100), C = f + d (additive, 0 for anallactic)." },
    { q: "Inclined sight, staff vertical", a: "D = KS cos<sup>2</sup>θ + C cos θ · V = ½ KS sin 2θ + C sin θ", tip: "Distance takes cos², height takes ½ sin 2θ." },
    { q: "RL of the staff station, staff vertical", a: "Elevation: RL = HI + V − h · Depression: RL = HI − V − h", note: "h = middle-hair reading, HI = RL of the line of collimation." },
    { q: "Inclined sight, staff normal to the line of sight", a: "D = (KS + C) cos θ ± h sin θ · V = (KS + C) sin θ", note: "+ for elevation, − for depression; RL = HI ± V − h cos θ." }
  ],
  "Correlation and underground surveying": [
    { q: "Weisbach triangle: angle at the far wire", a: "sin β = (b / a) sin α", note: "α small angle at the instrument, a = wire separation, b = instrument to near wire", src: "added" }
  ],
  "Curves and contouring": [
    { q: "Five quantities of a simple curve (radius R, deflection Δ)", a: "Length = πRΔ/180 · Tangent = R tan(Δ/2) · Long chord = 2R sin(Δ/2) · Apex distance = R(sec(Δ/2) − 1) · Mid-ordinate = R(1 − cos(Δ/2))", tip: "Everything uses Δ/2 except the arc length." }
  ],
  "Methods of access and shaft sinking": [
    { q: "Raise vs winze", a: "Raise is driven up from a level; winze is sunk down from a level", tip: "Raise goes up, winze goes down — R before W, up before down." }
  ],
  "Drilling methods and machines": [
    { q: "Percussive drilling rate", a: "R = E f T<sub>r</sub> / (A × SE) m/min", note: "E = energy per blow, f = blows/min, T<sub>r</sub> = energy transfer ratio, A = hole area, SE = specific energy." },
    { q: "Rotary drilling rate", a: "R = V<sub>c</sub> n v / A m/min", note: "V<sub>c</sub> = rock broken per tooth impact, n = impacts per revolution, v = rev/min." },
    { q: "Bailing velocity of the flushing fluid", a: "U<sub>m</sub> = 264 ρ<sup>½</sup> d<sup>½</sup>", note: "ρ = rock density, d = mean chip size. Too slow wears the bit; too fast wears the rods and the hole wall." },
    { q: "Borehole deviation", a: "Measured by the etch method (hydrofluoric acid); corrected with a whipstock" }
  ],
  "Triangulation, errors and adjustments": [
    { q: "Weight of a sum or difference of two quantities", a: "w = 1 / (1/w<sub>1</sub> + 1/w<sub>2</sub>)", tip: "Weights combine like resistors in parallel." },
    { q: "Weight of kx and of x/k", a: "kx: w/k<sup>2</sup> · x/k: w k<sup>2</sup>" }
  ],
  "Photogrammetry and remote sensing": [
    { q: "Scale of a vertical photograph", a: "S = f / (H − h)", note: "Datum scale f/H; average scale f/(H − h<sub>avg</sub>).", tip: "Focal length over height above the ground." },
    { q: "Ground coordinates from photo coordinates", a: "X = x (H − h)/f · Y = y (H − h)/f; then L = √(ΔX<sup>2</sup> + ΔY<sup>2</sup>)" },
    { q: "Relief displacement", a: "d = r h / H", tip: "Taller objects and points further from the centre lean out more." }
  ],
  "Tape corrections — sag, pull, temperature, slope": [
    { q: "Slope correction", a: "C = h<sup>2</sup> / 2l (subtract)", tip: "From l − l cos θ ≈ l·θ²/2." },
    { q: "Temperature correction", a: "C = α (T<sub>m</sub> − T<sub>0</sub>) L", note: "Sign follows the temperature: hotter tape reads short, add." },
    { q: "Pull correction", a: "C<sub>p</sub> = (P − P<sub>0</sub>) L / (AE)", note: "Positive when pulled harder than standard." },
    { q: "Sag correction", a: "C<sub>s</sub> = L W<sup>2</sup> / 24 P<sup>2</sup> (always subtract)", note: "W = total weight of the tape span, P = pull." }
  ],
  "Force systems and equilibrium": [
    { q: "Conditions of equilibrium in a plane", a: "ΣF<sub>x</sub> = 0, ΣF<sub>y</sub> = 0, ΣM = 0", src: "added" },
    { q: "Lami's theorem", a: "P / sin α = Q / sin β = R / sin γ (each force over the sine of the angle opposite it)", src: "added" }
  ],
  "Trusses and frames": [
    { q: "A pin joint with two non-collinear members and no load", a: "Both members are zero-force members", src: "added" },
    { q: "Method of sections", a: "Cut ≤ 3 unknown members; take moments about the intersection of two of them", src: "added" }
  ],
  "Friction — blocks, inclines, belt friction": [
    { q: "Belt friction (capstan) equation", a: "T<sub>1</sub> / T<sub>2</sub> = e<sup>μθ</sup>", note: "θ in radians", src: "added" },
    { q: "Angle of repose", a: "tan φ = μ", src: "added" },
    { q: "Power transmitted by a belt", a: "P = (T<sub>1</sub> − T<sub>2</sub>) v", src: "added" }
  ],
  "Kinematics and dynamics of particles": [
    { q: "Uniformly accelerated motion", a: "v = u + at · s = ut + ½at<sup>2</sup> · v<sup>2</sup> = u<sup>2</sup> + 2as", src: "added" },
    { q: "Revolutions during uniform retardation", a: "N = (n<sub>1</sub> + n<sub>2</sub>) t / 2", src: "added" }
  ],
  "Beam analysis — shear force and bending moment": [
    { q: "Relation between load, shear and moment", a: "dV/dx = −w · dM/dx = V; M is maximum where V = 0", src: "added" },
    { q: "Simply supported, central load W, span L", a: "M<sub>max</sub> = WL/4", src: "added" }
  ],
  "Surface mining — benches, stripping ratio, haul roads": [
    { q: "Stripping ratio", a: "SR = volume of overburden / tonnes of ore", note: "Initial SR = A/B for the whole pit; incremental SR = A<sub>1</sub>/B<sub>1</sub> for the next slice." },
    { q: "Stripping ratio from a section", a: "Linear: SR = h<sub>1</sub> / (h<sub>2</sub> ρ) · Area: SR = A<sub>1</sub> / (A<sub>2</sub> ρ)", tip: "Waste on top, ore × density below." },
    { q: "Break-even stripping ratio", a: "BESR = (selling price − mining cost per tonne of ore) / stripping cost per m<sup>3</sup>", note: "The most overburden a tonne of ore can pay for. Below 1 the ore cannot pay for its waste." },
    { q: "Cone-shaped pit: radius at the surface", a: "R = H<sub>c</sub> / tan θ = h / tan θ + r", note: "Cone volume ⅓πR<sup>2</sup>H; the waste is the cone minus the ore cylinder πr<sup>2</sup>h." },
    { q: "Super-elevation of a curve", a: "e = v<sup>2</sup> / gR (as a fraction of the road width)" }
  ],
  "Surface equipment — shovel, dumper, dragline, surface miner": [
    { q: "Dozer blade capacity", a: "Q = ½ h<sup>2</sup> l", note: "h = blade height, l = blade length. The pile is a triangle h × h in section." },
    { q: "Bucket fill factor and swell factor", a: "Fill = volume actually in the bucket / bucket volume · Swell = bank density / loose density", note: "Bank = in place; loose = after blasting or loading." },
    { q: "Availability and utilisation", a: "Availability = (shift h − maintenance − breakdown) / shift h · Utilisation = (shift h − maintenance − breakdown − idle) / shift h", tip: "Utilisation also takes out idle time, so it is never above availability." },
    { q: "Shovel or dragline output per hour", a: "Q = (3600 / cycle s) × bucket × fill × utilisation", note: "Shovel cycle: dig → swing → dump → return." },
    { q: "Number of dumpers to keep a shovel busy", a: "N = dumper cycle time / loading time", src: "added" },
    { q: "Surface miner output", a: "Q = drum width × cut depth × cutting speed × density", src: "added" }
  ],
  "Bord and pillar — development and depillaring": [
    { q: "Extraction ratio in development", a: "e = 1 − (w<sub>p</sub>/C)<sup>2</sup>", note: "w<sub>p</sub> = pillar width, C = centre-to-centre distance", src: "added" },
    { q: "Coal in a pillar", a: "tonnes = (C − w<sub>g</sub>)<sup>2</sup> × height × density", src: "added" }
  ],
  "Longwall — shearer, AFC, shields": [
    { q: "Shearer production rate", a: "Q = web depth × seam height × haulage speed × density", src: "added" },
    { q: "AFC capacity", a: "Q = A × v × density (× loading factor)", src: "added" }
  ],
  "Metal mining — open, supported and caving stopes": [
    { q: "Shrinkage stoping: ore drawn each cycle", a: "About 30–40% of each blast (the swell); the rest stays as the working floor", src: "added" },
    { q: "Dilution", a: "Waste mined / (ore + waste mined) × 100", src: "added" }
  ],
  "Wire ropes and winding systems": [
    { q: "Koepe (friction) winder", a: "T<sub>1</sub> / T<sub>2</sub> ≤ e<sup>μθ</sup> · power = (T<sub>1</sub> − T<sub>2</sub>) v", note: "θ = angle of wrap in radians.", tip: "Same capstan law as a belt on a pulley." }
  ],
  "Haulage, locomotives and conveyors": [
    { q: "Rope haulage pull up a gradient", a: "F = (m<sub>tubs</sub> + m<sub>rope</sub>) g (i + μ)", note: "i = gradient (sin θ ≈ 1/n for 1 in n), μ = friction or rolling resistance." },
    { q: "Locomotive tractive effort and drawbar pull", a: "Tractive effort = adhesive weight × μ · drawbar pull = tractive effort − force to move the loco itself", note: "The loco's own rolling and gradient resistance is what is taken away." },
    { q: "Belt conveyor capacity", a: "Q = 3.6 A v ρ (t/h)", note: "A in m<sup>2</sup>, v in m/s, ρ in kg/m<sup>3</sup>", src: "added" }
  ],
  "Face machinery — continuous miner, SDL, LHD, roadheader": [
    { q: "Continuous miner output per cut", a: "tonnes = width × height × web × density", src: "added" },
    { q: "Shuttle-car-limited output", a: "Q = car capacity × 60 / cycle time (per car)", src: "added" }
  ],
  "Mine pumps — head, power, specific speed, affinity laws": [
    { q: "Head developed by one impeller stage", a: "H = η u (u − v cot θ) / g", note: "u = πDN/60 (tip speed), v = Q / 2πrw (radial velocity), θ = blade tip angle, η = manometric efficiency." },
    { q: "Pipe friction head (Darcy)", a: "h<sub>f</sub> = 4 f l v<sup>2</sup> / 2 g d", tip: "\"Four-F-L-V-squared over two-G-D\"." },
    { q: "Pump and motor power", a: "Pump input = ρgQH / η<sub>pump</sub> · motor input = ρgQH / (η<sub>motor</sub> η<sub>pump</sub>)", tip: "Every efficiency in the chain divides." },
    { q: "Reciprocating pump discharge", a: "Q = (π/4) D<sup>2</sup> × S × N × η<sub>v</sub> × number of pistons", note: "S = stroke length, N = strokes/min, η<sub>v</sub> = volumetric efficiency." },
    { q: "Continuity", a: "Q = A<sub>1</sub> v<sub>1</sub> = A<sub>2</sub> v<sub>2</sub>" }
  ],
  "Power — mechanical, hydraulic, compressed air, belts, gears": [
    { q: "Gear train", a: "D<sub>1</sub>/D<sub>2</sub> = T<sub>1</sub>/T<sub>2</sub> = N<sub>2</sub>/N<sub>1</sub>", tip: "Bigger gear, more teeth, slower turn." },
    { q: "Open and crossed belts: angle of contact", a: "Open: α = sin<sup>−1</sup>((r<sub>1</sub> − r<sub>2</sub>)/d), θ = 180° ∓ 2α · Crossed: α = sin<sup>−1</sup>((r<sub>1</sub> + r<sub>2</sub>)/d), θ = 180° + 2α on both", tip: "Open subtracts the radii, crossed adds them." },
    { q: "Belt drive", a: "T<sub>1</sub>/T<sub>2</sub> = e<sup>μθ</sup> · power = (T<sub>1</sub> − T<sub>2</sub>) v" }
  ],
  "Comminution — crushers and grinding mills": [
    { q: "Reduction ratio", a: "R = F<sub>80</sub> / P<sub>80</sub>", src: "added" },
    { q: "Bond's law", a: "W = 10 W<sub>i</sub> (1/√P<sub>80</sub> − 1/√F<sub>80</sub>)", src: "added" }
  ],
  "Mine atmosphere and gases": [
    { q: "Composition of dry air by volume", a: "O<sub>2</sub> 20.95% · N<sub>2</sub> 78.09% · CO<sub>2</sub> 0.03% · Ar and others 0.93%", note: "By weight O<sub>2</sub> 23.15%, N<sub>2</sub> 76%. Molecular weight of air 28.96.", tip: "\"21 – 78 – a pinch of CO<sub>2</sub>\"." },
    { q: "The damps", a: "Firedamp CH<sub>4</sub> · Whitedamp CO · Stinkdamp H<sub>2</sub>S · Blackdamp CO<sub>2</sub> + excess N<sub>2</sub> · Afterdamp = gases left after an explosion", tip: "Fire burns, white is the silent killer (CO), stink smells of eggs, black smothers." },
    { q: "Respiratory quotient", a: "RQ = CO<sub>2</sub> exhaled / O<sub>2</sub> consumed" },
    { q: "Fresh air needed to dilute a gas emission", a: "Q = 100q / (C<sub>p</sub> − C<sub>i</sub>) − q", note: "q = emission rate, C<sub>p</sub> = permissible %, C<sub>i</sub> = % already in the intake." },
    { q: "Gas balance across a district", a: "CH<sub>4</sub> in intake + CH<sub>4</sub> emitted = CH<sub>4</sub> in return" },
    { q: "CMR air quantity norms", a: "6 m<sup>3</sup>/min per person in the largest shift, or 2.5 m<sup>3</sup>/min per tonne of daily output — take the larger" },
    { q: "Air needed to keep O<sub>2</sub> above the limit", a: "Q = O<sub>2</sub> consumed / (fraction in intake − minimum fraction)", src: "added" },
    { q: "Stoichiometric methane in air", a: "CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O ⇒ 9.5% CH<sub>4</sub>", src: "added" }
  ],
  "Heat, humidity and cooling — psychrometry, Kata": [
    { q: "Kata cooling power", a: "H = F / t (mcal/cm<sup>2</sup>/s)", note: "F = Kata factor, t = seconds to cool from 38 to 35 °C", src: "added" },
    { q: "Wet bulb equals dry bulb means…", a: "Relative humidity = 100%", src: "added" }
  ],
  "Airflow — Atkinson, resistance, shock loss, equivalent orifice": [
    { q: "Atkinson's equation", a: "p = K S v<sup>2</sup> / A = K S Q<sup>2</sup> / A<sup>3</sup> = R Q<sup>2</sup>", note: "S = rubbing surface = perimeter × length.", tip: "Pressure goes with the square of quantity and the cube of area below." },
    { q: "Resistance of an airway", a: "R = K S / A<sup>3</sup> = K L P / A<sup>3</sup>", note: "K = fρ/8, the friction factor." },
    { q: "Shock loss as an equivalent length", a: "L<sub>eq</sub> = L + L<sub>in</sub>, from X<sub>sh</sub> · ½ρv<sup>2</sup> = K L<sub>in</sub> P v<sup>2</sup> / A", tip: "Turn each bend into extra straight airway, then use Atkinson." },
    { q: "Air power", a: "Power = p Q", tip: "Pressure × quantity, like voltage × current." },
    { q: "Equivalent orifice", a: "A = 1.19 / √R (m<sup>2</sup>)", tip: "\"One point one nine over root R\"." }
  ],
  "Natural ventilation pressure": [
    { q: "Natural ventilation pressure", a: "NVP = (ρ<sub>d</sub> − ρ<sub>u</sub>) g h", tip: "Heavy cold air in the downcast pushes light warm air up the upcast." },
    { q: "NVP from temperatures", a: "NVP = (P g h / 287.1) (1/T<sub>d</sub> − 1/T<sub>u</sub>)", note: "Temperatures in kelvin." },
    { q: "Density of moist air", a: "ρ = (P − 0.378 e) / (287.1 T) kg/m<sup>3</sup>", note: "e = vapour pressure, same units as P; T in kelvin." },
    { q: "Motive column", a: "h<sub>m</sub> = (ρ<sub>d</sub> − ρ<sub>u</sub>) h / ρ<sub>d</sub> = (T<sub>u</sub> − T<sub>d</sub>) h / T<sub>u</sub>" }
  ],
  "Fans — characteristics, fan laws, evasee, boosters": [
    { q: "Fan laws: powers of speed N, density ρ and diameter D", a: "Q ∝ N D<sup>3</sup> · p ∝ ρ N<sup>2</sup> D<sup>2</sup> · Power ∝ ρ N<sup>3</sup> D<sup>5</sup>", tip: "Speed counts 1-2-3; diameter counts 3-2-5; density only touches pressure and power." },
    { q: "Fan basics", a: "v = πDN/60 · Q = vA · velocity pressure = ½ρv<sup>2</sup> · Power = p × Q" }
  ],
  "Ventilation networks and regulators": [
    { q: "Resistances in series and in parallel", a: "Series: R = R<sub>1</sub> + R<sub>2</sub> + … · Parallel: 1/√R = 1/√R<sub>1</sub> + 1/√R<sub>2</sub> + …", tip: "Parallel uses square roots because p = RQ²: it is the quantities that add." },
    { q: "Booster fan pressure", a: "P<sub>b</sub> = (R<sub>A</sub> / R<sub>T</sub>) × P<sub>m</sub>", note: "From P<sub>b</sub> = R<sub>A</sub>Q<sup>2</sup> and P<sub>m</sub> = R<sub>T</sub>Q<sup>2</sup>." },
    { q: "Sizing a regulator", a: "Find the extra resistance R the split needs, then its opening A = 1.19 / √R" }
  ],
  "Firedamp, Coward diagram and methane drainage": [
    { q: "Le Chatelier's rule for a gas mixture", a: "L<sub>mix</sub> = (V<sub>1</sub> + V<sub>2</sub> + …) / (V<sub>1</sub>/L<sub>1</sub> + V<sub>2</sub>/L<sub>2</sub> + …)", note: "V = % of each gas, L = its own limit (%). The answer is already in %." },
    { q: "Degree of gassiness of a coal seam", a: "I: &lt;0.1% CH<sub>4</sub> in return and &lt;1 m<sup>3</sup>/t · II: &gt;0.1% or 1–10 m<sup>3</sup>/t · III: &gt;10 m<sup>3</sup>/t", tip: "Read the per-tonne numbers as 1 and 10." }
  ],
  "Fires, spontaneous heating and explosions": [
    { q: "Graham's ratio", a: "GR = CO produced / O<sub>2</sub> consumed × 100", tip: "Rising GR in a sealed area means a fire still burns." },
    { q: "Oxygen deficiency in a sample", a: "0.265 N<sub>2</sub> − O<sub>2</sub>", src: "added" },
    { q: "Foam extinguisher chemicals", a: "NaHCO<sub>3</sub> and Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>", src: "added" }
  ],
  "Rescue apparatus": [
    { q: "Oxygen duration of a cylinder", a: "t = V × p / consumption rate (V in L, p in bar, rate in L/min)", src: "added" }
  ],
  "Safety management plan and accident statistics": [
    { q: "Risk score in a DGMS safety management plan", a: "Consequence × Exposure × Probability", src: "added" },
    { q: "Injury rate per 1000 persons employed", a: "Rate = injuries × 1000 / average daily employment", src: "added" }
  ],
  "Mine legislation — CMR 2017, MMR, Mines Act": [
    { q: "Haulage rope recapping under CMR 2017", a: "At least once in every 6 months (GATE 2025, Q.25)", src: "added" }
  ],
  "Air pollution — AQI, dispersion, lapse rate, settling": [
    { q: "ppm to µg/m<sup>3</sup>", a: "µg/m<sup>3</sup> = ppm × molecular weight × 10<sup>3</sup> / 22.4 (at STP)", note: "24.45 L/mol at 25 °C." },
    { q: "Air Quality Index", a: "AQI = the highest of the sub-indices (SO<sub>2</sub>, NO<sub>2</sub>, O<sub>3</sub>, PM<sub>10</sub>, PM<sub>2.5</sub>, CO)", note: "0–50 good · 51–100 satisfactory · 101–200 moderate · 201–300 poor · 301–400 very poor · 401–500 severe." },
    { q: "Particulate sizes", a: "SPM &gt; 10 µm · PM<sub>10</sub>: 2.5–10 µm · PM<sub>2.5</sub>: ≤ 2.5 µm" },
    { q: "Stability from the lapse rate", a: "ELR &gt; 9.8 °C/km: unstable · = 9.8: neutral · &lt; 9.8: stable · temperature rising with height: inversion", tip: "Air cooling faster than a rising parcel lets the parcel keep rising." },
    { q: "Plume shapes", a: "Looping: unstable · Coning: slightly stable · Fanning: inversion · Fumigation: unstable below an inversion lid · Lofting: inversion below, unstable above · Trapping: inversions below and above the stack", tip: "Lofting is fumigation upside down." },
    { q: "Wind speed at height z", a: "u / u<sub>10</sub> = (z / 10)<sup>p</sup>" },
    { q: "Stokes settling velocity", a: "v = g d<sup>2</sup> (ρ<sub>p</sub> − ρ<sub>a</sub>) / 18 μ" },
    { q: "Box model: steady concentration", a: "C = q L / (u H)", note: "q = emission per unit area, L = length along the wind, u = wind speed, H = mixing height", src: "added" }
  ],
  "Water pollution — BOD, DO, hardness, treatment": [
    { q: "pH and pOH", a: "pH = −log[H<sup>+</sup>] · pH + pOH = 14 · [H<sup>+</sup>][OH<sup>−</sup>] = 10<sup>−14</sup>", note: "Drinking water: pH 6.5–8.5, turbidity 1–5 NTU." },
    { q: "Concentration after a discharge mixes with a river", a: "C = (C<sub>1</sub>Q<sub>1</sub> + C<sub>2</sub>Q<sub>2</sub>) / (Q<sub>1</sub> + Q<sub>2</sub>)", tip: "A flow-weighted average." },
    { q: "BOD from a diluted sample", a: "BOD<sub>5</sub> = (DO<sub>i</sub> − DO<sub>5</sub>) / m, with m = V<sub>sample</sub> / V<sub>bottle</sub>", tip: "Oxygen used, scaled back up by the dilution." },
    { q: "BOD exerted by day t", a: "BOD<sub>t</sub> = BOD<sub>0</sub>(1 − e<sup>−kt</sup>)", note: "BOD<sub>0</sub> = ultimate BOD. Temperature: k<sub>T</sub> = k<sub>20</sub> θ<sup>T−20</sup>." },
    { q: "Order of the oxygen demands", a: "ThOD &gt; COD &gt; BOD<sub>0</sub> &gt; BOD<sub>5</sub>", note: "COD uses K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub>. Oxygen deficit = saturation DO − actual DO." },
    { q: "Hardness as CaCO<sub>3</sub>", a: "H = [Ca<sup>2+</sup>] × 50/20 + [Mg<sup>2+</sup>] × 50/12", note: "Equivalent weights: CaCO<sub>3</sub> 50, Ca 20, Mg 12 (mg/L).", tip: "Ca × 2.5, Mg × 4.1." },
    { q: "Carbonate and non-carbonate hardness", a: "Carbonate = smaller of total hardness and alkalinity · Non-carbonate = total − carbonate", note: "Temporary = Ca/Mg carbonates and bicarbonates; permanent = sulphates and chlorides. TS = TDS + TSS." }
  ],
  "Dust and occupational diseases": [
    { q: "Maximum allowable concentration of respirable silica dust", a: "MAC = 10 / (% free silica) mg/m<sup>3</sup>", note: "Under CMR 2017 the numerator is 10 (it was 15 before)." }
  ],
  "Inundation and plug dams": [
    { q: "Plug length from shear", a: "L = p A / (τ × perimeter)", src: "added" }
  ],
  "Illumination": [
    { q: "Illuminance from a point source", a: "E = I cos θ / d<sup>2</sup>", src: "added" }
  ],
  "Noise pollution — combining levels, standards": [
    { q: "Sound pressure level and sound power level", a: "L<sub>p</sub> = 20 log(P / 2×10<sup>−5</sup> Pa) · L<sub>w</sub> = 10 log(W / 10<sup>−12</sup> W)", tip: "Pressure gets 20, power gets 10, because power ∝ pressure²." },
    { q: "Adding noise from several sources", a: "L = 10 log Σ 10<sup>L<sub>i</sub>/10</sup>", tip: "Two equal sources add 3 dB." },
    { q: "Time-weighted equivalent level", a: "L<sub>eq</sub> = 10 log Σ T<sub>i</sub> 10<sup>L<sub>i</sub>/10</sup>", note: "T<sub>i</sub> = fraction of the total time." },
    { q: "Day–night level", a: "L<sub>dn</sub> = 10 log [ (15 × 10<sup>L<sub>d</sub>/10</sup> + 9 × 10<sup>(L<sub>n</sub>+10)/10</sup>) / 24 ]", tip: "15 day hours, 9 night hours, night penalised by 10 dB." },
    { q: "Level at distance r from a source of power level L<sub>w</sub>", a: "Point source: L<sub>p</sub> = L<sub>w</sub> − 20 log r − 11 · Line source: L<sub>p</sub> = L<sub>w</sub> − 10 log r − 8", note: "The booklet prints −11 for the line source too; most texts use −8. Check with your mentor.", tip: "Point spreads over a sphere (20 log), line over a cylinder (10 log)." },
    { q: "Octave bands", a: "f<sub>n+1</sub> / f<sub>n</sub> = 2<sup>k</sup> · centre frequency = √(f<sub>l</sub> f<sub>u</sub>)", note: "Audible range 20 Hz – 20 kHz." }
  ],
  "DCF — NPV, IRR, payback, real vs nominal rates": [
    { q: "Future value of a one-time deposit", a: "FV = PV (1 + i)<sup>n</sup>", tip: "Compounding pushes money forward; discounting (÷) pulls it back." },
    { q: "Future and present value of a fixed yearly amount A", a: "FV = A [(1 + i)<sup>n</sup> − 1] / i · PV = A [(1 + i)<sup>n</sup> − 1] / [i (1 + i)<sup>n</sup>]" },
    { q: "Payback period", a: "Payback = initial investment / annual cash flow", note: "Cash flow = profit before depreciation, after tax." },
    { q: "Accounting rate of return", a: "ARR = average annual income after tax and depreciation / investment × 100" },
    { q: "IRR and profitability index", a: "IRR: the rate where NPV = 0 · PI = PV of inflows / PV of outflows (accept if PI &gt; 1)" },
    { q: "Real and nominal rates", a: "(1 + nominal) = (1 + real)(1 + inflation)" },
    { q: "Net present value", a: "NPV = Σ CF<sub>t</sub> / (1 + i)<sup>t</sup> − investment", src: "added" }
  ],
  "Depreciation and future worth": [
    { q: "Straight-line depreciation", a: "D = (FC − SV) / n per year · book value = FC − total depreciation so far" },
    { q: "Reducing-balance method", a: "SV = FC (1 − k)<sup>n</sup> ⇒ k = 1 − (SV / FC)<sup>1/n</sup>", note: "Book value after m years = FC (1 − k)<sup>m</sup>; depreciation in year m = FC (1 − k)<sup>m−1</sup> k." },
    { q: "Sum-of-the-years-digits, year m", a: "D<sub>m</sub> = (FC − SV) × (n − m + 1) / SOY, with SOY = n(n + 1)/2", tip: "Year 1 gets the biggest share, n/SOY." },
    { q: "Depletion per year", a: "Depletion = (cost of the resource / total estimated units) × units removed that year" },
    { q: "Break-even point", a: "Total revenue = fixed cost + variable cost" }
  ],
  "Sampling and average grade": [
    { q: "Composite grade of a borehole (or a cross-section)", a: "ḡ = Σ L<sub>i</sub> x<sub>i</sub> / Σ L<sub>i</sub>", tip: "Weight every grade by the length it stands for." },
    { q: "Inverse-distance and inverse-square weighting", a: "x̄ = Σ(x<sub>i</sub> / d<sub>i</sub>) / Σ(1 / d<sub>i</sub>) · x̄ = Σ(x<sub>i</sub> / d<sub>i</sub><sup>2</sup>) / Σ(1 / d<sub>i</sub><sup>2</sup>)" },
    { q: "Grade weighted by area and width (or thickness)", a: "ḡ = Σ g A w / Σ A w" }
  ],
  "Reserve estimation and geostatistics — variogram, kriging basics": [
    { q: "Semivariogram", a: "γ(h) = [1 / 2m(h)] Σ (g<sub>i</sub> − g<sub>j</sub>)<sup>2</sup>", note: "m(h) = number of pairs h apart. Without the ½ it is the variogram." },
    { q: "Spherical model", a: "γ(h) = C<sub>0</sub> + C<sub>1</sub>(1.5 h/a − 0.5 h<sup>3</sup>/a<sup>3</sup>) for h &lt; a; C<sub>0</sub> + C<sub>1</sub> beyond", note: "C<sub>0</sub> = nugget, C<sub>0</sub> + C<sub>1</sub> = sill, a = range." },
    { q: "Linear model with a sill", a: "γ(h) = C<sub>0</sub> + C<sub>1</sub>(h/a) up to the range, then C<sub>0</sub> + C<sub>1</sub>; covariance = sill − γ(h)" },
    { q: "Resource categories", a: "Inferred → not a reserve · Indicated → probable reserve only · Measured → probable or proved reserve" },
    { q: "Which technique for which job", a: "Lerchs–Grossmann: ultimate pit · Kriging: reserve estimation · Lane: cut-off grade · Taylor: mine life" }
  ],
  "Cut-off grade, grade–tonnage, dilution and recovery": [
    { q: "Effective (mill) grade", a: "Effective grade = ore grade × mill recovery" },
    { q: "Dilution", a: "% dilution = waste / (waste + ore) × 100" },
    { q: "Concentration factor and mass recovery", a: "CF = concentrate grade / (ore grade × recovery) · mass recovery = recovery × ore grade / concentrate grade", tip: "Mass recovery is 1/CF." },
    { q: "Break-even cut-off grade", a: "g<sub>c</sub> = cost per tonne / (price × recovery)", src: "added" },
    { q: "Metal recovered from a tonne of ore", a: "grade × recovery × 1000 kg", src: "added" }
  ],
  "Reliability — series, parallel, k-out-of-n, MTBF": [
    { q: "Failure rate and reliability", a: "λ = failures / operating hours · R(t) = e<sup>−λt</sup> · MTBF = 1/λ" },
    { q: "Series and parallel systems", a: "Series: R = R<sub>1</sub> × R<sub>2</sub> × … · Parallel: R = 1 − (1 − R<sub>1</sub>)(1 − R<sub>2</sub>)…", tip: "Series fails if any part fails; parallel only if every part fails." }
  ],
  "Linear programming": [
    { q: "Where the optimum of a linear programme lies", a: "At a corner of the feasible region — work out Z at every corner and pick the best", tip: "Graph the constraints, shade, then test the corners." }
  ],
  "Transportation and assignment problems": [
    { q: "Three ways to start a transportation problem", a: "North-west corner (top-left first) · Least cost (cheapest cell first) · Vogel (biggest penalty first)", note: "Penalty = difference between the two lowest costs in a row or column. Vogel usually lands closest to the optimum." },
    { q: "Allocations in a basic solution", a: "m + n − 1 (fewer = degenerate)" },
    { q: "Hungarian method", a: "Subtract row minima, then column minima; cover all zeros with the fewest lines; if lines &lt; n, adjust by the smallest uncovered number and repeat", note: "Unbalanced: add a dummy row or column of zeros. A forbidden pairing gets cost ∞." }
  ],
  "Network analysis — CPM, PERT, crashing": [
    { q: "PERT expected time, SD and variance", a: "t<sub>e</sub> = (a + 4m + b) / 6 · σ = (b − a) / 6 · σ<sup>2</sup> = ((b − a)/6)<sup>2</sup>", note: "a = optimistic, m = most likely, b = pessimistic.", tip: "\"One, four, one over six\"." },
    { q: "Spread of the whole project", a: "σ<sup>2</sup> = sum of the variances on the critical path; σ = its square root", tip: "Add variances, never standard deviations." },
    { q: "Critical path", a: "The longest path through the network; its activities have zero float (earliest = latest times)" }
  ],
  "Queuing — M/M/1 and M/M/s": [
    { q: "Traffic intensity and an idle server", a: "ρ = λ / μ · P<sub>0</sub> = 1 − ρ", note: "Arrivals Poisson (rate λ), service exponential (rate μ)." },
    { q: "M/M/1: numbers in the system and in the queue", a: "L<sub>s</sub> = λ / (μ − λ) · L<sub>q</sub> = λ<sup>2</sup> / [μ(μ − λ)]", tip: "L<sub>q</sub> = ρ × L<sub>s</sub>." },
    { q: "M/M/1: time in the system and in the queue", a: "W<sub>s</sub> = 1 / (μ − λ) · W<sub>q</sub> = λ / [μ(μ − λ)]", tip: "Little's law: L = λW for both." },
    { q: "M/M/1: other results", a: "P(n or more in the system) = ρ<sup>n</sup> · length of a non-empty queue = μ / (μ − λ)" }
  ],
  "Mine planning components, mine size and life, ultimate pit design": [
    { q: "Taylor's rule", a: "Life ≈ 0.2 × T<sup>¼</sup> years (T = reserve in tonnes) ⇒ production ≈ 5 T<sup>¾</sup> t/yr", note: "The booklet labels 0.2 T<sup>¼</sup> as production; it is the life in years.", tip: "Fourth root of the reserve, divided by five." }
  ],
  "Equipment selection and facility location": [
    { q: "Load–distance model for a facility location", a: "Choose the site with the lowest Σ (load × distance)" }
  ],
  "Maintainability and availability": [
    { q: "Inherent availability", a: "A = MTBF / (MTBF + MTTR)" }
  ],
  "Inventory models": [
    { q: "Economic order quantity", a: "EOQ = √(2 R C<sub>0</sub> / C<sub>c</sub>)", note: "R = annual demand, C<sub>0</sub> = cost per order, C<sub>c</sub> = holding cost per unit per year." }
  ]
};
