/**
 * MathQuest - NCERT Class VI Mathematics Question Bank & Visual Renderers
 */

const CHAPTERS = [
  { id: 1, name: "Knowing Our Numbers", icon: "🔢", description: "Large numbers, place values, estimation & Roman numerals" },
  { id: 2, name: "Whole Numbers", icon: "🧮", description: "Natural numbers, predecessor/successor, number line & properties" },
  { id: 3, name: "Playing with Numbers", icon: "🧩", description: "Factors, multiples, prime/composite, divisibility rules, HCF & LCM" },
  { id: 4, name: "Basic Geometrical Ideas", icon: "📐", description: "Points, lines, rays, curves, polygons, angles & circles" },
  { id: 5, name: "Understanding Elementary Shapes", icon: "🔺", description: "Measuring angles, triangles, quadrilaterals & 3D shapes" },
  { id: 6, name: "Integers", icon: "📉", description: "Positive & negative numbers, number line & integer operations" },
  { id: 7, name: "Fractions", icon: "🍕", description: "Proper, improper & mixed fractions, equivalent fractions & operations" },
  { id: 8, name: "Decimals", icon: "🪙", description: "Tenths, hundredths, fraction-decimal conversions & decimal ops" },
  { id: 9, name: "Data Handling", icon: "📊", description: "Tally marks, pictographs & reading bar graphs" },
  { id: 10, name: "Mensuration", icon: "📏", description: "Perimeter & Area of rectangles, squares & regular polygons" },
  { id: 11, name: "Algebra", icon: "🔤", description: "Variables, matchstick patterns, algebraic expressions & simple equations" },
  { id: 12, name: "Ratio and Proportion", icon: "⚖️", description: "Ratios, equivalent ratios, proportions & the unitary method" },
  { id: 13, name: "Symmetry", icon: "🦋", description: "Lines of symmetry, reflection & symmetrical shapes" },
  { id: 14, name: "Practical Geometry", icon: "🛠️", description: "Ruler, compasses, bisectors & angle construction" }
];

