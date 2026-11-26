/**
 * PRODUCT CONFIGURATION SCHEMA
 * ---------------------------------------------------------------
 * Every bakery type is pure data. The UI (Builder, OptionPicker,
 * pricing, cart, order, production summary) reads this file —
 * nothing about a specific product is hard-coded in components.
 *
 * Product
 *   type          unique key, also used in routes (#/create/:type)
 *   renderer      which visual renderer draws it (visuals/renderers)
 *   basePrice     price per piece before customization (THB)
 *   titleTemplate '{stepId}' tokens resolve to the chosen option's short label
 *   steps[]       ordered story; each step owns a visual `stage`
 *   floaters[]    ingredient bits drifting around the preview
 *   multiples     show several pieces in the final reveal
 *
 * Step
 *   kind      'single' | 'multi' | 'color' | 'quantity' | 'process' | 'message'
 *             message = a style option + free text (+ a colour), e.g. writing on a cake
 *             process = a story beat with no choice (fold, bake, score…)
 *   stage     visual stage key the renderer reacts to
 *   summary   template for cart/order lines, '{}' = option label; false = omit
 *   inTitle   already expressed in the product title, omit from summary
 *
 * Option
 *   price     added per piece (THB)
 *   swatch    main colour used by the renderer
 *   baked     colour after the bake stage (dough options)
 *   bit       ingredient shape that flies into the preview when picked
 *   pieces    (quantity steps) number of pieces
 *   scale     (size steps) visual scale
 */

