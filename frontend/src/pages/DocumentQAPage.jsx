import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import GlassCard from '../components/GlassCard'
import { HiOutlineCloudUpload, HiOutlinePaperAirplane, HiOutlineDocumentText } from 'react-icons/hi'
import ReactMarkdown from 'react-markdown'
import mermaid from 'mermaid'

/**
 * DocumentQAPage – Hero Section
 * Intelligent RAG interface featuring Generative LLM QA and dynamic diagram rendering.
 */

const API = '/api'

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    fontFamily: '"Inter", sans-serif',
    primaryColor: '#8b5cf6',
    primaryTextColor: '#fff',
    primaryBorderColor: '#6d28d9',
    lineColor: '#cbd5e1',
    secondaryColor: '#3b82f6',
    tertiaryColor: '#10b981'
  }
})

const MermaidChart = ({ chartCode }) => {
  const chartRef = useRef(null)
  const [error, setError] = useState(false)
  const [svg, setSvg] = useState(null)

  useEffect(() => {
    if (chartCode) {
      setError(false)
      // Clean the code: remove backticks, accidental headers, etc.
      const cleanCode = chartCode
        .trim()
        .replace(/^```mermaid\n?/, '')
        .replace(/\n?```$/, '')
        .replace(/\\n/g, '\n')
      
      try {
        const id = 'mermaid-' + Math.random().toString(36).substr(2, 9)
        mermaid.render(id, cleanCode)
          .then((result) => {
            setSvg(result.svg)
          })
          .catch(e => {
            console.error("Mermaid sync error", e)
            setError(true)
          });
      } catch (e) {
        console.error("Mermaid render error:", e)
        setError(true)
      }
    }
  }, [chartCode])

  if (error) {
    return (
      <div className="my-4 border border-red-500/30 bg-red-500/5 p-6 rounded-2xl text-center">
        <p className="text-sm text-red-400">Could not render diagram. The AI might have generated invalid syntax.</p>
        <pre className="text-[10px] mt-2 opacity-40 overflow-hidden">{chartCode.slice(0, 50)}...</pre>
      </div>
    )
  }

  return (
    <div 
      className="my-4 overflow-x-auto bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex justify-center shadow-inner min-h-[100px]"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

export default function DocumentQAPage() {
  const { theme } = useTheme()
  const [docId, setDocId] = useState(null)
  const [docInfo, setDocInfo] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [asking, setAsking] = useState(false)
  const [socraticMode, setSocraticMode] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)

  /* ---- Upload Logic ---- */
  const handleUpload = async (file) => {
    if (!file) return
    const valid = file.name.toLowerCase().endsWith('.pdf') || file.name.toLowerCase().endsWith('.doc') || file.name.toLowerCase().endsWith('.docx')
    if (!valid) {
      alert('Please upload a PDF or Word document (.doc, .docx).')
      return
    }

    setUploading(true)
    setDocId(null)
    setMessages([])
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await axios.post(`${API}/upload_document`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setDocId(res.data.doc_id)
      setDocInfo(res.data)
      setMessages([{
        role: 'system',
        content: `**Document processed successfully!**\n\nI've read and structured your notes (${res.data.num_chunks} text blocks). I am ready to act as your personal AI tutor.\n\nAsk me anything, or demand visualizations like:\n- *\"Draw a mind map of the core concepts\"*\n- *\"Explain the main theme in a table\"*`,
      }])
    } catch (err) {
      console.error(err)
      setMessages([{ role: 'system', content: '❌ Failed to process document. Please try again.' }])
    }
    setUploading(false)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleUpload(file)
  }

  /* ---- Q&A Logic ---- */
  const handleAsk = async () => {
    if (!question.trim() || !docId) return

    const userMsg = { role: 'user', content: question }
    setMessages(prev => [...prev, userMsg])
    setQuestion('')
    setAsking(true)

    try {
      const res = await axios.post(`${API}/pdf_qa`, {
        doc_id: docId,
        question: question,
        mode: socraticMode ? 'socratic' : 'direct'
      })

      const answer = res.data.answer || 'I could not find anything relevant in your notes.'
      const evidence = res.data.relevant_passages || []
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: answer,
        evidence: evidence,
        confidence: res.data.confidence_scores ? Math.max(...res.data.confidence_scores) : 0
      }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ AI Generation failed. Are you sure the backend engine is running?' }])
    }
    setAsking(false)
  }

  /* ---- Suggestions ---- */
  const suggestions = [
    "Summarize the key takeaways",
    "Draw a mind map of the document",
    "Explain the most confusing concept to me like I am 5",
    "Create a timeline flowchart"
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative z-10 page-container"
    >
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center mb-10"
      >
        <div className="inline-block px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent font-medium text-sm mb-4">
          Generative AI Engine Online
        </div>
        <h1 className="font-display font-black text-5xl mb-4 tracking-tight leading-tight">
          Intelligent Document <span className="text-gradient">Exploration</span>
        </h1>
        <p className={`text-lg max-w-2xl mx-auto ${theme === 'dark' ? 'text-whiterock-200/60' : 'text-rhino-400'}`}>
          Upload your notes, PDFs, or Word documents. Our deep-learning RAG model will instantly understand your context, build visual mind maps, and answer your deepest questions.
        </p>
      </motion.div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Pane: Upload & Status */}
        <div className="md:col-span-4 flex flex-col gap-6">
          <GlassCard className="p-8 relative overflow-hidden" hover={false} delay={0.1}>
            {/* Animated background blob */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-accent/20 rounded-full blur-3xl" />
            
            <h3 className="font-display font-semibold text-xl mb-6 flex items-center gap-2">
              <HiOutlineDocumentText className="text-accent" /> Source Material
            </h3>

            {!docId ? (
              <div
                className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-300
                  ${dragOver
                    ? 'border-accent bg-accent/10 scale-[1.02]'
                    : theme === 'dark'
                      ? 'border-white/10 hover:border-accent/50 hover:bg-white/5'
                      : 'border-rhino-600/15 hover:border-accent/40'
                  }`}
                onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={e => handleUpload(e.target.files[0])}
                />

                {uploading ? (
                  <div className="flex flex-col items-center gap-4 py-4">
                    <div className="w-16 h-16 rounded-full border-4 border-accent border-r-transparent animate-spin" />
                    <span className="font-medium text-accent">Extracting Knowledge...</span>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 mx-auto bg-accent/10 rounded-full flex items-center justify-center mb-4">
                      <HiOutlineCloudUpload className="text-3xl text-accent" />
                    </div>
                    <p className="font-semibold mb-2">Upload Document</p>
                    <p className="text-xs opacity-60">PDF, DOC, DOCX up to 50MB</p>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center gap-3 p-4 rounded-2xl bg-accent/10 border border-accent/20 mb-4">
                    <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                      <HiOutlineDocumentText className="text-xl text-accent" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="font-medium truncate">Document Loaded</p>
                      <p className="text-xs opacity-70">{docInfo.num_chunks} chunks indexed</p>
                    </div>
                  </div>
                  <p className="text-sm opacity-80 mb-4 italic px-2">
                    "{docInfo.preview?.slice(0, 150)}..."
                  </p>
                </div>
                
                <button
                  onClick={() => { setDocId(null); setDocInfo(null); setMessages([]) }}
                  className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 transition-colors font-medium text-sm"
                >
                  Upload New Document
                </button>
              </div>
            )}
          </GlassCard>

          {docId && (
             <div className="flex flex-col gap-6">
               <GlassCard className="p-6" hover={false} delay={0.2}>
                 <h3 className="font-medium text-sm uppercase tracking-wider opacity-60 mb-4">Recommended Topics</h3>
                 <div className="flex flex-wrap gap-2">
                   {['Core Concepts', 'Summary', 'Key Challenges', 'Definitions'].map((topic) => (
                     <button 
                       key={topic}
                       onClick={() => setQuestion(`Summarize the ${topic.toLowerCase()} from this document.`)}
                       className="px-3 py-1.5 text-xs rounded-full bg-accent/10 border border-accent/20 hover:bg-accent/20 hover:text-accent transition-all font-medium"
                     >
                       {topic}
                     </button>
                   ))}
                 </div>
               </GlassCard>

               <GlassCard className="p-6" hover={false} delay={0.25}>
                 <h3 className="font-medium text-sm uppercase tracking-wider opacity-60 mb-4">Quick Actions</h3>
                 <div className="flex flex-col gap-2">
                   {suggestions.map((sug, i) => (
                     <button 
                      key={i}
                      onClick={() => setQuestion(sug)}
                      className="text-left px-4 py-2 text-sm rounded-lg bg-white/5 hover:bg-accent/20 hover:text-accent transition-colors"
                     >
                       {sug}
                     </button>
                   ))}
                 </div>
               </GlassCard>
             </div>
          )}
        </div>

        {/* Right Pane: AI Engine QA Area */}
        <div className="md:col-span-8">
          <GlassCard className="h-[650px] flex flex-col relative" hover={false} delay={0.2}>
            {!docId ? (
              <div className="flex-1 flex flex-col items-center justify-center opacity-50 p-12 text-center">
                <div className="w-24 h-24 mb-6 rounded-full border-2 border-dashed border-current flex items-center justify-center">
                  <span className="text-4xl text-transparent bg-clip-text bg-gradient-to-r from-accent to-blue-500">AI</span>
                </div>
                <h2 className="text-2xl font-display font-medium mb-2">Generative Engine Standby</h2>
                <p className="max-w-md">Upload a document to ignite the reasoning engine. I will construct diagrams, draw mind maps, and explain concepts intelligently.</p>
              </div>
            ) : (
              <>
                {/* Messages Hub */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
                  <AnimatePresence>
                    {messages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                       {/* Avatar */}
                       {msg.role !== 'user' && (
                         <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center mr-3 mt-1 shrink-0">
                           <span className="text-xs text-accent font-bold">AI</span>
                         </div>
                       )}

                        <div className={`max-w-[90%] rounded-2xl px-6 py-4 text-[15px] leading-relaxed shadow-sm
                          ${msg.role === 'user'
                            ? 'bg-gradient-to-br from-accent/90 to-blue-600/90 text-white rounded-tr-sm'
                            : msg.role === 'system'
                              ? theme === 'dark' ? 'bg-white/5 border border-white/10' : 'bg-rhino-100/60'
                              : theme === 'dark'
                                ? 'bg-rhino-800/80 border border-white/5 rounded-tl-sm'
                                : 'bg-white/80 border border-rhino-100 rounded-tl-sm'
                          }`}
                        >
                          <ReactMarkdown
                            components={{
                              code({node, inline, className, children, ...props}) {
                                const match = /language-(\w+)/.exec(className || '')
                                const isMermaid = match && match[1] === 'mermaid'
                                if (!inline && isMermaid) {
                                  return <MermaidChart chartCode={String(children)} />
                                }
                                return !inline ? (
                                  <div className="bg-black/20 p-4 rounded-xl my-3 overflow-x-auto text-sm font-mono text-whiterock-200">
                                    {children}
                                  </div>
                                ) : (
                                  <code className="bg-accent/20 text-accent px-1.5 py-0.5 rounded font-mono text-sm" {...props}>
                                    {children}
                                  </code>
                                )
                              },
                              h1: ({node, ...props}) => <h1 className="text-2xl font-bold mt-4 mb-2" {...props} />,
                              h2: ({node, ...props}) => <h2 className="text-xl font-bold mt-4 mb-2" {...props} />,
                              ul: ({node, ...props}) => <ul className="list-disc pl-5 my-2 space-y-1" {...props} />,
                              ol: ({node, ...props}) => <ol className="list-decimal pl-5 my-2 space-y-1" {...props} />
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>

                          {/* --- NEW: Ethics Evidence Pane --- */}
                          {msg.role === 'assistant' && msg.evidence && (
                            <div className="mt-4 pt-4 border-t border-white/10">
                              <details className="group">
                                <summary className="flex items-center gap-2 cursor-pointer text-[10px] uppercase tracking-widest font-bold text-accent hover:opacity-80 transition-opacity list-none">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  View Source Evidence (Ethics Transparency)
                                  <span className="group-open:rotate-180 transition-transform">↓</span>
                                </summary>
                                <div className="mt-3 space-y-2 opacity-80 animate-in fade-in slide-in-from-top-1 duration-300">
                                  <div className="flex justify-end pr-2">
                                    <button 
                                      onClick={() => {
                                         const citation = `Document Citation (${new Date().getFullYear()}). VeriText AI Analysis. Retrieved from uploaded context chunks.`;
                                         navigator.clipboard.writeText(citation);
                                         alert('Citation copied to clipboard!');
                                      }}
                                      className="text-[9px] px-2 py-1 rounded bg-accent/20 text-accent font-bold uppercase tracking-tighter hover:bg-accent/30 transition-colors"
                                    >
                                      Export APA Citation
                                    </button>
                                  </div>
                                  {msg.evidence.map((chunk, idx) => (
                                    <div key={idx} className="p-3 bg-accent/5 border border-accent/10 rounded-xl text-xs flex gap-3">
                                      <div className="shrink-0 w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center text-[8px] font-bold">
                                        {idx + 1}
                                      </div>
                                      <p className="italic">"{chunk}"</p>
                                    </div>
                                  ))}
                                  <div className="flex items-center justify-between text-[8px] mt-2 opacity-40 uppercase tracking-tighter">
                                    <span>Method: Local Generative RAG</span>
                                    <span>Confidence: High</span>
                                  </div>
                                </div>
                              </details>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {asking && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                       <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center mr-3 shrink-0">
                         <span className="text-xs text-accent font-bold">AI</span>
                       </div>
                      <div className={`rounded-2xl px-6 py-4 border rounded-tl-sm flex items-center gap-2 ${theme === 'dark' ? 'bg-rhino-800/80 border-white/5' : 'bg-white/80 border-rhino-100'}`}>
                        <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
                        <span className="ml-2 text-sm opacity-60 font-medium tracking-wide">Synthesizing Answer...</span>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Question Input Zone */}
                <div className="p-6 border-t border-white/10 bg-white/5 backdrop-blur-sm rounded-b-2xl">
                  {/* Socratic Mode Toggle */}
                  <div className="flex justify-end mb-3 mr-2">
                    <label className="flex items-center cursor-pointer gap-2 group">
                      <div className="relative">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={socraticMode}
                          onChange={(e) => setSocraticMode(e.target.checked)}
                        />
                        <div className={`block w-8 h-4 rounded-full transition-colors duration-300 ${socraticMode ? 'bg-purple-500' : 'bg-gray-600'}`}></div>
                        <div className={`dot absolute left-1 top-1 bg-white w-2 h-2 rounded-full transition-transform duration-300 ${socraticMode ? 'transform translate-x-4 shadow-[0_0_8px_rgba(168,85,247,1)]' : ''}`}></div>
                      </div>
                      <span className={`text-xs font-bold uppercase tracking-tighter transition-colors duration-300 ${socraticMode ? 'text-purple-400' : 'opacity-40'}`}>
                        Socratic Tutor Mode
                      </span>
                    </label>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      className="w-full bg-black/20 border border-white/10 rounded-full pl-6 pr-14 py-4 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/50 transition-all text-sm placeholder:opacity-50"
                      placeholder={socraticMode ? "Socratic Mode is Active. Prepare to think critically!" : "Ask the AI to explain, summarize, or draw a mind map..."}
                      value={question}
                      onChange={e => setQuestion(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAsk()}
                      disabled={asking}
                    />
                    <button
                      onClick={handleAsk}
                      disabled={asking || !question.trim()}
                      className="absolute right-2 w-10 h-10 rounded-full bg-accent hover:bg-accent-light flex items-center justify-center text-white disabled:opacity-50 disabled:hover:bg-accent transition-colors shadow-lg shadow-accent/20"
                    >
                      <HiOutlinePaperAirplane className="text-lg rotate-90 ml-[-2px]" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </GlassCard>
        </div>

      </div>
    </motion.div>
  )
}
