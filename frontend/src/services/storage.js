const STORAGE_KEY = 'lavender_board_items';

// Load all saved nodes when the app starts
export function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to load items:', err);
    return [];
  }
}

// Overwrite the entire list (great for useEffect auto-saving)
export function saveAllItems(nodes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nodes));
  } catch (err) {
    console.error('Failed to save items:', err);
  }
}

export function updateItemContent(id, newRawContent, width, height) {
  const nodes = loadItems();
  const updated = nodes.map((node) =>
    node.id === id
      ? {
          ...node,
          data: {
            ...node.data,
            rawContent: newRawContent,
            ...(width && { width }),
            ...(height && { height }),
          },
        }
      : node
  );
  saveAllItems(updated);
}
export function deleteItem(id) {
  const nodes = loadItems();
  const filtered = nodes.filter((node) => node.id !== id);
  saveAllItems(filtered);
}
