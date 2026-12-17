import * as React from 'react'

export function useAccessibleDescription(
  document: Document | undefined,
  description: string,
  id: string,
) {
  React.useEffect(() => {
    if (!document) {
      return
    }

    const accessibleDescriptionElement = document.createElement('div')

    accessibleDescriptionElement.setAttribute('id', id)
    accessibleDescriptionElement.style.display = 'none'
    accessibleDescriptionElement.textContent = description

    document.body.appendChild(accessibleDescriptionElement)

    return () => {
      accessibleDescriptionElement.remove()
    }
  }, [description, document, id])
}