export const PRODUCTS = [
  {
    type: 'cake',
    name: 'Cake',
    thai: 'เค้ก',
    renderer: 'cake',
    accent: '#E9B79C',
    tagline: 'Layered, creamy, entirely yours.',
    description: 'Soft sponge, a hidden filling and hand-spread cream.',
    basePrice: 650,
    defaultQuota: 8,
    titleTemplate: '{base} Cake',
    floaters: ['strawberry', 'flour', 'vanilla', 'chocolate', 'blueberry'],
    steps: [
      {
        id: 'base', kind: 'single', stage: 'base', label: 'Base', inTitle: true,
        headline: 'Start with the base.',
        subtitle: 'Every great bake starts here. What should your cake taste like?',
        options: [
          { id: 'vanilla', label: 'Vanilla', price: 0, swatch: '#F1D9A4', bit: 'vanilla' },
          { id: 'chocolate', label: 'Chocolate', price: 0, swatch: '#6B4030', bit: 'chocolate' },
          { id: 'redvelvet', label: 'Red Velvet', price: 40, swatch: '#A3363B' },
          { id: 'matcha', label: 'Matcha', price: 60, swatch: '#9DB06C' },
          { id: 'earlgrey', label: 'Earl Grey', price: 40, swatch: '#B9A08A' },
          { id: 'lemon', label: 'Lemon', price: 20, swatch: '#F0D774' },
        ],
      },
      {
        id: 'filling', kind: 'single', stage: 'filling', label: 'Filling', summary: '{} Filling',
        headline: 'Put something inside.',
        subtitle: 'Now, add a little surprise between the layers.',
        options: [
          { id: 'strawberry', label: 'Strawberry', price: 20, swatch: '#D24E5A', bit: 'strawberry' },
          { id: 'chocolate', label: 'Chocolate', price: 20, swatch: '#4B2A1C', bit: 'chocolate' },
          { id: 'vanilla', label: 'Vanilla', price: 0, swatch: '#F4E3B5', bit: 'vanilla' },
          { id: 'matcha', label: 'Matcha', price: 40, swatch: '#8FAE5B' },
          { id: 'caramel', label: 'Salted Caramel', price: 40, swatch: '#C98A45' },
          { id: 'blueberry', label: 'Blueberry', price: 30, swatch: '#4B4F8C', bit: 'blueberry' },
        ],
      },
      {
        id: 'cream', kind: 'single', stage: 'cream', label: 'Cream', summary: '{}',
        headline: 'Make it creamy.',
        subtitle: 'Spread smooth, by hand, all the way around.',
        options: [
          { id: 'fresh', label: 'Fresh Cream', price: 0, swatch: '#FBF6EC' },
          { id: 'vanilla', label: 'Vanilla Cream', price: 0, swatch: '#F5E7C4' },
          { id: 'chocolate', label: 'Chocolate Cream', price: 30, swatch: '#7A4A33' },
          { id: 'cheese', label: 'Cream Cheese', price: 50, swatch: '#F6EFDF' },
          { id: 'matcha', label: 'Matcha Cream', price: 50, swatch: '#B7C98E' },
        ],
      },
      {
        id: 'topping', kind: 'multi', stage: 'topping', label: 'Topping', summary: '{} Topping', max: 3, default: ['strawberry'],
        headline: 'Finish with something beautiful.',
        subtitle: 'Pick up to three. We place every piece by hand.',
        options: [
          { id: 'strawberry', label: 'Strawberry', price: 20, swatch: '#D24E5A', bit: 'strawberry' },
          { id: 'blueberry', label: 'Blueberry', price: 30, swatch: '#3E4A82', bit: 'blueberry' },
          { id: 'chocolate', label: 'Chocolate', price: 20, swatch: '#4A2A1E', bit: 'chocolate' },
          { id: 'almond', label: 'Almond', price: 20, swatch: '#D7A36B', bit: 'almond' },
          { id: 'flower', label: 'Edible Flower', price: 60, swatch: '#EBAFC0', bit: 'flower' },
          { id: 'fruit', label: 'Fruit', price: 50, swatch: '#9DBB4C', bit: 'fruit' },
        ],
      },
      {
        id: 'message', kind: 'message', stage: 'message', label: 'Message', maxLength: 28,
        headline: 'Write something sweet.',
        subtitle: 'Pipe it straight onto the cream, or on a chocolate plaque. Or leave the top for the toppings.',
        default: { style: 'none', text: '', color: 'choc' },
        options: [
          { id: 'none', label: 'No message', price: 0, note: 'Keep the top clean' },
          { id: 'piped', label: 'Piped on the cake', price: 20, note: 'Written in icing on the cream' },
          { id: 'plaque', label: 'Chocolate plaque', price: 40, note: 'White writing on a chocolate plate', bit: 'chocolate' },
        ],
        colors: [
          { id: 'choc', label: 'Chocolate', swatch: '#4A2A1E' },
          { id: 'berry', label: 'Strawberry', swatch: '#C9485A' },
          { id: 'gold', label: 'Gold', swatch: '#B8913A' },
        ],
      },
      {
        id: 'size', kind: 'single', stage: 'size', label: 'Size', summary: '{}',
        headline: 'How many are sharing?',
        subtitle: 'From a quiet celebration to a full table.',
        options: [
          { id: '1lb', label: '1 Pound', price: 0, scale: 0.8, note: 'Serves 4–6' },
          { id: '2lb', label: '2 Pound', price: 200, scale: 0.92, note: 'Serves 8–10' },
          { id: '3lb', label: '3 Pound', price: 420, scale: 1.02, note: 'Serves 12–15' },
        ],
      },
    ],
  },

  {
    type: 'croissant',
    name: 'Croissant',
    thai: 'ครัวซองต์',
    renderer: 'croissant',
    accent: '#E8C872',
    tagline: '27 buttery layers, folded by hand.',
    description: 'Laminated dough, your filling, baked till it shatters.',
    basePrice: 75,
    defaultQuota: 20,
    multiples: true,
    titleTemplate: '{filling} Croissant',
    floaters: ['butter', 'flour', 'almond', 'wheat'],
    steps: [
      {
        id: 'dough', kind: 'single', stage: 'dough', label: 'Dough', summary: '{} Dough',
        headline: 'Roll out the dough.',
        subtitle: 'The foundation of every flaky layer.',
        options: [
          { id: 'classic', label: 'Classic Butter', price: 0, swatch: '#F2DDB2', baked: '#D58E45' },
          { id: 'wholewheat', label: 'Whole Wheat', price: 10, swatch: '#D9BE95', baked: '#A6703C' },
          { id: 'chocolate', label: 'Chocolate', price: 15, swatch: '#EFD7AE', baked: '#CB8641', stripe: '#5A3424', bit: 'chocolate' },
        ],
      },
      {
        id: 'butter', kind: 'process', stage: 'butter', label: 'Butter',
        headline: 'Fold in the butter.',
        subtitle: 'A cold slab of butter, locked in and folded three times — twenty-seven delicate layers.',
        process: 'Laminating 27 layers',
      },
      {
        id: 'filling', kind: 'single', stage: 'filling', label: 'Filling', summary: '{} Filling', inTitle: true,
        headline: 'Tuck in a filling.',
        subtitle: 'Placed at the wide end, right before we roll.',
        options: [
          { id: 'plain', label: 'Plain', label_th: 'ไม่ใส่ไส้', short: 'Butter', short_th: 'เนย', price: 0, swatch: '#F2DDB2' },
          { id: 'chocolate', label: 'Chocolate', price: 20, swatch: '#4B2A1C', bit: 'chocolate' },
          { id: 'almond', label: 'Almond', price: 25, swatch: '#E6C79A', bit: 'almond' },
          { id: 'custard', label: 'Custard', price: 15, swatch: '#F2D27E' },
          { id: 'strawberry', label: 'Strawberry', price: 20, swatch: '#D24E5A', bit: 'strawberry' },
          { id: 'pistachio', label: 'Pistachio', price: 35, swatch: '#A3B865', bit: 'pistachio' },
        ],
      },
      {
        id: 'fold', kind: 'process', stage: 'fold', label: 'Fold',
        headline: 'Roll it into a crescent.',
        subtitle: 'From the wide end to the tip, then curved gently into shape.',
        process: 'Shaping your crescent',
      },
      {
        id: 'bake', kind: 'process', stage: 'bake', label: 'Bake',
        headline: 'Into the oven.',
        subtitle: 'Eighteen minutes until golden, flaky, and smelling like morning.',
        process: 'Baking at 200°C',
      },
      {
        id: 'topping', kind: 'multi', stage: 'topping', label: 'Topping', summary: '{} Topping', max: 2,
        headline: 'Finish the top.',
        subtitle: 'Optional — choose up to two, or keep it beautifully bare.',
        options: [
          { id: 'almond', label: 'Almond', price: 10, swatch: '#D7A36B', bit: 'almond' },
          { id: 'sugar', label: 'Powdered Sugar', price: 5, swatch: '#FFFFFF', bit: 'sugar' },
          { id: 'chocolate', label: 'Chocolate', price: 10, swatch: '#4A2A1E', bit: 'chocolate' },
          { id: 'pistachio', label: 'Pistachio', price: 20, swatch: '#9CB45E', bit: 'pistachio' },
        ],
      },
      {
        id: 'qty', kind: 'quantity', stage: 'qty', label: 'Quantity', summary: '{}',
        headline: 'How many?',
        subtitle: 'Every croissant is folded to order.',
        options: [
          { id: 'q1', label: '1 piece', pieces: 1 },
          { id: 'q3', label: '3 pieces', pieces: 3 },
          { id: 'q6', label: '6 pieces', pieces: 6 },
          { id: 'q12', label: '12 pieces', pieces: 12 },
        ],
      },
    ],
  },

  {
    type: 'cookie',
    name: 'Cookie',
    thai: 'คุกกี้',
    renderer: 'cookie',
    accent: '#B07A58',
    tagline: 'Thick, generous, baked your way.',
    description: 'Brown-butter dough, loaded mix-ins, the texture you love.',
    basePrice: 45,
    defaultQuota: 60,
    multiples: true,
    titleTemplate: '{base} Cookie',
    floaters: ['chip', 'flour', 'nut', 'sugar'],
    steps: [
      {
        id: 'base', kind: 'single', stage: 'base', label: 'Dough', inTitle: true,
        headline: 'Mix the dough.',
        subtitle: 'Brown butter, brown sugar, and your flavour.',
        options: [
          { id: 'butter', label: 'Butter', price: 0, swatch: '#E8C690', baked: '#C68E50' },
          { id: 'chocolate', label: 'Chocolate', price: 0, swatch: '#6A4330', baked: '#4E2E20', bit: 'chocolate' },
          { id: 'matcha', label: 'Matcha', price: 10, swatch: '#A9BE7A', baked: '#879C58' },
          { id: 'redvelvet', label: 'Red Velvet', price: 10, swatch: '#AE4243', baked: '#8A2F31' },
        ],
      },
      {
        id: 'mixin', kind: 'multi', stage: 'mixin', label: 'Mix-in', summary: '{}', max: 2, default: ['chip'],
        headline: 'Fold in the good stuff.',
        subtitle: 'Choose up to two. We don’t hold back.',
        options: [
          { id: 'chip', label: 'Chocolate Chip', price: 0, swatch: '#3E2418', bit: 'chip' },
          { id: 'macadamia', label: 'Macadamia', price: 15, swatch: '#F1E3C4', bit: 'macadamia' },
          { id: 'almond', label: 'Almond', price: 10, swatch: '#C8955F', bit: 'almond' },
          { id: 'marshmallow', label: 'Marshmallow', price: 10, swatch: '#FFF3EE', bit: 'marshmallow' },
          { id: 'whitechoc', label: 'White Chocolate', price: 10, swatch: '#F4ECDC', bit: 'whitechoc' },
        ],
      },
      {
        id: 'shape', kind: 'process', stage: 'shape', label: 'Shape',
        headline: 'Roll, then press.',
        subtitle: 'Each one weighed at 90 grams and pressed by hand.',
        process: 'Portioning dough',
      },
      {
        id: 'texture', kind: 'single', stage: 'bake', label: 'Bake', summary: '{}',
        headline: 'Bake it your way.',
        subtitle: 'The oven decides the texture. You decide the oven.',
        options: [
          { id: 'soft', label: 'Soft', price: 0, note: 'Thick and pillowy', thick: 22, bake: 0.06 },
          { id: 'chewy', label: 'Chewy', price: 0, note: 'Golden edge, gooey middle', thick: 15, bake: 0.14 },
          { id: 'crispy', label: 'Crispy', price: 0, note: 'Thin and caramelised', thick: 9, bake: 0.26 },
        ],
      },
      {
        id: 'topping', kind: 'multi', stage: 'topping', label: 'Topping', summary: '{} Topping', max: 2, default: ['seasalt'],
        headline: 'A final touch.',
        subtitle: 'Added while it’s still warm.',
        options: [
          { id: 'seasalt', label: 'Sea Salt', price: 5, swatch: '#FFFFFF', bit: 'salt' },
          { id: 'chocolate', label: 'Chocolate', price: 10, swatch: '#4A2A1E', bit: 'chocolate' },
          { id: 'nuts', label: 'Nuts', price: 10, swatch: '#A46B3C', bit: 'nut' },
          { id: 'sugar', label: 'Sugar', price: 0, swatch: '#FFFDF8', bit: 'sugar' },
        ],
      },
      {
        id: 'qty', kind: 'quantity', stage: 'qty', label: 'Quantity', summary: '{}',
        headline: 'How many cookies?',
        subtitle: 'Packed in a box of kraft and tissue.',
        options: [
          { id: 'q3', label: '3 pieces', pieces: 3 },
          { id: 'q6', label: '6 pieces', pieces: 6 },
          { id: 'q12', label: '12 pieces', pieces: 12 },
        ],
      },
    ],
  },

  {
    type: 'macaron',
    name: 'Macaron',
    thai: 'มาการง',
    renderer: 'macaron',
    accent: '#B9A6CF',
    tagline: 'Delicate shells in your colour.',
    description: 'Aged almond meringue, smooth filling, a colour you choose.',
    basePrice: 40,
    defaultQuota: 96,
    multiples: true,
    titleTemplate: '{shell} Macaron',
    floaters: ['almond', 'sugar', 'berrycrumb', 'flour'],
    steps: [
      {
        id: 'shell', kind: 'single', stage: 'shell', label: 'Shell', inTitle: true,
        headline: 'Pipe the shells.',
        subtitle: 'Almond meringue, rested until it forms its signature feet.',
        options: [
          { id: 'vanilla', label: 'Vanilla', price: 0, swatch: '#F3E6C8', bit: 'vanilla' },
          { id: 'chocolate', label: 'Chocolate', price: 0, swatch: '#7A4E3A', bit: 'chocolate' },
          { id: 'matcha', label: 'Matcha', price: 5, swatch: '#B5C98A' },
          { id: 'strawberry', label: 'Strawberry', price: 0, swatch: '#F0B5BC', bit: 'strawberry' },
          { id: 'earlgrey', label: 'Earl Grey', price: 5, swatch: '#C9B8A8' },
          { id: 'pistachio', label: 'Pistachio', price: 5, swatch: '#C6D4A0', bit: 'pistachio' },
        ],
      },
      {
        id: 'color', kind: 'color', stage: 'shell', label: 'Colour', summary: '{} Shell', customPrice: 5,
        headline: 'Give it colour.',
        subtitle: 'Keep the natural tone of the flavour, or paint it your own.',
        options: [
          { id: 'natural', label: 'Natural', price: 0, swatch: null },
          { id: 'blush', label: 'Blush', price: 0, swatch: '#F3C3C7' },
          { id: 'lavender', label: 'Lavender', price: 0, swatch: '#CDBFE3' },
          { id: 'butter', label: 'Butter', label_th: 'เหลืองเนย', price: 0, swatch: '#F3E1A2' },
          { id: 'mint', label: 'Mint', price: 0, swatch: '#BFE0CF' },
          { id: 'sky', label: 'Sky', price: 0, swatch: '#BCD3E6' },
          { id: 'latte', label: 'Latte', price: 0, swatch: '#D8BFA5' },
        ],
      },
      {
        id: 'filling', kind: 'single', stage: 'filling', label: 'Filling', summary: '{} Filling',
        headline: 'Pipe the filling.',
        subtitle: 'A generous ring, right to the edge.',
        options: [
          { id: 'buttercream', label: 'Buttercream', price: 0, swatch: '#F6ECD8' },
          { id: 'ganache', label: 'Ganache', price: 5, swatch: '#4B2A1C', bit: 'chocolate' },
          { id: 'jam', label: 'Fruit Jam', price: 5, swatch: '#C9485A', bit: 'strawberry' },
          { id: 'pistachio', label: 'Pistachio Cream', price: 10, swatch: '#A9BE72', bit: 'pistachio' },
          { id: 'caramel', label: 'Salted Caramel', price: 5, swatch: '#C98A45' },
        ],
      },
      {
        id: 'sandwich', kind: 'process', stage: 'sandwich', label: 'Sandwich',
        headline: 'Press them together.',
        subtitle: 'Then a full day to mature, so shell and filling become one.',
        process: 'Maturing for 24 hours',
      },
      {
        id: 'decoration', kind: 'single', stage: 'decoration', label: 'Decoration', summary: '{}',
        headline: 'Decorate.',
        subtitle: 'Something small, something precious.',
        options: [
          { id: 'none', label: 'Keep it clean', price: 0 },
          { id: 'gold', label: 'Gold Leaf', price: 5, swatch: '#D4AF37', bit: 'goldleaf' },
          { id: 'drizzle', label: 'Chocolate Drizzle', price: 3, swatch: '#4A2A1E', bit: 'chocolate' },
          { id: 'berry', label: 'Freeze-dried Berry', price: 5, swatch: '#D8667A', bit: 'berrycrumb' },
        ],
      },
      {
        id: 'qty', kind: 'quantity', stage: 'qty', label: 'Quantity', summary: '{}',
        headline: 'How many in the box?',
        subtitle: 'Boxed in rows, ready to give.',
        options: [
          { id: 'q6', label: '6 pieces', pieces: 6 },
          { id: 'q12', label: '12 pieces', pieces: 12 },
          { id: 'q24', label: '24 pieces', pieces: 24 },
        ],
      },
    ],
  },

  {
    type: 'donut',
    name: 'Donut',
    thai: 'โดนัท',
    renderer: 'donut',
    accent: '#E3A2A8',
    tagline: 'Brioche rings, glazed to order.',
    description: 'Light brioche dough, a filled centre, a glaze you choose.',
    basePrice: 55,
    defaultQuota: 48,
    multiples: true,
    titleTemplate: '{glaze} Donut',
    floaters: ['sprinkle', 'sugar', 'strawberry', 'flour'],
    steps: [
      {
        id: 'dough', kind: 'single', stage: 'dough', label: 'Dough', summary: '{} Dough',
        headline: 'Knead the dough.',
        subtitle: 'A soft, buttery brioche, proofed overnight.',
        options: [
          { id: 'original', label: 'Original', price: 0, swatch: '#EBCB98', baked: '#C8843E' },
          { id: 'chocolate', label: 'Chocolate', price: 5, swatch: '#7A5038', baked: '#583524', bit: 'chocolate' },
          { id: 'matcha', label: 'Matcha', price: 10, swatch: '#BFCB92', baked: '#98A660' },
        ],
      },
      {
        id: 'shape', kind: 'process', stage: 'shape', label: 'Shape',
        headline: 'Shape the ring.',
        subtitle: 'Rolled, cut, and left to rise once more.',
        process: 'Cutting rings',
      },
      {
        id: 'fry', kind: 'process', stage: 'fry', label: 'Fry',
        headline: 'A golden bath.',
        subtitle: 'Ninety seconds a side, leaving that pale ring around the middle.',
        process: 'Frying at 175°C',
      },
      {
        id: 'filling', kind: 'single', stage: 'filling', label: 'Filling', summary: '{} Filling',
        headline: 'Fill it up.',
        subtitle: 'Piped in while warm. Or leave it light.',
        options: [
          { id: 'none', label: 'No filling', price: 0 },
          { id: 'custard', label: 'Custard', price: 15, swatch: '#F2D27E' },
          { id: 'chocolate', label: 'Chocolate', price: 15, swatch: '#4B2A1C', bit: 'chocolate' },
          { id: 'strawberry', label: 'Strawberry', price: 15, swatch: '#D24E5A', bit: 'strawberry' },
          { id: 'vanilla', label: 'Vanilla Cream', price: 15, swatch: '#FBF3DD', bit: 'vanilla' },
          { id: 'caramel', label: 'Salted Caramel', price: 20, swatch: '#C98A45' },
        ],
      },
      {
        id: 'glaze', kind: 'single', stage: 'glaze', label: 'Glaze', summary: '{} Glaze', inTitle: true,
        headline: 'Dip the glaze.',
        subtitle: 'One dip, one twist, then let it set.',
        options: [
          { id: 'chocolate', label: 'Chocolate', price: 0, swatch: '#5A3424', bit: 'chocolate' },
          { id: 'vanilla', label: 'Vanilla', price: 0, swatch: '#FBF2DF', bit: 'vanilla' },
          { id: 'strawberry', label: 'Strawberry', price: 0, swatch: '#EDA3AD', bit: 'strawberry' },
          { id: 'matcha', label: 'Matcha', price: 5, swatch: '#A9BE7A' },
          { id: 'sugar', label: 'Sugar Glaze', short: 'Sugar', price: 0, swatch: '#FFFDF8' },
        ],
      },
      {
        id: 'topping', kind: 'multi', stage: 'topping', label: 'Topping', summary: '{} Topping', max: 2, default: ['sprinkles'],
        headline: 'Top it off.',
        subtitle: 'While the glaze is still wet. Up to two.',
        options: [
          { id: 'sprinkles', label: 'Sprinkles', price: 5, swatch: '#E3A2A8', bit: 'sprinkle' },
          { id: 'almond', label: 'Almond', price: 10, swatch: '#D7A36B', bit: 'almond' },
          { id: 'chocolate', label: 'Chocolate', price: 10, swatch: '#4A2A1E', bit: 'chocolate' },
          { id: 'coconut', label: 'Coconut', price: 5, swatch: '#FFFFFF', bit: 'coconut' },
          { id: 'fruit', label: 'Fruit', price: 15, swatch: '#9DBB4C', bit: 'fruit' },
        ],
      },
      {
        id: 'qty', kind: 'quantity', stage: 'qty', label: 'Quantity', summary: '{}',
        headline: 'How many?',
        subtitle: 'Best within the day — we fry the morning of pickup.',
        options: [
          { id: 'q1', label: '1 piece', pieces: 1 },
          { id: 'q4', label: '4 pieces', pieces: 4 },
          { id: 'q6', label: '6 pieces', pieces: 6 },
          { id: 'q12', label: '12 pieces', pieces: 12 },
        ],
      },
    ],
  },

  {
    type: 'shiopan',
    name: 'Shio Pan',
    thai: 'ชิโอะปัง',
    renderer: 'shiopan',
    accent: '#9DB7C4',
    tagline: 'Salt, butter, and a crisp golden skirt.',
    description: 'A Japanese butter roll with a salty, crackly base.',
    basePrice: 45,
    defaultQuota: 40,
    multiples: true,
    titleTemplate: '{butter} Shio Pan',
    floaters: ['butter', 'salt', 'flour', 'herb'],
    steps: [
      {
        id: 'dough', kind: 'single', stage: 'dough', label: 'Dough', summary: '{} Dough',
        headline: 'Stretch the dough.',
        subtitle: 'Rolled long and thin into a soft triangle.',
        options: [
          { id: 'original', label: 'Original', price: 0, swatch: '#F2DDB1', baked: '#D59852' },
          { id: 'wholewheat', label: 'Whole Wheat', price: 5, swatch: '#D9BE95', baked: '#A87443' },
          { id: 'milk', label: 'Milk Bread', price: 5, swatch: '#F8EBCF', baked: '#DEA867' },
        ],
      },
      {
        id: 'butter', kind: 'single', stage: 'butter', label: 'Butter', inTitle: true,
        headline: 'Lay down the butter.',
        subtitle: 'A whole stick, right at the wide end. It melts into the crispy base.',
        options: [
          { id: 'salted', label: 'Salted Butter', price: 0, swatch: '#F5D776', bit: 'butter' },
          { id: 'french', label: 'French Butter', price: 15, swatch: '#F2CC62', bit: 'butter' },
          { id: 'garlic', label: 'Garlic Butter', price: 10, swatch: '#EBD58C', fleck: '#6E8B4C', bit: 'herb' },
        ],
      },
      {
        id: 'roll', kind: 'process', stage: 'roll', label: 'Roll',
        headline: 'Roll it tight.',
        subtitle: 'Butter on the inside, a gentle spiral on the outside.',
        process: 'Rolling',
      },
      {
        id: 'salt', kind: 'single', stage: 'salt', label: 'Salt', summary: '{}',
        headline: 'A pinch of salt.',
        subtitle: 'The whole point. Choose your crystal.',
        options: [
          { id: 'sea', label: 'Sea Salt', price: 0, swatch: '#FFFFFF', bit: 'salt' },
          { id: 'fleur', label: 'Fleur de Sel', price: 5, swatch: '#F7F4EE', bit: 'salt' },
          { id: 'smoked', label: 'Smoked Salt', price: 5, swatch: '#B9A797', bit: 'smokedsalt' },
        ],
      },
      {
        id: 'bake', kind: 'process', stage: 'bake', label: 'Bake',
        headline: 'Bake until it crackles.',
        subtitle: 'The butter escapes and fries the base into a lacy, golden skirt.',
        process: 'Baking at 220°C',
      },
      {
        id: 'topping', kind: 'multi', stage: 'topping', label: 'Topping', summary: '{} Topping', max: 2,
        headline: 'Anything on top?',
        subtitle: 'Optional. Choose up to two.',
        options: [
          { id: 'sesame', label: 'Sesame', price: 5, swatch: '#F1E2C0', bit: 'sesame' },
          { id: 'herb', label: 'Herb', price: 5, swatch: '#6E8B4C', bit: 'herb' },
          { id: 'cheese', label: 'Cheese', price: 10, swatch: '#F0C35A', bit: 'cheese' },
          { id: 'seasalt', label: 'Extra Sea Salt', price: 0, swatch: '#FFFFFF', bit: 'salt' },
        ],
      },
      {
        id: 'qty', kind: 'quantity', stage: 'qty', label: 'Quantity', summary: '{}',
        headline: 'How many rolls?',
        subtitle: 'Warm them for 3 minutes at home for the full crackle.',
        options: [
          { id: 'q1', label: '1 piece', pieces: 1 },
          { id: 'q4', label: '4 pieces', pieces: 4 },
          { id: 'q8', label: '8 pieces', pieces: 8 },
        ],
      },
    ],
  },

  {
    type: 'wholewheat',
    name: 'Whole Wheat',
    thai: 'ขนมปังโฮลวีต',
    renderer: 'wholewheat',
    accent: '#A3AE7F',
    tagline: 'Honest grain, soft crumb.',
    description: 'A nourishing loaf with the seeds you choose.',
    basePrice: 120,
    defaultQuota: 16,
    titleTemplate: '{flour} Loaf',
    floaters: ['wheat', 'seed', 'flour', 'grain'],
    steps: [
      {
        id: 'flour', kind: 'single', stage: 'flour', label: 'Flour', inTitle: true,
        headline: 'Choose your flour.',
        subtitle: 'Stone-milled, from the whole grain.',
        options: [
          { id: 'classic', label: 'Classic Whole Wheat', short: 'Whole Wheat', price: 0, swatch: '#C79E6E', baked: '#8A5A33', bit: 'wheat' },
          { id: 'half', label: 'Whole Wheat + White Flour', short: 'Half & Half', price: 0, swatch: '#DDBF92', baked: '#A06B3B', bit: 'flour' },
          { id: 'multigrain', label: 'Multigrain', price: 20, swatch: '#B88E5F', baked: '#7E5230', fleck: true, bit: 'grain' },
        ],
      },
      {
        id: 'seeds', kind: 'multi', stage: 'seeds', label: 'Seeds', summary: '{}', max: 3, default: ['sunflower'],
        headline: 'Add grains & seeds.',
        subtitle: 'Toasted first, then folded through and pressed on top. Up to three.',
        options: [
          { id: 'sunflower', label: 'Sunflower Seed', price: 10, swatch: '#9A9A8C', bit: 'sunflower' },
          { id: 'pumpkin', label: 'Pumpkin Seed', price: 15, swatch: '#7E9A55', bit: 'pumpkin' },
          { id: 'flax', label: 'Flaxseed', price: 10, swatch: '#7A4E2E', bit: 'flax' },
          { id: 'sesame', label: 'Sesame', price: 5, swatch: '#F1E2C0', bit: 'sesame' },
          { id: 'mixed', label: 'Mixed Seeds', price: 20, swatch: '#B7A27A', bit: 'grain' },
        ],
      },
      {
        id: 'shape', kind: 'process', stage: 'shape', label: 'Shape',
        headline: 'Shape the loaf.',
        subtitle: 'Folded tight and set into the tin to rise.',
        process: 'Proofing in the tin',
      },
      {
        id: 'bake', kind: 'process', stage: 'bake', label: 'Bake',
        headline: 'Bake low and slow.',
        subtitle: 'Forty minutes for a deep crust and a tender middle.',
        process: 'Baking at 190°C',
      },
      {
        id: 'size', kind: 'single', stage: 'size', label: 'Size', summary: '{} Loaf',
        headline: 'Pick a size.',
        subtitle: 'Sliced on request at pickup.',
        options: [
          { id: 'small', label: 'Small', price: 0, scale: 0.8, note: '450 g' },
          { id: 'medium', label: 'Medium', price: 40, scale: 0.92, note: '700 g' },
          { id: 'large', label: 'Large', price: 90, scale: 1.04, note: '1 kg' },
        ],
      },
    ],
  },

  {
    type: 'sourdough',
    name: 'Sourdough',
    thai: 'ซาวร์โดว์',
    renderer: 'sourdough',
    accent: '#8E8B5A',
    tagline: 'Three days, one living starter.',
    description: 'Slow-fermented, scored by hand, baked dark.',
    basePrice: 180,
    defaultQuota: 12,
    titleTemplate: '{mixin} Sourdough',
    floaters: ['wheat', 'flour', 'grain', 'olive'],
    steps: [
      {
        id: 'starter', kind: 'single', stage: 'starter', label: 'Starter', summary: '{} Profile',
        headline: 'Feed the starter.',
        subtitle: 'Our seven-year-old starter sets the flavour profile.',
        options: [
          { id: 'classic', label: 'Classic', price: 0, swatch: '#EADCC0', crust: '#6B4424', bubbles: 6, note: 'Balanced tang' },
          { id: 'mild', label: 'Mild', price: 0, swatch: '#F3EAD7', crust: '#86592F', bubbles: 4, note: 'Gentle and milky' },
          { id: 'rustic', label: 'Rustic', price: 20, swatch: '#D7C19C', crust: '#53341C', bubbles: 9, note: 'Bold, deep sour' },
        ],
      },
      {
        id: 'mixin', kind: 'multi', stage: 'dough', label: 'Dough', summary: '{}', max: 2, inTitle: true, emptyLabel: 'Plain', emptyLabel_th: 'ธรรมดา',
        headline: 'Mix the dough.',
        subtitle: 'Keep it pure, or fold something through. Up to two.',
        options: [
          { id: 'olive', label: 'Olive', price: 40, swatch: '#5D5B33', bit: 'olive' },
          { id: 'cheese', label: 'Cheese', price: 50, swatch: '#F0C35A', bit: 'cheese' },
          { id: 'garlic', label: 'Garlic', price: 30, swatch: '#F3EBDA', bit: 'garlic' },
          { id: 'cranwal', label: 'Cranberry & Walnut', price: 60, swatch: '#B03A48', bit: 'cranberry' },
        ],
      },
      {
        id: 'texture', kind: 'single', stage: 'ferment', label: 'Ferment', summary: '{} Texture',
        headline: 'Let it ferment.',
        subtitle: 'Time shapes the crumb. How open do you like it?',
        options: [
          { id: 'soft', label: 'Soft', price: 0, holes: 'small', note: 'Tight, tender crumb' },
          { id: 'open', label: 'Open Crumb', price: 20, holes: 'large', note: 'Glossy, airy pockets' },
          { id: 'chewy', label: 'Chewy', price: 0, holes: 'medium', note: 'Dense and satisfying' },
        ],
      },
      {
        id: 'shape', kind: 'single', stage: 'shape', label: 'Shape', summary: '{}',
        headline: 'Shape it.',
        subtitle: 'Round and proud, or long and elegant.',
        options: [
          { id: 'boule', label: 'Boule', price: 0, note: 'Round' },
          { id: 'batard', label: 'Batard', price: 0, note: 'Oval' },
        ],
      },
      {
        id: 'score', kind: 'process', stage: 'score', label: 'Score',
        headline: 'One confident score.',
        subtitle: 'A single blade stroke that lets it bloom in the oven.',
        process: 'Scoring',
      },
      {
        id: 'bake', kind: 'process', stage: 'bake', label: 'Bake',
        headline: 'Bake it dark.',
        subtitle: 'Fifty minutes in a lidded pot. The ear rises, the crust crackles.',
        process: 'Baking at 250°C',
      },
      {
        id: 'size', kind: 'single', stage: 'size', label: 'Size', summary: '{}',
        headline: 'Choose a size.',
        subtitle: 'Keeps beautifully for four days.',
        options: [
          { id: 'small', label: 'Small', price: 0, scale: 0.82, note: '500 g' },
          { id: 'medium', label: 'Medium', price: 60, scale: 0.94, note: '800 g' },
          { id: 'large', label: 'Large', price: 120, scale: 1.04, note: '1.1 kg' },
        ],
      },
    ],
  },

  {
    type: 'baguette',
    name: 'French Bread',
    thai: 'บาแก็ต',
    renderer: 'baguette',
    accent: '#D3A35A',
    tagline: 'Crackling crust, honeycomb middle.',
    description: 'A long, slow-fermented baguette with crisp ears.',
    basePrice: 70,
    defaultQuota: 30,
    multiples: true,
    titleTemplate: '{dough} Baguette',
    floaters: ['wheat', 'flour', 'grain', 'butter'],
    steps: [
      {
        id: 'dough', kind: 'single', stage: 'dough', label: 'Dough', inTitle: true,
        headline: 'Mix the dough.',
        subtitle: 'Just flour, water, salt and time.',
        options: [
          { id: 'classic', label: 'Classic', price: 0, swatch: '#EFDDB8', baked: '#C9893F', bit: 'flour' },
          { id: 'wholewheat', label: 'Whole Wheat', price: 10, swatch: '#D7BC93', baked: '#A06A36', bit: 'wheat' },
          { id: 'multigrain', label: 'Multigrain', price: 15, swatch: '#CDB28A', baked: '#93633A', fleck: true, bit: 'grain' },
        ],
      },
      {
        id: 'shape', kind: 'process', stage: 'shape', label: 'Shape',
        headline: 'Stretch it long.',
        subtitle: 'Pre-shaped, rested, then rolled out from the centre.',
        process: 'Shaping',
      },
      {
        id: 'size', kind: 'single', stage: 'shape', label: 'Size', summary: '{}',
        headline: 'How long?',
        subtitle: 'From a picnic mini to a full table loaf.',
        options: [
          { id: 'mini', label: 'Mini', price: 0, length: 200, note: '25 cm' },
          { id: 'standard', label: 'Standard', price: 20, length: 290, note: '55 cm' },
          { id: 'large', label: 'Large', price: 45, length: 340, note: '70 cm' },
        ],
      },
      {
        id: 'score', kind: 'process', stage: 'score', label: 'Score',
        headline: 'Score the top.',
        subtitle: 'Five overlapping cuts — they open into crisp ears.',
        process: 'Scoring',
      },
      {
        id: 'texture', kind: 'single', stage: 'bake', label: 'Bake', summary: '{}',
        headline: 'Bake with steam.',
        subtitle: 'How crisp should the crust be?',
        options: [
          { id: 'crisp', label: 'Classic Crisp', price: 0, depth: 0, note: 'Golden and crackling' },
          { id: 'soft', label: 'Soft Interior', price: 0, depth: -0.12, note: 'Paler, gentler crust' },
          { id: 'rustic', label: 'Extra Rustic', price: 5, depth: 0.2, note: 'Dark, floury, bold', dust: true },
        ],
      },
      {
        id: 'qty', kind: 'quantity', stage: 'qty', label: 'Quantity', summary: '{}',
        headline: 'How many loaves?',
        subtitle: 'Baked the morning of pickup.',
        options: [
          { id: 'q1', label: '1 loaf', pieces: 1 },
          { id: 'q2', label: '2 loaves', pieces: 2 },
          { id: 'q4', label: '4 loaves', pieces: 4 },
        ],
      },
    ],
  },
]

export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((p) => [p.type, p]))
