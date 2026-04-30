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
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        // 修复 html2canvas 不支持 oklab 颜色函数的问题
        // 遍历所有元素，将 oklab 颜色转换为 rgb
        const allElements = clonedDoc.querySelectorAll('*')
        allElements.forEach((el) => {
          const htmlEl = el as HTMLElement
          const computedStyle = clonedDoc.defaultView?.getComputedStyle(htmlEl)
          if (computedStyle) {
            // 处理背景色
            const bgColor = computedStyle.backgroundColor
            if (bgColor && bgColor.includes('oklab')) {
              htmlEl.style.backgroundColor = convertOklabToRgb(bgColor)
            }
            // 处理文字颜色
            const color = computedStyle.color
            if (color && color.includes('oklab')) {
              htmlEl.style.color = convertOklabToRgb(color)
            }
            // 处理边框颜色
            const borderColor = computedStyle.borderColor
            if (borderColor && borderColor.includes('oklab')) {
              htmlEl.style.borderColor = convertOklabToRgb(borderColor)
            }
          }
        })
      },
    })
    canvas.toBlob((blob) => {
      if (blob) {
        saveAs(blob, `${filename}_${new Date().toISOString().slice(0, 10)}.png`)
      }
    })
  } catch (error) {
    console.error('截图失败:', error)
    // 降级处理：尝试不使用 onclone
    try {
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
    } catch (fallbackError) {
      console.error('降级截图也失败:', fallbackError)
    }
  }
}

/**
 * 将 oklab 颜色转换为 rgb（简单实现）
 * 由于无法精确转换，这里返回一个安全的默认颜色
 */
function convertOklabToRgb(oklabColor: string): string {
  // oklab 颜色格式: oklab(L a b / alpha) 或 oklab(L a b)
  // 简单处理：返回一个安全的默认颜色
  // 如果是深色（L < 0.5），返回深灰色；否则返回浅灰色
  const match = oklabColor.match(/oklab\s*\(\s*([\d.]+)/)
  if (match) {
    const l = parseFloat(match[1])
    if (l < 0.3) return '#1a1a1a' // 深色
    if (l < 0.5) return '#4a4a4a' // 中深色
    if (l < 0.7) return '#8a8a8a' // 中浅色
    return '#f5f5f5' // 浅色
  }
  return '#ffffff'
}
