/**
 * notebookOptions.js
 * All selectable options presented to the customer during customisation.
 */

/** Notebook ruling / style types */
export const notebookTypes = [
  { id: 'ruled',    label: 'Ruled'     },
  { id: 'unruled',  label: 'Unruled'   },
  { id: '2-line',   label: '2 Line'    },
  { id: '4-line',   label: '4 Line'    },
  { id: 'graph',    label: 'Graph'     },
  { id: 'dot-grid', label: 'Dot Grid'  },
]

/** Available page counts (must match keys in priceSettings.pagePrices) */
export const pageOptions = [80, 160, 200, 240]

/** Cover type options */
export const coverOptions = [
  { id: 'default', label: 'Default Cover'  },
  { id: 'upload',  label: 'Upload My Cover' },
]
