import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import { HiOutlineMicrophone, HiOutlineShieldCheck, HiOutlineDocumentText } from 'react-icons/hi'

const API = '/api'

export default function TranscriptionPage() {
  const { theme } = useTheme()
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const fileInputRef = useRef(null)

  const handleUpload = async (fileObj) => {
    if (!fileObj) return
    setFile(fileObj)
    setLoading(true)
    setResult(null)

    const formData = new FormData()
    formData.append('file', fileObj)

    try {
      const res = await axios.post(`${API}/transcribe_audio`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
    } catch (err) {
      console.error(err)
      alert("Error transcribing audio.")
    }
    setLoading(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 page-container"
    >
      <div className="text-center mb-10 text-emerald-500">
        <HiOutlineShieldCheck className="text-4xl mx-auto mb-4" />
        <h1 className="font-display font-black text-4xl mb-4 tracking-tight">
          Private Local <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">Transcription</span>
        </h1>
        <p className={`max-w-2xl mx-auto ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
          Upload your lecture audio. VeriText processes the speech entirely on your local hardware (Apple Silicon MPS), ensuring maximum data privacy and zero cloud transmission.
        </p>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 gap-8">
        {!result && !loading && (
          <GlassCard className="p-16 text-center cursor-pointer border-2 border-dashed border-emerald-500/30 hover:border-emerald-500/60 hover:bg-emerald-500/5 transition-all" hover={false} onClick={() => fileInputRef.current?.click()}>
             <HiOutlineMicrophone className="text-6xl text-emerald-500 mx-auto mb-6 opacity-80" />
             <h3 className="text-xl font-bold mb-2">Upload Lecture Audio</h3>
             <p className="opacity-60 text-sm mb-4">Accepts MP3, WAV, M4A up to 100MB</p>
             <input
               ref={fileInputRef}
               type="file"
               accept="*"
               className="hidden"
               onChange={e => handleUpload(e.target.files[0])}
             />
             <div className="px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold inline-block mx-auto">
               100% OFF-GRID PROCESSING
             </div>
          </GlassCard>
        )}

        {loading && (
          <GlassCard className="p-16 text-center border border-emerald-500/30 bg-emerald-500/5" hover={false}>
             <div className="w-20 h-20 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin mx-auto mb-6" />
             <h3 className="text-xl font-bold mb-2 text-emerald-400">Loading Local ASR Model...</h3>
             <p className="opacity-60 text-sm">Processing {file?.name} on Apple Silicon GPU</p>
          </GlassCard>
        )}

         {result && !loading && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
               <GlassCard className="p-8 border border-emerald-500/20" hover={false}>
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-display font-bold flex items-center gap-2">
                       <HiOutlineDocumentText className="text-emerald-500" /> Transcription Viewer
                    </h2>
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-500 rounded text-xs font-bold tracking-widest uppercase border border-emerald-500/30">
                       {result.hardware_used}
                    </span>
                 </div>
                 
                 <div className="mb-6 p-4 rounded-xl bg-black/20 border border-white/5">
                    <h4 className="text-xs uppercase tracking-widest opacity-60 font-bold mb-2 text-emerald-400">AI Summary</h4>
                    <p className="text-sm italic opacity-90">{result.summary}</p>
                 </div>

                 <div className="mb-6">
                    <h4 className="text-xs uppercase tracking-widest opacity-60 font-bold mb-2 text-emerald-400">Extracted Concepts</h4>
                    <div className="flex gap-2 flex-wrap">
                       {result.key_terms.map((k, i) => (
                           <span key={i} className="px-2 py-1 bg-white/5 border border-white/10 rounded text-xs">
                             {k}
                           </span>
                       ))}
                    </div>
                 </div>

                 <div>
                    <h4 className="text-xs uppercase tracking-widest opacity-60 font-bold mb-2 text-emerald-400">Full Transcript</h4>
                    <div className="p-6 bg-white/5 rounded-xl border border-white/5 text-sm leading-relaxed max-h-[300px] overflow-y-auto">
                       {result.transcription}
                    </div>
                 </div>
               </GlassCard>
            </motion.div>
         )}
      </div>
    </motion.div>
  )
}
