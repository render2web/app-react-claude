import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import { useRef, useState } from 'react'

/**
 * Hook para exportar un elemento DOM a PDF.
 * Captura el contenido referenciado como imagen PNG y lo distribuye en páginas A4.
 *
 * @param filename - Nombre del archivo PDF a descargar (sin extensión)
 * @returns ref a adjuntar al elemento a exportar, estado de carga y función de exportación
 */
const useExportPdf = (filename: string) => {
  const ref = useRef<HTMLDivElement>(null)
  const [isExporting, setIsExporting] = useState(false)

  const exportPdf = async () => {
    if (!ref.current || isExporting) return

    setIsExporting(true)
    try {
      const dataUrl = await toPng(ref.current, { cacheBust: true, pixelRatio: 2 })
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const props = pdf.getImageProperties(dataUrl)
      const imgHeight = (props.height * pageWidth) / props.width

      let heightLeft = imgHeight
      let position = 0

      pdf.addImage(dataUrl, 'PNG', 0, position, pageWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft > 0) {
        position -= pageHeight
        pdf.addPage()
        pdf.addImage(dataUrl, 'PNG', 0, position, pageWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`${filename}.pdf`)
    } finally {
      setIsExporting(false)
    }
  }

  return { ref, isExporting, exportPdf }
}

export default useExportPdf
