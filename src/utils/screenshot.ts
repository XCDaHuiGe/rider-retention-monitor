import html2canvas from 'html2canvas'
import { saveAs } from 'file-saver'

/**
 * 对指定 DOM 元素截图并下载为 PNG
 * @param element 要截图的 DOM 元素
 * @param filename 下载文件名（不含扩展名）
 */
export async function captureElement(
  element: HTMLElement,
  filename: string
): Promise<void> {
  const originalStyles: { el: HTMLElement; prop: string; value: string }[] = []

  try {
    // 遍历元素树，将 oklab 颜色临时替换为 hex
    walkAndFixOklab(element, originalStyles)

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    })
    canvas.toBlob((blob) => {
      if (blob) {
        saveAs(blob, `${filename}_${new Date().toISOString().slice(0, 10)}.png`)
      }
    })
  } catch (error) {
    console.error('截图失败:', error)
  } finally {
    // 恢复原始样式
    for (const { el, prop, value } of originalStyles) {
      if (value === '') {
        el.style.removeProperty(prop)
      } else {
        el.style.setProperty(prop, value)
      }
    }
  }
}

function walkAndFixOklab(
  root: HTMLElement,
  originalStyles: { el: HTMLElement; prop: string; value: string }[]
) {
  const allElements = root.querySelectorAll<HTMLElement>('*')
  const props = ['backgroundColor', 'color', 'borderColor', 'borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor', 'outlineColor']

  for (const el of [root, ...allElements]) {
    const cs = getComputedStyle(el)
    for (const prop of props) {
      const val = (cs as any)[prop]
      if (val && val.includes('oklab')) {
        originalStyles.push({ el, prop, value: el.style.getPropertyValue(prop) })
        el.style.setProperty(prop, convertOklabToRgb(val))
      }
    }
  }
}

function convertOklabToRgb(oklabColor: string): string {
  const match = oklabColor.match(/oklab\s*\(\s*([\d.]+)/)
  if (match) {
    const l = parseFloat(match[1])
    if (l < 0.3) return '#1a1a1a'
    if (l < 0.5) return '#4a4a4a'
    if (l < 0.7) return '#8a8a8a'
    return '#f5f5f5'
  }
  return '#ffffff'
}