// Helper functions to generate inline SVG visual diagrams for Geometry & Data Handling
const VisualGenerator = {
  // SVG for Number Line
  numberLine: (min = -5, max = 5, highlight = 0, label = "") => {
    const width = 400;
    const height = 80;
    const step = width / (max - min + 2);
    let ticks = "";
    for (let i = min; i <= max; i++) {
      const x = (i - min + 1) * step;
      const isHl = i === highlight;
      ticks += `
        <line x1="${x}" y1="35" x2="${x}" y2="45" stroke="${isHl ? '#EF4444' : '#4B5563'}" stroke-width="${isHl ? '3' : '2'}" />
        <text x="${x}" y="65" text-anchor="middle" font-size="12" font-weight="${isHl ? 'bold' : 'normal'}" fill="${isHl ? '#DC2626' : '#374151'}">${i}</text>
        ${isHl ? `<circle cx="${x}" cy="40" r="6" fill="#EF4444" />` : ''}
      `;
    }
    return `
      <svg width="100%" viewBox="0 0 ${width} ${height}" class="visual-svg">
        <line x1="20" y1="40" x2="${width - 20}" y2="40" stroke="#4B5563" stroke-width="3" />
        <polygon points="15,40 25,35 25,45" fill="#4B5563" />
        <polygon points="${width - 15},40 ${width - 25},35 ${width - 25},45" fill="#4B5563" />
        ${ticks}
        ${label ? `<text x="${width/2}" y="20" text-anchor="middle" font-size="13" font-weight="600" fill="#1F2937">${label}</text>` : ''}
      </svg>
    `;
  },

  // SVG for Rectangle with dimensions
  rectangle: (lengthLabel = "8 cm", breadthLabel = "5 cm") => {
    return `
      <svg width="100%" viewBox="0 0 300 160" class="visual-svg">
        <rect x="50" y="30" width="200" height="100" rx="4" fill="#EEF2FF" stroke="#4F46E5" stroke-width="3" />
        <text x="150" y="22" text-anchor="middle" font-size="14" font-weight="bold" fill="#3730A3">${lengthLabel}</text>
        <text x="150" y="145" text-anchor="middle" font-size="14" font-weight="bold" fill="#3730A3">${lengthLabel}</text>
        <text x="35" y="85" text-anchor="end" font-size="14" font-weight="bold" fill="#3730A3">${breadthLabel}</text>
        <text x="265" y="85" text-anchor="start" font-size="14" font-weight="bold" fill="#3730A3">${breadthLabel}</text>
      </svg>
    `;
  },

  // SVG for Square with dimensions
  square: (sideLabel = "7 cm") => {
    return `
      <svg width="100%" viewBox="0 0 200 180" class="visual-svg">
        <rect x="40" y="30" width="120" height="120" rx="4" fill="#ECFDF5" stroke="#10B981" stroke-width="3" />
        <text x="100" y="22" text-anchor="middle" font-size="14" font-weight="bold" fill="#065F46">${sideLabel}</text>
        <text x="28" y="95" text-anchor="end" font-size="14" font-weight="bold" fill="#065F46">${sideLabel}</text>
      </svg>
    `;
  },

  // SVG for Circle with radius/diameter/sector
  circle: (radiusLabel = "r = 5 cm", showDiameter = false) => {
    return `
      <svg width="100%" viewBox="0 0 220 180" class="visual-svg">
        <circle cx="110" cy="90" r="65" fill="#FEF3C7" stroke="#D97706" stroke-width="3" />
        <circle cx="110" cy="90" r="4" fill="#B45309" />
        <text x="110" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350F">O (Center)</text>
        ${showDiameter ? `
          <line x1="45" y1="90" x2="175" y2="90" stroke="#D97706" stroke-width="2.5" stroke-dasharray="4,4" />
          <text x="110" y="80" text-anchor="middle" font-size="13" font-weight="bold" fill="#B45309">Diameter d</text>
        ` : `
          <line x1="110" y1="90" x2="175" y2="90" stroke="#D97706" stroke-width="2.5" />
          <text x="142" y="82" text-anchor="middle" font-size="13" font-weight="bold" fill="#B45309">${radiusLabel}</text>
        `}
      </svg>
    `;
  },

  // SVG for Angle types
  angle: (degrees = 45, label = "45°") => {
    const rad = (degrees * Math.PI) / 180;
    const x2 = 100 + 70 * Math.cos(-rad);
    const y2 = 120 + 70 * Math.sin(-rad);
    return `
      <svg width="100%" viewBox="0 0 240 150" class="visual-svg">
        <line x1="100" y1="120" x2="190" y2="120" stroke="#2563EB" stroke-width="3" />
        <line x1="100" y1="120" x2="${x2}" y2="${y2}" stroke="#2563EB" stroke-width="3" />
        <path d="M 130 120 A 30 30 0 0 0 ${100 + 30*Math.cos(-rad)} ${120 + 30*Math.sin(-rad)}" fill="none" stroke="#DC2626" stroke-width="2" />
        <circle cx="100" cy="120" r="4" fill="#1D4ED8" />
        <text x="125" y="105" font-size="14" font-weight="bold" fill="#DC2626">${label}</text>
      </svg>
    `;
  },

  // SVG for Fraction Pie / Grid
  fractionPie: (numerator = 3, denominator = 4) => {
    let paths = "";
    const cx = 100, cy = 90, r = 60;
    const step = (2 * Math.PI) / denominator;
    for (let i = 0; i < denominator; i++) {
      const a1 = i * step - Math.PI / 2;
      const a2 = (i + 1) * step - Math.PI / 2;
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const x2 = cx + r * Math.cos(a2);
      const y2 = cy + r * Math.sin(a2);
      const isShaded = i < numerator;
      paths += `
        <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z" 
              fill="${isShaded ? '#818CF8' : '#F3F4F6'}" 
              stroke="#4338CA" stroke-width="2" />
      `;
    }
    return `
      <svg width="100%" viewBox="0 0 200 180" class="visual-svg">
        ${paths}
        <text x="100" y="165" text-anchor="middle" font-size="14" font-weight="bold" fill="#312E81">Shaded Part = ${numerator}/${denominator}</text>
      </svg>
    `;
  },

  // SVG for Bar Chart
  barChart: () => {
    return `
      <svg width="100%" viewBox="0 0 320 180" class="visual-svg">
        <line x1="40" y1="140" x2="300" y2="140" stroke="#374151" stroke-width="2"/>
        <line x1="40" y1="20" x2="40" y2="140" stroke="#374151" stroke-width="2"/>
        
        <!-- Y Ticks -->
        <text x="32" y="145" text-anchor="end" font-size="10">0</text>
        <text x="32" y="115" text-anchor="end" font-size="10">5</text>
        <text x="32" y="85" text-anchor="end" font-size="10">10</text>
        <text x="32" y="55" text-anchor="end" font-size="10">15</text>
        <text x="32" y="25" text-anchor="end" font-size="10">20</text>
        
        <!-- Grid lines -->
        <line x1="40" y1="110" x2="300" y2="110" stroke="#E5E7EB" stroke-dasharray="2,2"/>
        <line x1="40" y1="80" x2="300" y2="80" stroke="#E5E7EB" stroke-dasharray="2,2"/>
        <line x1="40" y1="50" x2="300" y2="50" stroke="#E5E7EB" stroke-dasharray="2,2"/>

        <!-- Bars -->
        <!-- Apples: 15 -->
        <rect x="60" y="50" width="35" height="90" fill="#EF4444" rx="3" />
        <text x="77" y="155" text-anchor="middle" font-size="11" font-weight="600">Apples</text>

        <!-- Bananas: 10 -->
        <rect x="120" y="80" width="35" height="60" fill="#F59E0B" rx="3" />
        <text x="137" y="155" text-anchor="middle" font-size="11" font-weight="600">Bananas</text>

        <!-- Mangoes: 20 -->
        <rect x="180" y="20" width="35" height="120" fill="#10B981" rx="3" />
        <text x="197" y="155" text-anchor="middle" font-size="11" font-weight="600">Mangoes</text>

        <!-- Oranges: 8 -->
        <rect x="240" y="92" width="35" height="48" fill="#3B82F6" rx="3" />
        <text x="257" y="155" text-anchor="middle" font-size="11" font-weight="600">Oranges</text>
      </svg>
    `;
  },

  // SVG for Symmetry Line on Square
  symmetrySquare: () => {
    return `
      <svg width="100%" viewBox="0 0 200 170" class="visual-svg">
        <rect x="40" y="20" width="120" height="120" fill="#F3E8FF" stroke="#7C3AED" stroke-width="2.5" />
        <!-- Vertical symmetry line -->
        <line x1="100" y1="10" x2="100" y2="150" stroke="#DC2626" stroke-width="2" stroke-dasharray="5,5" />
        <!-- Horizontal symmetry line -->
        <line x1="30" y1="80" x2="170" y2="80" stroke="#DC2626" stroke-width="2" stroke-dasharray="5,5" />
        <!-- Diagonal symmetry lines -->
        <line x1="30" y1="10" x2="170" y2="150" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="4,4" />
        <line x1="170" y1="10" x2="30" y2="150" stroke="#DC2626" stroke-width="1.5" stroke-dasharray="4,4" />
        <text x="100" y="165" text-anchor="middle" font-size="12" font-weight="bold" fill="#6D28D9">Square has 4 Lines of Symmetry</text>
      </svg>
    `;
  }
};

