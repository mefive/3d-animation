// Keep the full-screen scene and its keyboard shortcuts isolated from the host.
export const sceneUrl = new URL('./rama.html', import.meta.url).href

export function mountRama(container, { src = sceneUrl, title = '与罗摩相会' } = {}) {
  const frame = container.ownerDocument.createElement('iframe')
  frame.src = src
  frame.title = title
  frame.allowFullscreen = true
  frame.style.cssText = 'display:block;width:100%;height:100%;border:0'
  container.appendChild(frame)
  return frame
}
