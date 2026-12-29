/**
 * products.js
 * Static catalog of all NoteCraft notebooks.
 * Prices are NOT stored here — see priceSettings.js
 */

const products = [
  {
    id: 'ruled',
    name: 'Ruled Notebook',
    type: 'ruled',
    description:
      'Classic ruled notebook for everyday writing. Perfectly spaced lines keep your handwriting neat and consistent.',
    image: '',
    rating: 4.8,
    featured: true,
  },
  {
    id: 'unruled',
    name: 'Unruled Notebook',
    type: 'unruled',
    description:
      'Blank canvas for your ideas. Perfect for sketching, doodling, brainstorming, and freeform notes.',
    image: '',
    rating: 4.7,
    featured: true,
  },
  {
    id: '2-line',
    name: '2 Line Notebook',
    type: '2-line',
    description:
      'Two-line ruled pages ideal for handwriting practice and primary school students.',
    image: '',
    rating: 4.6,
    featured: false,
  },
  {
    id: '4-line',
    name: '4 Line Notebook',
    type: '4-line',
    description:
      'Four-line ruled pages — perfect for learning cursive writing and improving letter formation.',
    image: '',
    rating: 4.6,
    featured: false,
  },
  {
    id: 'graph',
    name: 'Graph Notebook',
    type: 'graph',
    description:
      'Grid-ruled pages for technical drawing, mathematics, engineering notes, and data plotting.',
    image: '',
    rating: 4.9,
    featured: true,
  },
  {
    id: 'dot-grid',
    name: 'Dot Grid Notebook',
    type: 'dot-grid',
    description:
      'Subtle dot grid layout — the favourite of bullet journalers, designers, and creative planners.',
    image: '',
    rating: 4.8,
    featured: true,
  },
]

export default products
