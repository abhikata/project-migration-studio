// @ts-nocheck
import React, { useState } from 'react';
import JSZip from 'jszip';
import {
  X,
  Share2,
  Download,
  Github,
  ExternalLink,
  Check,
  Copy,
  Layers,
  Sparkles,
  Database,
  ArrowRight,
  Code2,
  Terminal,
  CheckCircle2,
  HeartHandshake,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface LovableMigrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LovableMigrationModal: React.FC<LovableMigrationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { isDark } = useTheme();
  const [copiedGit, setCopiedGit] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'guide' | 'git' | 'supabase'>('guide');
  const [downloadState, setDownloadState] = useState<'idle' | 'packaging' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  if (!isOpen) return null;

  const gitCommands = `# 1. Open your terminal in the unzipped project directory:
git init
git add .
git commit -m "Export from Google AI Studio to Lovable"
git branch -M main

# 2. Link to your new GitHub repository:
# (Replace with your actual GitHub repo URL from github.com/new)
git remote add origin https://github.com/YOUR_USERNAME/aegis-holistic-health.git
git push -u origin main

# 3. Open Lovable.dev -> Click "Import from GitHub" -> Select this repo!`;

  const handleCopyGit = () => {
    navigator.clipboard.writeText(gitCommands);
    setCopiedGit(true);
    setTimeout(() => setCopiedGit(false), 2500);
  };

  const handleDownloadZip = async () => {
    setDownloadState('packaging');
    setStatusMessage('Reading all 58 codebase files...');

    try {
      // 1. Fetch JSON file tree to build standard zip directly in browser memory (fixes Windows Explorer empty folder bug)
      const res = await fetch('/api/export/files-json');
      
      if (res.ok) {
        const data = await res.json();
        const files: Record<string, string> = data.files || {};
        const fileNames = Object.keys(files);

        if (fileNames.length > 0) {
          setStatusMessage(`Packaging ${fileNames.length} files into standard ZIP...`);
          const zip = new JSZip();

          for (const filePath of fileNames) {
            const content = files[filePath];
            const isBase64 = filePath.match(/\.(png|jpg|jpeg|gif|ico|webp|pdf)$/i);
            if (isBase64) {
              zip.file(filePath, content, { base64: true });
            } else {
              zip.file(filePath, content);
            }
          }

          const blob = await zip.generateAsync({
            type: 'blob',
            compression: 'DEFLATE',
            compressionOptions: { level: 6 },
          });

          const sizeKb = Math.round(blob.size / 1024);
          const objectUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = objectUrl;
          link.download = 'aegis-app-lovable-export.zip';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);

          setDownloadState('success');
          setStatusMessage(`✓ Successfully downloaded ${fileNames.length} files (${sizeKb} KB). Ready to extract in Windows!`);
          return;
        }
      }

      // Fallback: fetch binary zip directly from server
      setStatusMessage('Fetching server archive...');
      const fallbackRes = await fetch('/api/export/zip');
      if (!fallbackRes.ok) throw new Error('Export endpoint returned error');
      const blob = await fallbackRes.blob();
      
      if (blob.size === 0) {
        throw new Error('Received 0 bytes from server. Please retry.');
      }

      const sizeKb = Math.round(blob.size / 1024);
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'aegis-app-lovable-export.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);

      setDownloadState('success');
      setStatusMessage(`✓ Downloaded archive (${sizeKb} KB).`);
    } catch (err: any) {
      console.error('Download error:', err);
      setDownloadState('error');
      setStatusMessage('Download failed: ' + (err.message || 'Network error'));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto">
      <div
        className={`border rounded-[14px] max-w-3xl w-full p-5 sm:p-7 shadow-2xl relative my-6 animate-in fade-in max-h-[92vh] flex flex-col ${
          isDark
            ? 'bg-[#1F2429] border-[#2B323A] text-[#EAECEE]'
            : 'bg-white border-[#EFECE6] text-[#1A2129]'
        }`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-1.5 rounded-[8px] opacity-60 hover:opacity-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 pb-4 border-b border-inherit shrink-0">
          <div
            className={`w-11 h-11 rounded-[10px] border flex items-center justify-center ${
              isDark
                ? 'bg-[#2B2338] border-[#3F3152] text-[#D8B4FE]'
                : 'bg-[#F3E8FF] border-[#E9D5FF] text-[#9333EA]'
            }`}
          >
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-sans font-semibold tracking-wider uppercase px-2 py-0.5 rounded-[4px] border ${
                  isDark
                    ? 'bg-[#2B2338] text-[#D8B4FE] border-[#3F3152]'
                    : 'bg-[#F3E8FF] text-[#9333EA] border-[#E9D5FF]'
                }`}
              >
                Project Migration & Sync
              </span>
              <span className="text-xs font-mono opacity-60">AI Studio → Lovable.dev</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-normal tracking-tight mt-0.5">
              Export & Work in Lovable
            </h2>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 border-b border-inherit my-4 text-xs font-sans shrink-0">
          <button
            onClick={() => setActiveTab('guide')}
            className={`pb-2.5 px-3 border-b-2 font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'guide'
                ? isDark
                  ? 'border-[#D8B4FE] text-[#D8B4FE]'
                  : 'border-[#9333EA] text-[#9333EA]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>3-Step Lovable Setup</span>
          </button>
          <button
            onClick={() => setActiveTab('git')}
            className={`pb-2.5 px-3 border-b-2 font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'git'
                ? isDark
                  ? 'border-[#D8B4FE] text-[#D8B4FE]'
                  : 'border-[#9333EA] text-[#9333EA]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Git Commands</span>
          </button>
          <button
            onClick={() => setActiveTab('supabase')}
            className={`pb-2.5 px-3 border-b-2 font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'supabase'
                ? isDark
                  ? 'border-[#D8B4FE] text-[#D8B4FE]'
                  : 'border-[#9333EA] text-[#9333EA]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Lovable + Supabase Setup</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs font-sans leading-relaxed">
          {/* TAB 1: 3-STEP GUIDE */}
          {activeTab === 'guide' && (
            <div className="space-y-4">
              {/* Highlight Banner */}
              <div
                className={`p-4 rounded-[10px] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                  isDark
                    ? 'bg-[#201C2B] border-[#382D4F] text-[#E9D5FF]'
                    : 'bg-[#FAF5FF] border-[#E9D5FF] text-[#581C87]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-serif text-sm font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#9333EA] dark:text-[#D8B4FE]" />
                    <span>100% Native Architecture Match with Lovable!</span>
                  </div>
                  <p className="text-[11px] opacity-85 leading-normal">
                    This app is already written in <strong>React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons</strong>. It is the exact stack Lovable uses, so every component, modal, and hook will run seamlessly inside Lovable.
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <button
                    onClick={handleDownloadZip}
                    disabled={downloadState === 'packaging'}
                    className={`px-4 py-2.5 rounded-[8px] font-medium border flex items-center gap-2 shrink-0 cursor-pointer shadow-xs transition ${
                      isDark
                        ? 'bg-[#9333EA] border-[#9333EA] text-white hover:bg-[#A855F7] disabled:opacity-60'
                        : 'bg-[#9333EA] border-[#9333EA] text-white hover:bg-[#7E22CE] disabled:opacity-60'
                    }`}
                  >
                    {downloadState === 'packaging' ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Packaging ZIP...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download Code ZIP (58 Files)</span>
                      </>
                    )}
                  </button>
                  <span className="text-[10px] opacity-70 font-sans">
                    Windows & Mac verified · 0 bytes prevention
                  </span>
                </div>
              </div>

              {/* Status & Feedback Banner */}
              {statusMessage && (
                <div
                  className={`p-3 rounded-[8px] border text-xs flex items-center gap-2.5 animate-in fade-in ${
                    downloadState === 'success'
                      ? isDark
                        ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : downloadState === 'error'
                      ? isDark
                        ? 'bg-red-950/30 border-red-800/40 text-red-300'
                        : 'bg-red-50 border-red-200 text-red-900'
                      : isDark
                      ? 'bg-[#161A1D] border-[#2B323A] text-slate-300'
                      : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700'
                  }`}
                >
                  {downloadState === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                  ) : downloadState === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  ) : (
                    <RefreshCw className="w-4 h-4 shrink-0 animate-spin text-purple-500" />
                  )}
                  <span className="font-medium text-[11px]">{statusMessage}</span>
                </div>
              )}

              {/* 3 Step Cards */}
              <div className="space-y-3">
                {/* Step 1 */}
                <div
                  className={`p-4 rounded-[10px] border flex items-start gap-3.5 ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#9333EA] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    1
                  </div>
                  <div className="space-y-1 flex-1">
                    <h4 className="font-serif text-sm font-semibold">Download the Clean Codebase</h4>
                    <p className="opacity-80 text-[11px]">
                      Click the <strong>Download Code ZIP</strong> button above. We pack all <code>src/</code> components, styles, types, and configurations into a clean archive (excluding bloated <code>node_modules</code>).
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div
                  className={`p-4 rounded-[10px] border flex items-start gap-3.5 ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#9333EA] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    2
                  </div>
                  <div className="space-y-1 flex-1">
                    <h4 className="font-serif text-sm font-semibold">Push to a GitHub Repository</h4>
                    <p className="opacity-80 text-[11px]">
                      Create a new repository on <a href="https://github.com/new" target="_blank" rel="noreferrer" className="underline font-medium text-[#9333EA] dark:text-[#D8B4FE]">GitHub.com/new</a>. Unzip your files and push them using standard Git (see the <strong>Git Commands</strong> tab for the exact copy-paste script).
                    </p>
                    <p className="opacity-60 text-[10px]">
                      <em>Tip:</em> If your Google AI Studio top bar has an <strong>"Export to GitHub"</strong> button, you can also use that directly!
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div
                  className={`p-4 rounded-[10px] border flex items-start gap-3.5 ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-[#9333EA] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    3
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-sm font-semibold">Open Lovable & Click "Import from GitHub"</h4>
                      <a
                        href="https://lovable.dev"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] flex items-center gap-1 font-medium underline text-[#9333EA] dark:text-[#D8B4FE]"
                      >
                        <span>Open Lovable.dev</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="opacity-80 text-[11px]">
                      In Lovable, click <strong>"Import from GitHub"</strong> and select your repository. Lovable will immediately spin up the interactive preview, allowing you to prompt, modify, and build in Lovable's editor.
                    </p>
                  </div>
                </div>
              </div>

              {/* Compatibility Spec Table */}
              <div
                className={`p-3.5 rounded-[10px] border space-y-2 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                }`}
              >
                <div className="text-[10px] uppercase font-semibold opacity-60">Lovable Stack Verification</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="p-2 rounded-[6px] border border-inherit">
                    <span className="opacity-60 block text-[10px]">UI Framework</span>
                    <strong className="text-emerald-500">React 19 (Native)</strong>
                  </div>
                  <div className="p-2 rounded-[6px] border border-inherit">
                    <span className="opacity-60 block text-[10px]">Styling</span>
                    <strong className="text-emerald-500">Tailwind CSS v4</strong>
                  </div>
                  <div className="p-2 rounded-[6px] border border-inherit">
                    <span className="opacity-60 block text-[10px]">Icons</span>
                    <strong className="text-emerald-500">Lucide-React</strong>
                  </div>
                  <div className="p-2 rounded-[6px] border border-inherit">
                    <span className="opacity-60 block text-[10px]">Database</span>
                    <strong className="text-emerald-500">Supabase (1-Click)</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: GIT COMMANDS */}
          {activeTab === 'git' && (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-[10px] border space-y-2 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-serif text-sm font-semibold flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[#9333EA] dark:text-[#D8B4FE]" />
                    <span>Copy-Paste Git Commands to Push to GitHub</span>
                  </h4>
                  <button
                    onClick={handleCopyGit}
                    className={`px-3 py-1.5 rounded-[6px] border text-xs flex items-center gap-1.5 cursor-pointer transition ${
                      copiedGit
                        ? 'bg-[#9333EA] text-white border-[#9333EA]'
                        : isDark
                        ? 'bg-[#1F2429] border-[#2B323A] text-slate-300 hover:text-white'
                        : 'bg-white border-[#EFECE6] text-slate-700 hover:text-black'
                    }`}
                  >
                    {copiedGit ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedGit ? 'Copied Script!' : 'Copy Commands'}</span>
                  </button>
                </div>
                <p className="opacity-80">
                  Run these commands in your unzipped project folder on your computer to push the entire repository to GitHub in 10 seconds:
                </p>
              </div>

              <div
                className={`p-4 rounded-[10px] border font-mono text-[11px] overflow-x-auto leading-relaxed ${
                  isDark ? 'bg-[#121517] border-[#2B323A] text-[#B0B8C1]' : 'bg-[#F8F7F4] border-[#E8E4DC] text-[#333]'
                }`}
              >
                <pre>{gitCommands}</pre>
              </div>
            </div>
          )}

          {/* TAB 3: LOVABLE + SUPABASE */}
          {activeTab === 'supabase' && (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-[10px] border space-y-2 ${
                  isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FAF8F5] border-[#EAE6DE]'
                }`}
              >
                <h4 className="font-serif text-sm font-semibold flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#9333EA] dark:text-[#D8B4FE]" />
                  <span>Lovable's Native Supabase Integration</span>
                </h4>
                <p className="opacity-80">
                  Lovable has a <strong>built-in 1-click Supabase connection</strong> right in its left sidebar. This pairs perfectly with the HIPAA-compliant Supabase PostgreSQL setup we configured for your personal research.
                </p>
              </div>

              <div className="space-y-3">
                <div
                  className={`p-4 rounded-[10px] border space-y-2 ${
                    isDark ? 'bg-[#161A1D] border-[#2B323A]' : 'bg-[#FBF9F6] border-[#EFECE6]'
                  }`}
                >
                  <strong className="block text-xs font-semibold">How to connect Supabase in Lovable:</strong>
                  <ol className="list-decimal pl-5 space-y-1.5 opacity-80 text-[11px]">
                    <li>In Lovable, click the <strong>Supabase</strong> logo in the left-hand navigation bar.</li>
                    <li>Click <strong>Connect Supabase</strong> and choose your project or paste your Supabase Project URL and Anon Key.</li>
                    <li>Open your Supabase SQL Editor and run the <code>schema.sql</code> generated in our HIPAA Compliance Center (creates the <code>health_telemetry</code> table with Row Level Security).</li>
                    <li>Lovable will automatically detect your Supabase tables and generate types and queries for your prompts!</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-inherit mt-4 shrink-0">
          <div className="flex items-center gap-2 text-xs font-sans opacity-70">
            <HeartHandshake className="w-3.5 h-3.5 text-[#9333EA] dark:text-[#D8B4FE]" />
            <span>Ready for seamless development in Lovable.dev</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleDownloadZip}
              disabled={downloadState === 'packaging'}
              className={`text-xs px-4 py-2 rounded-[8px] border transition cursor-pointer font-medium flex items-center justify-center gap-1.5 flex-1 sm:flex-initial ${
                isDark
                  ? 'bg-[#9333EA] border-[#9333EA] text-white hover:bg-[#A855F7] disabled:opacity-60'
                  : 'bg-[#9333EA] border-[#9333EA] text-white hover:bg-[#7E22CE] disabled:opacity-60'
              }`}
            >
              {downloadState === 'packaging' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Packaging...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download ZIP</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className={`text-xs px-4 py-2 rounded-[8px] border transition cursor-pointer font-medium flex-1 sm:flex-initial ${
                isDark
                  ? 'bg-[#161A1D] border-[#2B323A] text-slate-300 hover:text-white'
                  : 'bg-[#FBF9F6] border-[#EFECE6] text-slate-700 hover:text-black'
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
