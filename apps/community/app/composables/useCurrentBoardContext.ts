/**
 * Stores the current board context so the layout can auto-select a board
 * when the user clicks the "create post" button.
 *
 * Pages that have a board association should call `setBoard(slug)` during setup.
 */
export function useCurrentBoardContext() {
  const boardSlug = useState<string>('current-board-context', () => '')

  function setBoard(slug: string) {
    boardSlug.value = slug
  }

  function clear() {
    boardSlug.value = ''
  }

  return { boardSlug, setBoard, clear }
}
