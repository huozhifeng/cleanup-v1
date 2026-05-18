import { useState, useRef } from 'react'
import Editor from './Editor'

export default function App() {
  const [image, setImage] = useState(null)
  const [mode, setMode] = useState('brush')
  const fileRef = useRef(null)
  const editorRef = useRef(null)

  const handleUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(URL.createObjectURL(file))
  }

  // 重置画布
  const resetCanvas = () => {
    setImage(null)
    fileRef.current.value = ''
  }

  // 下载图片
  const downloadImg = () => {
    if(!editorRef.current) return
    const link = document.createElement('a')
    link.download = 'cleanup-result.png'
    link.href = editorRef.current.getCanvasUrl()
    link.click()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="w-full py-4 px-6 flex flex-wrap gap-3 justify-between items-center bg-white shadow">
        <h1 className="text-xl font-bold">Cleanup 图片物体移除</h1>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setMode('brush')}
            className={`px-3 py-1 rounded ${mode==='brush'?'bg-black text-white':'bg-gray-200'}`}>
            画笔涂抹
          </button>
          <button onClick={() => setMode('rect')}
            className={`px-3 py-1 rounded ${mode==='rect'?'bg-black text-white':'bg-gray-200'}`}>
            框选删除
          </button>
          <button onClick={resetCanvas} className="px-3 py-1 bg-gray-500 text-white rounded">
            重置
          </button>
          <button onClick={downloadImg} className="px-3 py-1 bg-green-600 text-white rounded">
            下载图片
          </button>
          <button onClick={() => fileRef.current.click()}
            className="px-3 py-1 bg-blue-600 text-white rounded">
            上传图片
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden"/>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        {image ? <Editor ref={editorRef} image={image} mode={mode}/>
               : <div className="text-gray-500 text-lg">上传图片，涂抹/框选即可移除多余物体</div>}
      </main>
    </div>
  )
}