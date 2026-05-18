import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react'
import { inpaintImage } from './Inpaint'

const Editor = forwardRef(({ image, mode }, ref) => {
  const canvasRef = useRef(null)
  const originalImageRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [mask, setMask] = useState(null)
  const [brushSize, setBrushSize] = useState(18)
  const [history, setHistory] = useState([])
  const [canUndo, setCanUndo] = useState(false)

  useImperativeHandle(ref, () => ({
    getCanvasUrl: () => canvasRef.current.toDataURL('image/png'),
    undo
  }))

  const saveToHistory = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const canvasData = canvas.toDataURL()
    setHistory(prev => [...prev, canvasData])
    setCanUndo(true)
  }

  const undo = () => {
    if (history.length === 0) return
    const newHistory = [...history]
    const lastState = newHistory.pop()
    setHistory(newHistory)
    setCanUndo(newHistory.length > 0)
    
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      
      if (mask) {
        const mctx = mask.getContext('2d')
        mctx.clearRect(0, 0, mask.width, mask.height)
        mctx.drawImage(img, 0, 0)
      }
    }
    img.src = lastState
  }

  useEffect(() => {
    setHistory([])
    setCanUndo(false)
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      originalImageRef.current = img
      const m = document.createElement('canvas')
      m.width = img.width
      m.height = img.height
      setMask(m)
    }
    img.src = image
  }, [image])

  const startDraw = (e) => {
    saveToHistory()
    setIsDrawing(true)
  }
  const draw = (e) => {
    if (!isDrawing || !mask) return
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top) * scaleY
    const mctx = mask.getContext('2d')
    mctx.fillStyle = 'white'
    mctx.lineWidth = brushSize
    const radius = brushSize / 2
    if (mode === 'brush') {
      mctx.beginPath()
      mctx.arc(x, y, radius, 0, Math.PI*2)
      mctx.fill()
    } else {
      mctx.fillRect(x - radius, y - radius, brushSize, brushSize)
    }
    const ctx = canvas.getContext('2d')
    ctx.drawImage(mask, 0, 0)
  }

  const endDraw = async () => {
    setIsDrawing(false)
    if (!mask) return
    const canvas = canvasRef.current
    const result = await inpaintImage(canvas, mask)
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(result, 0, 0)
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <span>笔刷大小:</span>
          <input
            type="range"
            min="5"
            max="50"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-32"
          />
          <span>{brushSize}px</span>
          <div
            className="border border-gray-400 bg-white ml-2"
            style={{
              width: brushSize,
              height: brushSize,
              minWidth: 18,
              minHeight: 18,
              borderRadius: mode === 'brush' ? '50%' : '2px'
            }}
          />
        </label>
        <button
          onClick={undo}
          disabled={!canUndo}
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300"
        >
          撤销
        </button>
      </div>
      <canvas
        ref={canvasRef}
        className="border shadow-lg max-w-full max-h-[70vh]"
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={endDraw}
        onMouseLeave={endDraw}
      />
    </div>
  )
})

export default Editor