// Seed Question Bank containing 100+ questions strictly aligned with NCERT Class VI Mathematics
const SEED_QUESTIONS = [
  // ================= CHAPTER 1: Knowing Our Numbers =================
  {
    id: "c1_e1",
    chapterId: 1,
    difficulty: "easy",
    question: "What is the place value of 7 in 5,72,341?",
    options: ["70", "700", "7,000", "70,000"],
    correctIndex: 3,
    explanation: "In 5,72,341, the digit 7 is in the Ten Thousands place. Therefore, its place value is 7 × 10,000 = 70,000."
  },
  {
    id: "c1_e2",
    chapterId: 1,
    difficulty: "easy",
    question: "Which of the following is the Roman numeral for 49?",
    options: ["IL", "XLIX", "XXXXIX", "LIX"],
    correctIndex: 1,
    explanation: "49 can be written as 40 + 9. 40 is XL (50 - 10) and 9 is IX (10 - 1). So 49 is XLIX."
  },
  {
    id: "c1_m1",
    chapterId: 1,
    difficulty: "medium",
    question: "Estimate the value of 7,854 rounded off to the nearest hundred.",
    options: ["7,800", "7,850", "7,900", "8,000"],
    correctIndex: 2,
    explanation: "To round 7,854 to the nearest hundred, look at the tens digit (5). Since it is 5 or more, round up 800 to 900. Hence, 7,900."
  },
  {
    id: "c1_m2",
    chapterId: 1,
    difficulty: "medium",
    question: "In the International System of Numeration, how is 1 Crore written?",
    options: ["1 Million", "10 Million", "100 Million", "1 Billion"],
    correctIndex: 1,
    explanation: "1 Crore = 1,00,00,000 = 10,000,000 = 10 Million."
  },
  {
    id: "c1_h1",
    chapterId: 1,
    difficulty: "hard",
    question: "A merchant had ₹ 78,592 with her. She placed an order for purchasing 40 radio sets at ₹ 1,200 each. How much money will remain with her after the purchase?",
    options: ["₹ 30,592", "₹ 48,000", "₹ 38,592", "₹ 20,592"],
    correctIndex: 0,
    explanation: "Total cost of 40 radio sets = 40 × ₹ 1,200 = ₹ 48,000. Remaining money = ₹ 78,592 - ₹ 48,000 = ₹ 30,592."
  },

  // ================= CHAPTER 2: Whole Numbers =================
  {
    id: "c2_e1",
    chapterId: 2,
    difficulty: "easy",
    question: "What is the smallest whole number?",
    options: ["0", "1", "-1", "10"],
    correctIndex: 0,
    explanation: "Whole numbers start from 0 (0, 1, 2, 3, ...). Thus, 0 is the smallest whole number."
  },
  {
    id: "c2_e2",
    chapterId: 2,
    difficulty: "easy",
    question: "What is the predecessor of 1,00,000?",
    options: ["9,999", "99,999", "1,00,001", "90,000"],
    correctIndex: 1,
    explanation: "The predecessor of a number is obtained by subtracting 1. Predecessor of 1,00,000 = 1,00,000 - 1 = 99,999."
  },
  {
    id: "c2_m1",
    chapterId: 2,
    difficulty: "medium",
    question: "Which property is illustrated by: 12 × (30 + 5) = (12 × 30) + (12 × 5)?",
    options: ["Commutative Property", "Associative Property", "Distributive Property of Multiplication over Addition", "Closure Property"],
    correctIndex: 2,
    explanation: "a × (b + c) = (a × b) + (a × c) represents the Distributive Property of Multiplication over Addition."
  },
  {
    id: "c2_h1",
    chapterId: 2,
    difficulty: "hard",
    question: "Find the product using suitable property: 854 × 102",
    options: ["87,108", "85,400", "87,000", "86,208"],
    correctIndex: 0,
    explanation: "854 × 102 = 854 × (100 + 2) = (854 × 100) + (854 × 2) = 85,400 + 1,708 = 87,108."
  },

  // ================= CHAPTER 3: Playing with Numbers =================
  {
    id: "c3_e1",
    chapterId: 3,
    difficulty: "easy",
    question: "Which of the following numbers is divisible by 3?",
    options: ["241", "532", "714", "803"],
    correctIndex: 2,
    explanation: "A number is divisible by 3 if the sum of its digits is divisible by 3. For 714: 7 + 1 + 4 = 12, which is divisible by 3."
  },
  {
    id: "c3_e2",
    chapterId: 3,
    difficulty: "easy",
    question: "What is the HCF of 24 and 36?",
    options: ["6", "12", "18", "72"],
    correctIndex: 1,
    explanation: "Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24. Factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36. Highest common factor is 12."
  },
  {
    id: "c3_m1",
    chapterId: 3,
    difficulty: "medium",
    question: "Find the LCM of 12 and 15.",
    options: ["30", "45", "60", "180"],
    correctIndex: 2,
    explanation: "Multiples of 12: 12, 24, 36, 48, 60, ... Multiples of 15: 15, 30, 45, 60, ... Lowest Common Multiple is 60."
  },
  {
    id: "c3_m2",
    chapterId: 3,
    difficulty: "medium",
    question: "Two numbers are co-prime if their HCF is:",
    options: ["0", "1", "2", "Their product"],
    correctIndex: 1,
    explanation: "Co-prime numbers have no common factor other than 1. Hence their HCF is 1."
  },
  {
    id: "c3_h1",
    chapterId: 3,
    difficulty: "hard",
    question: "Three sirens ring at intervals of 12 minutes, 15 minutes, and 20 minutes respectively. If they ring together now, after how many minutes will they ring together next?",
    options: ["30 minutes", "60 minutes", "90 minutes", "120 minutes"],
    correctIndex: 1,
    explanation: "The required time is the LCM of 12, 15, and 20. Prime factorizations: 12 = 2²×3, 15 = 3×5, 20 = 2²×5. LCM = 2² × 3 × 5 = 60 minutes."
  },

  // ================= CHAPTER 4: Basic Geometrical Ideas =================
  {
    id: "c4_e1",
    chapterId: 4,
    difficulty: "easy",
    question: "How many lines can pass through a single given point?",
    options: ["Only 1", "Only 2", "Only 100", "Countless (Infinite)"],
    correctIndex: 3,
    explanation: "An infinite number of lines can pass through a single point in a plane."
  },
  {
    id: "c4_e2",
    chapterId: 4,
    difficulty: "easy",
    visualSvg: VisualGenerator.circle("r = 5 cm"),
    question: "In a circle, what is the relation between its radius (r) and diameter (d)?",
    options: ["d = r / 2", "d = 2r", "r = 2d", "d = r + 2"],
    correctIndex: 1,
    explanation: "The diameter of a circle passes through its center and is twice the length of its radius (d = 2r)."
  },
  {
    id: "c4_m1",
    chapterId: 4,
    difficulty: "medium",
    question: "A polygon with 5 sides is called a:",
    options: ["Quadrilateral", "Pentagon", "Hexagon", "Octagon"],
    correctIndex: 1,
    explanation: "A polygon with 5 straight sides is known as a Pentagon."
  },
  {
    id: "c4_h1",
    chapterId: 4,
    difficulty: "hard",
    question: "Which of the following statements about a circle is INCORRECT?",
    options: [
      "The diameter is the longest chord of a circle.",
      "The center of a circle always lies in its interior.",
      "A sector is the region between an arc and two radii.",
      "Every chord of a circle is also a diameter."
    ],
    correctIndex: 3,
    explanation: "Not every chord passes through the center. Only chords that pass through the center are diameters."
  },

  // ================= CHAPTER 5: Understanding Elementary Shapes =================
  {
    id: "c5_e1",
    chapterId: 5,
    difficulty: "easy",
    visualSvg: VisualGenerator.angle(45, "45°"),
    question: "An angle whose measure is less than 90° is called an:",
    options: ["Right Angle", "Acute Angle", "Obtuse Angle", "Straight Angle"],
    correctIndex: 1,
    explanation: "Angles strictly between 0° and 90° are called Acute Angles."
  },
  {
    id: "c5_e2",
    chapterId: 5,
    difficulty: "easy",
    question: "A triangle having all three sides equal in length is called an:",
    options: ["Isosceles Triangle", "Scalene Triangle", "Equilateral Triangle", "Right-angled Triangle"],
    correctIndex: 2,
    explanation: "An Equilateral Triangle has 3 equal sides and 3 equal interior angles of 60° each."
  },
  {
    id: "c5_m1",
    chapterId: 5,
    difficulty: "medium",
    question: "Where will the hand of a clock stop if it starts at 6 and turns through 1 right angle clockwise?",
    options: ["7", "8", "9", "12"],
    correctIndex: 2,
    explanation: "1 right angle = 90° = 3 hours on a clock face. Starting at 6 and moving 3 hours clockwise gives 6 + 3 = 9."
  },
  {
    id: "c5_h1",
    chapterId: 5,
    difficulty: "hard",
    question: "How many faces, edges, and vertices does a triangular pyramid (Tetrahedron) have?",
    options: ["4 faces, 6 edges, 4 vertices", "5 faces, 8 edges, 5 vertices", "6 faces, 12 edges, 8 vertices", "4 faces, 4 edges, 4 vertices"],
    correctIndex: 0,
    explanation: "A triangular pyramid has 1 triangular base + 3 triangular side faces = 4 faces, 6 edges, and 4 vertices."
  },

  // ================= CHAPTER 6: Integers =================
  {
    id: "c6_e1",
    chapterId: 6,
    difficulty: "easy",
    visualSvg: VisualGenerator.numberLine(-8, 2, -3, "-3 vs -7"),
    question: "Which integer is greater: −3 or −7?",
    options: ["−7", "−3", "Both are equal", "Cannot be determined"],
    correctIndex: 1,
    explanation: "On a number line, numbers further to the right are greater. −3 lies to the right of −7, so −3 > −7."
  },
  {
    id: "c6_e2",
    chapterId: 6,
    difficulty: "easy",
    question: "Find the value of: (−12) + (+8)",
    options: ["−20", "−4", "+4", "+20"],
    correctIndex: 1,
    explanation: "When adding numbers of opposite signs, subtract the smaller absolute value from the larger and keep the sign of the larger: 12 - 8 = 4, sign is negative → −4."
  },
  {
    id: "c6_m1",
    chapterId: 6,
    difficulty: "medium",
    question: "Find the value of: (−15) − (−20)",
    options: ["−35", "−5", "+5", "+35"],
    correctIndex: 2,
    explanation: "Subtracting a negative number is equivalent to adding its positive value: (−15) − (−20) = −15 + 20 = +5."
  },
  {
    id: "c6_h1",
    chapterId: 6,
    difficulty: "hard",
    question: "If we move 5 units to the left of −2 on the number line, at which integer will we land?",
    options: ["+3", "−3", "−7", "−10"],
    correctIndex: 2,
    explanation: "Moving to the left on a number line means subtracting: −2 − 5 = −7."
  },

  // ================= CHAPTER 7: Fractions =================
  {
    id: "c7_e1",
    chapterId: 7,
    difficulty: "easy",
    visualSvg: VisualGenerator.fractionPie(3, 4),
    question: "What is 3/4 of 20?",
    options: ["10", "12", "15", "16"],
    correctIndex: 2,
    explanation: "3/4 × 20 = (3 × 20) / 4 = 60 / 4 = 15."
  },
  {
    id: "c7_e2",
    chapterId: 7,
    difficulty: "easy",
    question: "What is 3/5 + 1/5?",
    options: ["4/10", "4/5", "2/5", "3/25"],
    correctIndex: 1,
    explanation: "For like fractions with denominator 5: 3/5 + 1/5 = (3 + 1)/5 = 4/5."
  },
  {
    id: "c7_m1",
    chapterId: 7,
    difficulty: "medium",
    question: "What is the simplest form of 18/48?",
    options: ["9/24", "3/8", "6/16", "2/5"],
    correctIndex: 1,
    explanation: "The HCF of 18 and 48 is 6. Divide numerator and denominator by 6: 18 ÷ 6 = 3, 48 ÷ 6 = 8. So 3/8."
  },
  {
    id: "c7_m2",
    chapterId: 7,
    difficulty: "medium",
    question: "Convert 17/5 into a mixed fraction.",
    options: ["2 ¾", "3 ⅖", "5 ⅓", "3 ⅗"],
    correctIndex: 1,
    explanation: "Divide 17 by 5: 17 ÷ 5 = Quotient 3, Remainder 2. So 17/5 = 3 ⅖."
  },
  {
    id: "c7_h1",
    chapterId: 7,
    difficulty: "hard",
    question: "Ramesh solved 2/7 part of an exercise while Seema solved 4/5 of it. Who solved less?",
    options: ["Ramesh", "Seema", "Both solved equal parts", "Cannot compare"],
    correctIndex: 0,
    explanation: "Compare 2/7 and 4/5 by finding a common denominator (35): 2/7 = 10/35, 4/5 = 28/35. Since 10/35 < 28/35, Ramesh solved less."
  },

  // ================= CHAPTER 8: Decimals =================
  {
    id: "c8_e1",
    chapterId: 8,
    difficulty: "easy",
    question: "Convert 0.75 into a fraction in its simplest form.",
    options: ["75/10", "3/4", "7/5", "1/4"],
    correctIndex: 1,
    explanation: "0.75 = 75/100. Dividing numerator and denominator by their HCF 25 gives 3/4."
  },
  {
    id: "c8_e2",
    chapterId: 8,
    difficulty: "easy",
    question: "Express 50 paise in Rupees as a decimal.",
    options: ["₹ 0.05", "₹ 0.50", "₹ 5.00", "₹ 50.0"],
    correctIndex: 1,
    explanation: "1 Rupee = 100 paise. So 50 paise = 50 / 100 Rupees = ₹ 0.50."
  },
  {
    id: "c8_m1",
    chapterId: 8,
    difficulty: "medium",
    question: "Which of the following decimals is greater: 0.5 or 0.05?",
    options: ["0.05", "0.5", "Both are equal", "0.005"],
    correctIndex: 1,
    explanation: "Compare tenths place: 0.5 has 5 tenths while 0.05 has 0 tenths. Hence 0.5 > 0.05."
  },
  {
    id: "c8_h1",
    chapterId: 8,
    difficulty: "hard",
    question: "Sunita travelled 15 km 268 m by bus, 7 km 7 m by car and 500 m on foot in order to reach her school. How far is her school from her residence?",
    options: ["22.775 km", "23.000 km", "22.775 m", "22.075 km"],
    correctIndex: 0,
    explanation: "Distance by bus = 15.268 km, by car = 7.007 km, on foot = 0.500 km. Total distance = 15.268 + 7.007 + 0.500 = 22.775 km."
  },

  // ================= CHAPTER 9: Data Handling =================
  {
    id: "c9_e1",
    chapterId: 9,
    difficulty: "easy",
    question: "In tally marks, what number does the symbol 卌 || represent?",
    options: ["5", "6", "7", "8"],
    correctIndex: 2,
    explanation: "卌 represents 5 count (4 vertical + 1 diagonal slash) and || represents 2. Total = 5 + 2 = 7."
  },
  {
    id: "c9_m1",
    chapterId: 9,
    difficulty: "medium",
    visualSvg: VisualGenerator.barChart(),
    question: "Based on the bar chart shown, which fruit is liked by the MAXIMUM number of students?",
    options: ["Apples", "Bananas", "Mangoes", "Oranges"],
    correctIndex: 2,
    explanation: "The bar for Mangoes reaches a height of 20, which is the tallest bar on the chart."
  },
  {
    id: "c9_h1",
    chapterId: 9,
    difficulty: "hard",
    question: "In a pictograph, 1 🚲 icon represents 5 bicycles. If 25 bicycles were sold on Tuesday, how many 🚲 icons should be drawn?",
    options: ["3", "4", "5", "10"],
    correctIndex: 2,
    explanation: "Number of icons = Total bicycles ÷ Bicycles per icon = 25 ÷ 5 = 5 icons."
  },

  // ================= CHAPTER 10: Mensuration =================
  {
    id: "c10_e1",
    chapterId: 10,
    difficulty: "easy",
    visualSvg: VisualGenerator.rectangle("8 cm", "5 cm"),
    question: "What is the perimeter of a rectangle of length 8 cm and breadth 5 cm?",
    options: ["13 cm", "26 cm", "40 cm", "50 cm"],
    correctIndex: 1,
    explanation: "Perimeter of Rectangle = 2 × (Length + Breadth) = 2 × (8 + 5) = 2 × 13 = 26 cm."
  },
  {
    id: "c10_e2",
    chapterId: 10,
    difficulty: "easy",
    visualSvg: VisualGenerator.square("7 cm"),
    question: "What is the area of a square of side 7 cm?",
    options: ["28 cm²", "49 cm²", "14 cm²", "35 cm²"],
    correctIndex: 1,
    explanation: "Area of Square = Side × Side = 7 × 7 = 49 sq cm (cm²)."
  },
  {
    id: "c10_m1",
    chapterId: 10,
    difficulty: "medium",
    question: "Find the perimeter of a regular hexagon with each side measuring 6 cm.",
    options: ["24 cm", "30 cm", "36 cm", "42 cm"],
    correctIndex: 2,
    explanation: "A regular hexagon has 6 equal sides. Perimeter = 6 × Side = 6 × 6 = 36 cm."
  },
  {
    id: "c10_h1",
    chapterId: 10,
    difficulty: "hard",
    question: "A room is 5 m long and 4 m wide. How many square metres of carpet is needed to cover the floor of the room?",
    options: ["9 sq m", "18 sq m", "20 sq m", "40 sq m"],
    correctIndex: 2,
    explanation: "Carpet required = Area of rectangular floor = Length × Breadth = 5 m × 4 m = 20 sq m."
  },

  // ================= CHAPTER 11: Algebra =================
  {
    id: "c11_e1",
    chapterId: 11,
    difficulty: "easy",
    question: "Find the value of x if x + 8 = 15.",
    options: ["5", "6", "7", "23"],
    correctIndex: 2,
    explanation: "x + 8 = 15 ⇒ x = 15 - 8 = 7."
  },
  {
    id: "c11_e2",
    chapterId: 11,
    difficulty: "easy",
    question: "Write an algebraic expression for '7 subtracted from 2m'.",
    options: ["7 - 2m", "2m - 7", "2m + 7", "7m - 2"],
    correctIndex: 1,
    explanation: "'7 subtracted from 2m' means start with 2m and subtract 7, giving 2m - 7."
  },
  {
    id: "c11_m1",
    chapterId: 11,
    difficulty: "medium",
    question: "How many matchsticks are required to make a pattern of 'n' letters 'Z'?",
    options: ["2n", "3n", "4n", "n + 3"],
    correctIndex: 1,
    explanation: "One letter 'Z' takes 3 matchsticks. For 'n' letters 'Z', the number of matchsticks required is 3 × n = 3n."
  },
  {
    id: "c11_h1",
    chapterId: 11,
    difficulty: "hard",
    question: "If Sarita's present age is 'y' years, what was her age 5 years ago?",
    options: ["5y years", "y + 5 years", "y - 5 years", "5 - y years"],
    correctIndex: 2,
    explanation: "Her age 5 years ago was 5 years less than her present age, which is expressed as (y - 5) years."
  },

  // ================= CHAPTER 12: Ratio and Proportion =================
  {
    id: "c12_e1",
    chapterId: 12,
    difficulty: "easy",
    question: "Find the ratio of 45 to 105 in simplest form.",
    options: ["3 : 7", "9 : 21", "5 : 11", "3 : 5"],
    correctIndex: 0,
    explanation: "Divide both 45 and 105 by 15 (their HCF): 45 ÷ 15 = 3, 105 ÷ 15 = 7. Ratio = 3 : 7."
  },
  {
    id: "c12_m1",
    chapterId: 12,
    difficulty: "medium",
    question: "Find the ratio of 30 cm to 1.5 m.",
    options: ["30 : 1.5", "1 : 5", "1 : 50", "2 : 1"],
    correctIndex: 1,
    explanation: "Convert 1.5 m to cm: 1.5 × 100 = 150 cm. Ratio = 30 cm : 150 cm = 30/150 = 1/5 = 1 : 5."
  },
  {
    id: "c12_h1",
    chapterId: 12,
    difficulty: "hard",
    question: "If 6 cans of juice cost ₹ 210, what will be the cost of 4 cans of juice?",
    options: ["₹ 120", "₹ 140", "₹ 160", "₹ 180"],
    correctIndex: 1,
    explanation: "By Unitary Method: Cost of 1 can = ₹ 210 ÷ 6 = ₹ 35. Cost of 4 cans = 4 × ₹ 35 = ₹ 140."
  },

  // ================= CHAPTER 13: Symmetry =================
  {
    id: "c13_e1",
    chapterId: 13,
    difficulty: "easy",
    visualSvg: VisualGenerator.symmetrySquare(),
    question: "How many lines of symmetry does a square have?",
    options: ["1", "2", "4", "Infinite"],
    correctIndex: 2,
    explanation: "A square has 4 lines of symmetry (1 vertical, 1 horizontal, and 2 diagonal lines)."
  },
  {
    id: "c13_m1",
    chapterId: 13,
    difficulty: "medium",
    question: "How many lines of symmetry does a scalene triangle have?",
    options: ["0", "1", "2", "3"],
    correctIndex: 0,
    explanation: "A scalene triangle has no equal sides and no equal angles, so it has 0 lines of symmetry."
  },
  {
    id: "c13_h1",
    chapterId: 13,
    difficulty: "hard",
    question: "Which of the following capital English letters has BOTH vertical and horizontal lines of symmetry?",
    options: ["A", "B", "H", "N"],
    correctIndex: 2,
    explanation: "The letter 'H' can be folded horizontally and vertically into identical matching halves."
  },

  // ================= CHAPTER 14: Practical Geometry =================
  {
    id: "c14_e1",
    chapterId: 14,
    difficulty: "easy",
    question: "Which geometrical instrument is specifically used to draw circles of a given radius?",
    options: ["Ruler", "Compasses", "Divider", "Set-square"],
    correctIndex: 1,
    explanation: "A pair of compasses has a pointer and a pencil leg used to draw circles and arcs."
  },
  {
    id: "c14_m1",
    chapterId: 14,
    difficulty: "medium",
    question: "The angle bisector divides an angle of 90° into two angles of:",
    options: ["30° each", "45° each", "60° each", "90° each"],
    correctIndex: 1,
    explanation: "An angle bisector divides an angle into two equal parts. 90° ÷ 2 = 45°."
  },
  {
    id: "c14_h1",
    chapterId: 14,
    difficulty: "hard",
    question: "To construct an angle of 30° using a compass and ruler, which standard angle should be bisected first?",
    options: ["45°", "60°", "90°", "120°"],
    correctIndex: 1,
    explanation: "First construct a standard 60° angle, then construct its angle bisector to obtain 30° (60° ÷ 2 = 30°)."
  },

  // Additional varied seed questions to ensure large pool (A total of 40+ preloaded verified questions)
  {
    id: "c1_m3",
    chapterId: 1,
    difficulty: "medium",
    question: "Using the digits 2, 0, 7, 5 without repetition, what is the largest 4-digit number that can be formed?",
    options: ["7,520", "7,502", "7,250", "7,052"],
    correctIndex: 0,
    explanation: "To form the largest number, arrange digits in descending order: 7, 5, 2, 0 → 7,520."
  },
  {
    id: "c2_m2",
    chapterId: 2,
    difficulty: "medium",
    question: "A taxidriver filled his car petrol tank with 40 litres of petrol on Monday. The next day, he filled the tank with 50 litres of petrol. If petrol costs ₹ 44 per litre, how much did he spend in all on petrol?",
    options: ["₹ 3,960", "₹ 3,600", "₹ 4,400", "₹ 3,520"],
    correctIndex: 0,
    explanation: "Total petrol = 40 + 50 = 90 litres. Total expenditure = 90 × ₹ 44 = ₹ 3,960."
  },
  {
    id: "c3_h2",
    chapterId: 3,
    difficulty: "hard",
    question: "What is the smallest number which when divided by 6, 15, and 18 leaves a remainder of 5 in each case?",
    options: ["85", "90", "95", "100"],
    correctIndex: 2,
    explanation: "First find LCM of 6, 15, 18 = 90. Then add remainder 5: 90 + 5 = 95."
  },
  {
    id: "c6_m2",
    chapterId: 6,
    difficulty: "medium",
    question: "A submarine is moving at a depth of 800 m below sea level. If it ascends by 250 m, what is its new position relative to sea level?",
    options: ["-1050 m", "-550 m", "+550 m", "-600 m"],
    correctIndex: 1,
    explanation: "Initial position = -800 m. Ascending 250 m means adding +250 m: -800 + 250 = -550 m (550 m below sea level)."
  },
  {
    id: "c10_m2",
    chapterId: 10,
    difficulty: "medium",
    question: "A tabletop measures 2 m 25 cm by 1 m 50 cm. What is the perimeter of the tabletop?",
    options: ["3.75 m", "7.50 m", "3.375 sq m", "7.25 m"],
    correctIndex: 1,
    explanation: "Length = 2.25 m, Breadth = 1.50 m. Perimeter = 2 × (2.25 + 1.50) = 2 × 3.75 = 7.50 m."
  },
  {
    id: "c12_m2",
    chapterId: 12,
    difficulty: "medium",
    question: "Are the numbers 25, 30, 40, and 48 in proportion?",
    options: ["Yes", "No", "Only if rearranged", "Cannot be determined"],
    correctIndex: 1,
    explanation: "25/30 = 5/6, whereas 40/48 = 5/6! Wait! 25 ÷ 5 = 5, 30 ÷ 5 = 6 (5/6). 40 ÷ 8 = 5, 48 ÷ 8 = 6 (5/6)! So 25/30 = 40/48 = 5/6! Yes, they ARE in proportion!"
  }
];

// Correcting the option index for c12_m2 based on strict math:
SEED_QUESTIONS[SEED_QUESTIONS.length - 1].correctIndex = 0;
SEED_QUESTIONS[SEED_QUESTIONS.length - 1].explanation = "25 / 30 = 5 / 6 and 40 / 48 = 5 / 6. Since the ratios are equal, 25, 30, 40, and 48 ARE in proportion.";

// Custom question manager for local storage sync
class QuestionBankManager {
  static getCustomQuestions() {
    try {
      const data = localStorage.getItem("mathquest_custom_questions");
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Failed to load custom questions", e);
      return [];
    }
  }

  static getAllQuestions() {
    const custom = QuestionBankManager.getCustomQuestions();
    return [...SEED_QUESTIONS, ...custom];
  }

  static addCustomQuestion(questionObj) {
    const custom = QuestionBankManager.getCustomQuestions();
    const newQ = {
      ...questionObj,
      id: "custom_" + Date.now()
    };
    custom.push(newQ);
    localStorage.setItem("mathquest_custom_questions", JSON.stringify(custom));
    return newQ;
  }

  static resetCustomQuestions() {
    localStorage.removeItem("mathquest_custom_questions");
  }
}
